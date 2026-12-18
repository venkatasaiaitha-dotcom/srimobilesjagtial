import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getAllOfferBanners,
  removeOfferBanner,
  saveOfferBanner,
} from "@/lib/catalog";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  isSafeHref,
  isSafeSlug,
  isUuid,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";
import type { OfferBanner, OfferBannerTheme } from "@/types/store";

const ALLOWED_THEMES: Set<OfferBannerTheme> = new Set([
  "cobalt",
  "amber",
  "emerald",
  "slate",
]);

function revalidateBannerRoutes() {
  revalidateTag("catalog", "max");
  revalidatePath("/");
  revalidatePath("/shop");
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-banners-read", ip, 120, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const banners = await getAllOfferBanners(true);
  return NextResponse.json({ banners });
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
  const limit = checkRateLimit("admin-banners-write", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const parsed = await readJsonWithLimit<Partial<OfferBanner>>(request, 32_768);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }
    const body = parsed.data;

    const title = sanitizePlainText(body.title, 180);
    if (!title) {
      return NextResponse.json(
        { error: "Banner title is required." },
        { status: 400 }
      );
    }

    const rawHref = sanitizePlainText(body.ctaHref, 500) || "/shop";
    if (!isSafeHref(rawHref)) {
      return NextResponse.json(
        { error: "Banner link must start with '/' or 'https://'." },
        { status: 400 }
      );
    }

    const theme: OfferBannerTheme =
      body.theme && ALLOWED_THEMES.has(body.theme) ? body.theme : "cobalt";

    const result = await saveOfferBanner({
      id: body.id,
      badge: sanitizePlainText(body.badge, 60) || "Special Offer",
      title,
      subtitle: sanitizePlainText(body.subtitle, 360),
      ctaLabel: sanitizePlainText(body.ctaLabel, 60) || "Shop Offers",
      ctaHref: rawHref,
      theme,
      isActive: Boolean(body.isActive ?? true),
      displayOrder: Math.min(100, Math.max(1, Math.round(Number(body.displayOrder ?? 1)))),
    });

    revalidateBannerRoutes();

    return NextResponse.json({
      success: true,
      banner: result.banner,
      storage: result.storage,
    });
  } catch (err) {
    console.error("Admin banner save error:", err);
    return NextResponse.json(
      { error: "Failed to save banner." },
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
  const limit = checkRateLimit("admin-banners-write", `${ip}:${session.email}`, 60, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = sanitizePlainText(searchParams.get("id"), 120);
    if (!id || (!isUuid(id) && !isSafeSlug(id))) {
      return NextResponse.json({ error: "Valid banner id is required." }, { status: 400 });
    }

    const result = await removeOfferBanner(id);
    revalidateBannerRoutes();

    return NextResponse.json({ success: true, storage: result.storage });
  } catch (err) {
    console.error("Admin banner delete error:", err);
    return NextResponse.json(
      { error: "Failed to delete banner." },
      { status: 500 }
    );
  }
}
