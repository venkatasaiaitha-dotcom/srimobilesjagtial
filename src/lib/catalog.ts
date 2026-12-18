import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { INITIAL_OFFER_BANNERS, INITIAL_PRODUCTS } from "@/data/products";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { OfferBanner, Product } from "@/types/store";

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "store-db.json");

interface LocalStoreDb {
  products: Product[];
  offerBanners: OfferBanner[];
}

interface SupabaseProductRow {
  id: string;
  slug: string;
  brand: Product["brand"];
  model: string;
  category: Product["category"];
  tagline: string;
  description: string;
  original_price: number;
  discounted_price: number;
  rating: number;
  review_count: number;
  is_5g: boolean;
  is_bestseller: boolean;
  is_new_launch: boolean;
  is_featured: boolean;
  stock_count: number;
  screen_size_inches: number | null;
  battery_mah: number | null;
  main_camera_mp: number | null;
  colors: Product["colors"];
  variants: Product["variants"];
  specs: Product["specs"];
  images: string[];
}

interface SupabaseBannerRow {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  theme: OfferBanner["theme"];
  is_active: boolean;
  display_order: number;
}

function mapRowToProduct(row: SupabaseProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    brand: row.brand,
    model: row.model,
    category: row.category,
    tagline: row.tagline,
    description: row.description,
    originalPrice: row.original_price,
    discountedPrice: row.discounted_price,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    is5G: row.is_5g,
    isBestseller: row.is_bestseller,
    isNewLaunch: row.is_new_launch,
    isFeatured: row.is_featured,
    stockCount: row.stock_count,
    screenSizeInches: Number(row.screen_size_inches ?? 6.7),
    batteryMah: row.battery_mah ?? 5000,
    mainCameraMp: row.main_camera_mp ?? 50,
    colors: Array.isArray(row.colors) ? row.colors : [],
    variants: Array.isArray(row.variants) ? row.variants : [],
    specs: row.specs,
    images:
      Array.isArray(row.images) && row.images.length > 0
        ? row.images
        : ["/images/devices/iphone-17.jpg"],
    reviews: [],
  };
}

function mapProductToRow(product: Product) {
  return {
    slug: product.slug,
    brand: product.brand,
    model: product.model,
    category: product.category,
    tagline: product.tagline,
    description: product.description,
    original_price: product.originalPrice,
    discounted_price: product.discountedPrice,
    rating: product.rating,
    review_count: product.reviewCount,
    is_5g: product.is5G,
    is_bestseller: product.isBestseller,
    is_new_launch: product.isNewLaunch,
    is_featured: product.isFeatured,
    stock_count: product.stockCount,
    screen_size_inches: product.screenSizeInches,
    battery_mah: product.batteryMah,
    main_camera_mp: product.mainCameraMp,
    colors: product.colors,
    variants: product.variants,
    specs: product.specs,
    images: product.images,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToBanner(row: SupabaseBannerRow): OfferBanner {
  return {
    id: row.id,
    badge: row.badge,
    title: row.title,
    subtitle: row.subtitle,
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    theme: row.theme,
    isActive: row.is_active,
    displayOrder: row.display_order,
  };
}

async function readLocalDb(): Promise<LocalStoreDb> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreDb>;
    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : INITIAL_PRODUCTS,
      offerBanners:
        Array.isArray(parsed.offerBanners) && parsed.offerBanners.length > 0
          ? parsed.offerBanners
          : INITIAL_OFFER_BANNERS,
    };
  } catch {
    return {
      products: INITIAL_PRODUCTS,
      offerBanners: INITIAL_OFFER_BANNERS,
    };
  }
}

async function writeLocalDb(db: LocalStoreDb): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

async function fetchProductsFromSource(): Promise<Product[]> {
  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return (data as SupabaseProductRow[]).map(mapRowToProduct);
      }
    } catch {
      // Fallback below
    }
  }

  const local = await readLocalDb();
  return local.products;
}

async function getCachedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchProductsFromSource();
}

export async function getAllProducts(dynamic = false): Promise<Product[]> {
  if (dynamic) {
    await connection();
    return fetchProductsFromSource();
  }
  return getCachedProducts();
}

export async function getProductBySlug(
  slug: string,
  dynamic = false
): Promise<Product | undefined> {
  const products = await getAllProducts(dynamic);
  return products.find((p) => p.slug === slug);
}

async function fetchOfferBannersFromSource(): Promise<OfferBanner[]> {
  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("offer_banners")
        .select("*")
        .order("display_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return (data as SupabaseBannerRow[]).map(mapRowToBanner);
      }
    } catch {
      // Fallback below
    }
  }

  const local = await readLocalDb();
  return [...local.offerBanners].sort((a, b) => a.displayOrder - b.displayOrder);
}

async function getCachedOfferBanners(): Promise<OfferBanner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  return fetchOfferBannersFromSource();
}

export async function getAllOfferBanners(
  dynamic = false
): Promise<OfferBanner[]> {
  if (dynamic) {
    await connection();
    return fetchOfferBannersFromSource();
  }
  return getCachedOfferBanners();
}

export async function getActiveOfferBanners(
  dynamic = false
): Promise<OfferBanner[]> {
  const banners = await getAllOfferBanners(dynamic);
  return banners.filter((b) => b.isActive);
}

export async function saveProduct(
  productInput: Omit<Product, "id"> & { id?: string }
): Promise<{ product: Product; storage: "supabase" | "local" }> {
  const isUuid =
    Boolean(productInput.id) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      productInput.id!
    );

  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const row = mapProductToRow({
      ...productInput,
      id: productInput.id ?? crypto.randomUUID(),
    });

    if (isUuid && productInput.id) {
      const { data, error } = await supabase
        .from("products")
        .update(row)
        .eq("id", productInput.id)
        .select("*")
        .single();
      if (!error && data) {
        return {
          product: mapRowToProduct(data as SupabaseProductRow),
          storage: "supabase",
        };
      }
    }

    const { data, error } = await supabase
      .from("products")
      .upsert(row, { onConflict: "slug" })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Failed to save product to Supabase.");
    }

    return {
      product: mapRowToProduct(data as SupabaseProductRow),
      storage: "supabase",
    };
  }

  const db = await readLocalDb();
  const id = productInput.id || `prod-${crypto.randomUUID().slice(0, 8)}`;
  const normalized: Product = { ...productInput, id };
  const idx = db.products.findIndex(
    (p) => p.id === id || p.slug === normalized.slug
  );
  if (idx >= 0) {
    db.products[idx] = normalized;
  } else {
    db.products.unshift(normalized);
  }
  await writeLocalDb(db);
  return { product: normalized, storage: "local" };
}

export async function removeProduct(
  idOrSlug: string
): Promise<{ storage: "supabase" | "local" }> {
  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idOrSlug
      );
    const { error } = isUuid
      ? await supabase.from("products").delete().eq("id", idOrSlug)
      : await supabase.from("products").delete().eq("slug", idOrSlug);

    if (error) {
      throw new Error(error.message);
    }
    return { storage: "supabase" };
  }

  const db = await readLocalDb();
  db.products = db.products.filter(
    (p) => p.id !== idOrSlug && p.slug !== idOrSlug
  );
  await writeLocalDb(db);
  return { storage: "local" };
}

export async function saveOfferBanner(
  bannerInput: Omit<OfferBanner, "id"> & { id?: string }
): Promise<{ banner: OfferBanner; storage: "supabase" | "local" }> {
  const isUuid =
    Boolean(bannerInput.id) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      bannerInput.id!
    );

  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const row = {
      badge: bannerInput.badge,
      title: bannerInput.title,
      subtitle: bannerInput.subtitle,
      cta_label: bannerInput.ctaLabel,
      cta_href: bannerInput.ctaHref,
      theme: bannerInput.theme,
      is_active: bannerInput.isActive,
      display_order: bannerInput.displayOrder,
      updated_at: new Date().toISOString(),
    };

    if (isUuid && bannerInput.id) {
      const { data, error } = await supabase
        .from("offer_banners")
        .update(row)
        .eq("id", bannerInput.id)
        .select("*")
        .single();
      if (!error && data) {
        return {
          banner: mapRowToBanner(data as SupabaseBannerRow),
          storage: "supabase",
        };
      }
    }

    const { data, error } = await supabase
      .from("offer_banners")
      .insert(row)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? "Failed to save offer banner.");
    }
    return {
      banner: mapRowToBanner(data as SupabaseBannerRow),
      storage: "supabase",
    };
  }

  const db = await readLocalDb();
  const id = bannerInput.id || `banner-${crypto.randomUUID().slice(0, 8)}`;
  const normalized: OfferBanner = { ...bannerInput, id };
  const idx = db.offerBanners.findIndex((b) => b.id === id);
  if (idx >= 0) {
    db.offerBanners[idx] = normalized;
  } else {
    db.offerBanners.push(normalized);
  }
  await writeLocalDb(db);
  return { banner: normalized, storage: "local" };
}

export async function removeOfferBanner(
  id: string
): Promise<{ storage: "supabase" | "local" }> {
  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from("offer_banners").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { storage: "supabase" };
  }

  const db = await readLocalDb();
  db.offerBanners = db.offerBanners.filter((b) => b.id !== id);
  await writeLocalDb(db);
  return { storage: "local" };
}

export async function seedCatalogToSupabase(): Promise<{
  productsSeeded: number;
  bannersSeeded: number;
}> {
  const supabase = getSupabaseServerClient();
  if (!supabase || !isSupabaseConfigured()) {
    await writeLocalDb({
      products: INITIAL_PRODUCTS,
      offerBanners: INITIAL_OFFER_BANNERS,
    });
    return {
      productsSeeded: INITIAL_PRODUCTS.length,
      bannersSeeded: INITIAL_OFFER_BANNERS.length,
    };
  }

  const productRows = INITIAL_PRODUCTS.map(mapProductToRow);
  const { error: prodError } = await supabase
    .from("products")
    .upsert(productRows, { onConflict: "slug" });
  if (prodError) throw new Error(prodError.message);

  const { count } = await supabase
    .from("offer_banners")
    .select("*", { count: "exact", head: true });

  let bannersSeeded = 0;
  if (!count || count === 0) {
    const bannerRows = INITIAL_OFFER_BANNERS.map((b) => ({
      badge: b.badge,
      title: b.title,
      subtitle: b.subtitle,
      cta_label: b.ctaLabel,
      cta_href: b.ctaHref,
      theme: b.theme,
      is_active: b.isActive,
      display_order: b.displayOrder,
    }));
    const { error: bannerError } = await supabase
      .from("offer_banners")
      .insert(bannerRows);
    if (bannerError) throw new Error(bannerError.message);
    bannersSeeded = bannerRows.length;
  }

  return {
    productsSeeded: productRows.length,
    bannersSeeded,
  };
}

export function getDiscountPercent(original: number, discounted: number): number {
  if (original <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
}
