import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getAllProducts,
  removeProduct,
  saveProduct,
} from "@/lib/catalog";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  isSafeImageUrl,
  isSafeSlug,
  isUuid,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";
import type { BrandName, Product, ProductCategory } from "@/types/store";

const ALLOWED_CATEGORIES: Set<ProductCategory> = new Set([
  "Smartphones",
  "Premium Smartphones",
  "Budget Smartphones",
  "5G Smartphones",
  "Pre-Owned Phones",
  "Laptops",
  "Smart TVs & Audio",
  "Accessories",
  "Smartwatches",
]);

function revalidateCatalogPaths(slug?: string) {
  revalidateTag("catalog", "max");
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
    .replace(/(^-|-$)+/g, "")
    .slice(0, 100);
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-products-read", ip, 120, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const products = await getAllProducts(true);
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-products-write", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const parsed = await readJsonWithLimit<Partial<Product>>(request, 131_072);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }
    const body = parsed.data;

    const brand = sanitizePlainText(body.brand, 60) as BrandName;
    const model = sanitizePlainText(body.model, 140);

    if (!brand || !model) {
      return NextResponse.json(
        { error: "Brand and model name are required." },
        { status: 400 }
      );
    }

    const originalPrice = Math.min(2_000_000, Math.max(1, Math.round(Number(body.originalPrice ?? 0))));
    const discountedPrice = Math.min(
      2_000_000,
      Math.max(1, Math.round(Number(body.discountedPrice ?? originalPrice)))
    );

    const rawSlug = sanitizePlainText(body.slug, 120);
    const slug = rawSlug && isSafeSlug(rawSlug) ? rawSlug : slugify(`${brand}-${model}`);
    if (!slug) {
      return NextResponse.json({ error: "Valid product slug is required." }, { status: 400 });
    }

    const category: ProductCategory =
      body.category && ALLOWED_CATEGORIES.has(body.category)
        ? body.category
        : "5G Smartphones";

    const safeImages = Array.isArray(body.images)
      ? body.images.filter((img): img is string => typeof img === "string" && isSafeImageUrl(img)).slice(0, 10)
      : [];

    const defaultVariant = {
      id: `${slug}-v1`,
      ram: sanitizePlainText(body.variants?.[0]?.ram, 40) || "8 GB",
      storage: sanitizePlainText(body.variants?.[0]?.storage, 40) || "128 GB",
      originalPrice,
      discountedPrice,
      stockCount: Math.max(0, Math.round(Number(body.stockCount ?? 10))),
    };

    const safeVariants =
      Array.isArray(body.variants) && body.variants.length > 0
        ? body.variants.slice(0, 12).map((v, idx) => ({
            id: sanitizePlainText(v.id, 80) || `${slug}-v${idx + 1}`,
            ram: sanitizePlainText(v.ram, 40) || "8 GB",
            storage: sanitizePlainText(v.storage, 40) || "128 GB",
            originalPrice: Math.min(2_000_000, Math.max(1, Math.round(Number(v.originalPrice ?? originalPrice)))),
            discountedPrice: Math.min(2_000_000, Math.max(1, Math.round(Number(v.discountedPrice ?? discountedPrice)))),
            stockCount: Math.max(0, Math.round(Number(v.stockCount ?? 5))),
          }))
        : [defaultVariant];

    const productPayload: Omit<Product, "id"> & { id?: string } = {
      id: body.id && isUuid(body.id) ? body.id : body.id,
      slug,
      brand,
      model,
      category,
      tagline:
        sanitizePlainText(body.tagline, 240) ||
        `${brand} ${model} available at Sri Mobiles Jagtial.`,
      description:
        sanitizePlainText(body.description, 2000) ||
        `Genuine Indian Seal Pack ${brand} ${model} with official warranty and ₹0 Down Payment EMI options at Yawar Road, Jagtial.`,
      originalPrice,
      discountedPrice,
      rating: Math.min(5, Math.max(1, Number(body.rating ?? 4.8))),
      reviewCount: Math.max(0, Math.round(Number(body.reviewCount ?? 12))),
      is5G: Boolean(body.is5G ?? true),
      isBestseller: Boolean(body.isBestseller ?? false),
      isNewLaunch: Boolean(body.isNewLaunch ?? true),
      isFeatured: Boolean(body.isFeatured ?? true),
      stockCount: Math.max(0, Math.round(Number(body.stockCount ?? 10))),
      screenSizeInches: Math.min(100, Math.max(0, Number(body.screenSizeInches ?? 6.7))),
      batteryMah: Math.min(50000, Math.max(0, Math.round(Number(body.batteryMah ?? 5000)))),
      mainCameraMp: Math.min(1000, Math.max(0, Math.round(Number(body.mainCameraMp ?? 50)))),
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors.slice(0, 10)
          : [{ name: "Midnight Black", hex: "#1E293B" }],
      variants: safeVariants,
      specs: {
        display: sanitizePlainText(body.specs?.display, 180) || "6.7-inch 120Hz AMOLED Display",
        processor: sanitizePlainText(body.specs?.processor, 180) || "Flagship Octa-Core 5G Processor",
        rearCamera: sanitizePlainText(body.specs?.rearCamera, 180) || "50MP OIS Pro Camera",
        frontCamera: sanitizePlainText(body.specs?.frontCamera, 180) || "16MP Selfie Camera",
        battery: sanitizePlainText(body.specs?.battery, 180) || "5,000 mAh · Fast Charging",
        os: sanitizePlainText(body.specs?.os, 120) || "Android 15 / iOS",
        network: sanitizePlainText(body.specs?.network, 180) || "5G Dual SIM, Wi-Fi, Bluetooth",
        warranty: sanitizePlainText(body.specs?.warranty, 180) || "1 Year Official Brand India Warranty",
        build: sanitizePlainText(body.specs?.build, 180) || "Indian Seal Pack Unit",
      },
      images: safeImages.length > 0 ? safeImages : ["/images/devices/iphone-17.jpg"],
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
    console.error("Admin product save error:", err);
    return NextResponse.json(
      { error: "Failed to save product." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-products-write", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = sanitizePlainText(searchParams.get("id"), 120);
    if (!id || (!isUuid(id) && !isSafeSlug(id))) {
      return NextResponse.json({ error: "Valid product id is required." }, { status: 400 });
    }

    const result = await removeProduct(id);
    revalidateCatalogPaths();

    return NextResponse.json({ success: true, storage: result.storage });
  } catch (err) {
    console.error("Admin product delete error:", err);
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
