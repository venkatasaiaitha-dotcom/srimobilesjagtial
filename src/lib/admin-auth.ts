import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "srimobiles_admin_session";

function getSessionSecret(): string | null {
  const configured =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.ADMIN_PASSWORD?.trim();

  if (configured && configured.length >= 16) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return "srimobiles-local-dev-secret-change-in-env";
}

export function isAdminAuthConfigured(): boolean {
  const hasSecret = Boolean(getSessionSecret());
  if (!hasSecret) return false;

  const hasEnvAdmin = Boolean(
    process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
  );
  return hasEnvAdmin || isSupabaseConfigured();
}

export function createAdminSessionToken(email: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET must be configured in production before issuing sessions."
    );
  }

  const payload = JSON.stringify({
    email: email.toLowerCase(),
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined
): { email: string; role: "admin" } | null {
  if (!token || !token.includes(".")) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { email?: string; role?: string; exp?: number };

    if (!parsed.email || parsed.role !== "admin") return null;
    if (!parsed.exp || parsed.exp < Date.now()) return null;

    return { email: parsed.email, role: "admin" };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  email: string;
  role: "admin";
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: boolean; email?: string; error?: string }> {
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput;

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  // 1. Check .env.local owner credentials if configured
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envEmail && envPassword) {
    const emailMatches = email === envEmail;
    const passA = Buffer.from(password);
    const passB = Buffer.from(envPassword);
    const passwordMatches =
      passA.length === passB.length && crypto.timingSafeEqual(passA, passB);

    if (emailMatches && passwordMatches) {
      return { ok: true, email };
    }
  }

  // 2. Check Supabase Auth + role verification when configured
  if (isSupabaseConfigured()) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const authClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (!error && data.user) {
      const appRole = data.user.app_metadata?.role;
      let isAdmin = appRole === "admin" || (envEmail ? email === envEmail : false);

      if (!isAdmin) {
        const serverClient = getSupabaseServerClient();
        if (serverClient) {
          const { data: profile } = await serverClient
            .from("admin_profiles")
            .select("role")
            .eq("user_id", data.user.id)
            .maybeSingle();
          if (profile?.role === "admin") {
            isAdmin = true;
          }
        }
      }

      if (isAdmin) {
        return { ok: true, email };
      }

      return {
        ok: false,
        error: "Your account does not have admin role permissions.",
      };
    }
  }

  if (!isAdminAuthConfigured()) {
    return {
      ok: false,
      error:
        "Admin credentials are not configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local (or configure Supabase Auth admin_profiles).",
    };
  }

  return { ok: false, error: "Invalid admin email or password." };
}
