export type ProductCategory =
  | "Smartphones"
  | "Premium Smartphones"
  | "Budget Smartphones"
  | "5G Smartphones"
  | "Pre-Owned Phones"
  | "Laptops"
  | "Smart TVs & Audio"
  | "Accessories"
  | "Smartwatches";

export const ALL_BRANDS = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Xiaomi",
  "Redmi",
  "Realme",
  "Vivo",
  "Oppo",
  "Motorola",
  "Nothing",
] as const;

export type BrandName = (typeof ALL_BRANDS)[number] | "HP" | "Nikashi";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductVariant {
  id: string;
  ram: string;
  storage: string;
  originalPrice: number;
  discountedPrice: number;
  stockCount: number;
}

export interface ProductSpecs {
  display: string;
  processor: string;
  rearCamera: string;
  frontCamera: string;
  battery: string;
  os: string;
  network: string;
  warranty: string;
  build?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  isSample: boolean;
}

export interface Product {
  id: string;
  slug: string;
  brand: BrandName;
  model: string;
  category: ProductCategory;
  secondaryCategories?: ProductCategory[];
  tagline: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  rating: number;
  reviewCount: number;
  is5G: boolean;
  isBestseller: boolean;
  isNewLaunch: boolean;
  isFeatured: boolean;
  stockCount: number;
  screenSizeInches: number;
  batteryMah: number;
  mainCameraMp: number;
  colors: ProductColor[];
  variants: ProductVariant[];
  specs: ProductSpecs;
  images: string[];
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  slug: string;
  brand: string;
  model: string;
  image: string;
  colorName: string;
  colorHex: string;
  variantId: string;
  ram: string;
  storage: string;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  slug: string;
}

export type OfferBannerTheme = "cobalt" | "amber" | "emerald" | "slate";

export interface OfferBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  theme: OfferBannerTheme;
  isActive: boolean;
  displayOrder: number;
}
