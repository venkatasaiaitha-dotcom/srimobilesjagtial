import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminSession,
  isAdminAuthConfigured,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-session-check", ip, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    configured: isAdminAuthConfigured(),
  });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-login", ip, 5, 15 * 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(
      limit.retryAfterSeconds,
      "Too many login attempts. Please wait 15 minutes before trying again."
    );
  }

  const parsed = await readJsonWithLimit<{ email?: unknown; password?: unknown }>(
    request,
    4096
  );
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const email = sanitizePlainText(parsed.data.email, 160);
  const password =
    typeof parsed.data.password === "string"
      ? parsed.data.password.slice(0, 200)
      : "";

  const result = await verifyAdminCredentials(email, password);
  if (!result.ok || !result.email) {
    return NextResponse.json(
      { error: result.error ?? "Invalid credentials." },
      { status: 401 }
    );
  }

  try {
    const token = createAdminSessionToken(result.email);
    const response = NextResponse.json({
      success: true,
      email: result.email,
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Admin session configuration incomplete.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
