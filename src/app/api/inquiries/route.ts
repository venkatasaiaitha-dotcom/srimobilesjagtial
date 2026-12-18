import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  hasAttackSignature,
  isSafeEmail,
  isSafeIndianPhone,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("inquiries", ip, 6, 10 * 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const parsed = await readJsonWithLimit<{
    name?: unknown;
    phone?: unknown;
    email?: unknown;
    subject?: unknown;
    message?: unknown;
    source?: unknown;
    website?: unknown; // honeypot
  }>(request, 16_384);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  // Silently drop automated bot submissions that fill hidden honeypot field
  if (
    typeof parsed.data.website === "string" &&
    parsed.data.website.trim().length > 0
  ) {
    return NextResponse.json({
      success: true,
      mode: "filtered",
      message: "Your message has been sent to the Sri Mobiles owner desk.",
    });
  }

  const name = sanitizePlainText(parsed.data.name, 100);
  const phone = sanitizePlainText(parsed.data.phone, 25);
  const email = sanitizePlainText(parsed.data.email, 160);
  const subject = sanitizePlainText(parsed.data.subject, 120) || "Owner Enquiry";
  const message = sanitizePlainText(parsed.data.message, 1500);
  const sourceRaw = sanitizePlainText(parsed.data.source, 40);
  const source =
    sourceRaw === "contact_page" || sourceRaw === "footer_form"
      ? sourceRaw
      : "footer_form";

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name (at least 2 characters)." },
      { status: 400 }
    );
  }

  if (!isSafeIndianPhone(phone)) {
    return NextResponse.json(
      { error: "Please enter a valid 10-digit mobile or WhatsApp number." },
      { status: 400 }
    );
  }

  if (!isSafeEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length < 6) {
    return NextResponse.json(
      { error: "Please share a short message or phone model you are looking for." },
      { status: 400 }
    );
  }

  if (
    hasAttackSignature(name) ||
    hasAttackSignature(email) ||
    hasAttackSignature(subject) ||
    hasAttackSignature(message)
  ) {
    return NextResponse.json(
      { error: "Your message contains disallowed characters or markup." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from("contact_inquiries").insert({
      name,
      phone,
      email: email || null,
      subject,
      message,
      source,
    });

    if (error) {
      console.error("Supabase inquiry insert error:", error.message);
      return NextResponse.json(
        { error: "Unable to save inquiry right now. Please try WhatsApp directly." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "supabase",
      message: "Your message has been sent to the Sri Mobiles owner desk.",
    });
  }

  return NextResponse.json({
    success: true,
    mode: "demo_fallback",
    message:
      "Enquiry recorded in preview mode (add Supabase keys in .env.local to store in PostgreSQL). You can also tap WhatsApp for an instant reply.",
  });
}
