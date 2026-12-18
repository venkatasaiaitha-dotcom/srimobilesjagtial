import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServerClient, hasSupabaseServiceRoleKey } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  isUuid,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";

const ALLOWED_STATUSES = new Set([
  "pending_enquiry",
  "confirmed",
  "ready_for_pickup",
  "completed",
  "cancelled",
]);

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-leads-read", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const supabase = getSupabaseServerClient();
  if (!supabase || !isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      reservations: [],
      inquiries: [],
    });
  }

  const [resResult, inqResult] = await Promise.all([
    supabase
      .from("store_reservations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(25),
    supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  return NextResponse.json({
    configured: hasSupabaseServiceRoleKey(),
    reservations: resResult.data ?? [],
    inquiries: inqResult.data ?? [],
  });
}

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-leads-write", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const parsed = await readJsonWithLimit<{ id?: unknown; status?: unknown }>(
    request,
    4096
  );
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const id = sanitizePlainText(parsed.data.id, 64);
  const status = sanitizePlainText(parsed.data.status, 40);

  if (!id || !isUuid(id)) {
    return NextResponse.json({ error: "Valid reservation ID is required." }, { status: 400 });
  }
  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid reservation status." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase || !isSupabaseConfigured() || !hasSupabaseServiceRoleKey()) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required to update reservation status." },
      { status: 503 }
    );
  }

  const { error } = await supabase
    .from("store_reservations")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Admin reservation update error:", error.message);
    return NextResponse.json(
      { error: "Unable to update reservation status." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, id, status });
}
