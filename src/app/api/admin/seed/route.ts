import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import { seedCatalogToSupabase } from "@/lib/catalog";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-seed", `${ip}:${session.email}`, 5, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const result = await seedCatalogToSupabase();
    revalidateTag("catalog", "max");
    revalidatePath("/");
    revalidatePath("/shop");
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("Admin catalog seed error:", err);
    return NextResponse.json(
      { error: "Failed to seed catalog." },
      { status: 500 }
    );
  }
}
