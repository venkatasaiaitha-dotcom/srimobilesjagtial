import { NextResponse } from "next/server";
import { getActiveOfferBanners, getAllProducts } from "@/lib/catalog";

export async function GET() {
  const [products, banners] = await Promise.all([
    getAllProducts(true),
    getActiveOfferBanners(true),
  ]);

  return NextResponse.json({ products, banners });
}
