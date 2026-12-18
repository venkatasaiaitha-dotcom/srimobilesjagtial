import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
    configured: true,
    reservations: resResult.data ?? [],
    inquiries: inqResult.data ?? [],
  });
}
