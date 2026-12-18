import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getAllProducts,
  removeProduct,
  saveProduct,
} from "@/lib/catalog";
import type { Product } from "@/types/store";

function revalidateCatalogPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/cart");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
  revalidatePath("/products/[slug]", "page");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await getAllProducts(true);
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Product>;
    const brand = body.brand;
    const model = body.model?.trim();

    if (!brand || !model) {
      return NextResponse.json(
        { error: "Brand and model name are required." },
        { status: 400 }
      );
    }

    const originalPrice = Math.max(1, Number(body.originalPrice ?? 0));
    const discountedPrice = Math.max(
      1,
      Number(body.discountedPrice ?? originalPrice)
    );
    const slug = body.slug?.trim() || slugify(`${brand}-${model}`);

    const defaultVariant = {
      id: `${slug}-v1`,
      ram: body.variants?.[0]?.ram || "8 GB",
      storage: body.variants?.[0]?.storage || "128 GB",
      originalPrice,
      discountedPrice,
      stockCount: Math.max(0, Number(body.stockCount ?? 10)),
    };

    const productPayload: Omit<Product, "id"> & { id?: string } = {
      id: body.id,
      slug,
      brand,
      model,
      category: body.category ?? "5G Smartphones",
      tagline: body.tagline?.trim() || `${brand} ${model} available at Sri Mobiles Jagtial.`,
      description:
        body.description?.trim() ||
        `Genuine Indian Seal Pack ${brand} ${model} with official warranty and ₹0 Down Payment EMI options at Yawar Road, Jagtial.`,
      originalPrice,
      discountedPrice,
      rating: Number(body.rating ?? 4.8),
      reviewCount: Number(body.reviewCount ?? 12),
      is5G: body.is5G ?? true,
      isBestseller: body.isBestseller ?? false,
      isNewLaunch: body.isNewLaunch ?? true,
      isFeatured: body.isFeatured ?? true,
      stockCount: Math.max(0, Number(body.stockCount ?? 10)),
      screenSizeInches: Number(body.screenSizeInches ?? 6.7),
      batteryMah: Number(body.batteryMah ?? 5000),
      mainCameraMp: Number(body.mainCameraMp ?? 50),
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: "Midnight Black", hex: "#1E293B" }],
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants
          : [defaultVariant],
      specs: {
        display: body.specs?.display || "6.7-inch 120Hz AMOLED Display",
        processor: body.specs?.processor || "Flagship Octa-Core 5G Processor",
        rearCamera: body.specs?.rearCamera || "50MP OIS Pro Camera",
        frontCamera: body.specs?.frontCamera || "16MP Selfie Camera",
        battery: body.specs?.battery || "5,000 mAh · Fast Charging",
        os: body.specs?.os || "Android 15 / iOS",
        network: body.specs?.network || "5G Dual SIM, Wi-Fi, Bluetooth",
        warranty: body.specs?.warranty || "1 Year Official Brand India Warranty",
        build: body.specs?.build || "Indian Seal Pack Unit",
      },
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/devices/iphone-17.jpg"],
      reviews: Array.isArray(body.reviews) ? body.reviews : [],
    };

    const result = await saveProduct(productPayload);
    revalidateCatalogPaths(result.product.slug);

    return NextResponse.json({
      success: true,
      product: result.product,
      storage: result.storage,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save product." },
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
      return NextResponse.json({ error: "Product id is required." }, { status: 400 });
    }

    const result = await removeProduct(id);
    revalidateCatalogPaths();

    return NextResponse.json({ success: true, storage: result.storage });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product." },
      { status: 500 }
    );
  }
}
