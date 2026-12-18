import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getAllOfferBanners,
  removeOfferBanner,
  saveOfferBanner,
} from "@/lib/catalog";
import type { OfferBanner } from "@/types/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const banners = await getAllOfferBanners(true);
  return NextResponse.json({ banners });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<OfferBanner>;
    const title = body.title?.trim();

    if (!title) {
      return NextResponse.json(
        { error: "Banner title is required." },
        { status: 400 }
      );
    }

    const result = await saveOfferBanner({
      id: body.id,
      badge: body.badge?.trim() || "Special Offer",
      title,
      subtitle: body.subtitle?.trim() || "",
      ctaLabel: body.ctaLabel?.trim() || "Shop Offers",
      ctaHref: body.ctaHref?.trim() || "/shop",
      theme: body.theme ?? "cobalt",
      isActive: body.isActive ?? true,
      displayOrder: Number(body.displayOrder ?? 1),
    });

    revalidatePath("/");
    revalidatePath("/shop");

    return NextResponse.json({
      success: true,
      banner: result.banner,
      storage: result.storage,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save banner." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Banner id is required." }, { status: 400 });
    }

    const result = await removeOfferBanner(id);
    revalidatePath("/");
    revalidatePath("/shop");

    return NextResponse.json({ success: true, storage: result.storage });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete banner." },
      { status: 500 }
    );
  }
}
