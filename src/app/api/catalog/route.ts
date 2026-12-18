import { NextResponse } from "next/server";
import { getActiveOfferBanners, getAllProducts } from "@/lib/catalog";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("catalog", ip, 120, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const [products, banners] = await Promise.all([
    getAllProducts(false),
    getActiveOfferBanners(false),
  ]);

  return NextResponse.json(
    { products, banners },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    }
  );
}
