"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BatteryCharging,
  Box,
  Camera,
  CheckCircle2,
  ChevronRight,
  Cpu,
  GitCompareArrows,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Monitor,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wifi,
  Zap,
} from "lucide-react";

const Smartphone3DModel = dynamic(
  () =>
    import("@/components/three/Smartphone3DModel").then(
      (m) => m.Smartphone3DModel
    ),
  { ssr: false }
);
import { useStore } from "@/context/StoreContext";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";
import { ProductCard } from "@/components/store/ProductCard";

export function ProductDetailsClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isCompared } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [viewMode, setViewMode] = useState<"photo" | "3d">("photo");
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);

  const activeColor = product.colors[selectedColorIndex] ?? {
    name: "Standard",
    hex: "#1D4ED8",
  };
  const activeVariant = product.variants[selectedVariantIndex] ?? {
    id: `${product.id}-default`,
    ram: "8 GB",
    storage: "128 GB",
    originalPrice: product.originalPrice,
    discountedPrice: product.discountedPrice,
    stockCount: product.stockCount,
  };

  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const supports3D = product.category.includes("Smartphones");

  const whatsappMessage = `Hello ${STORE_CONFIG.fullName}! Please share today's best store price & EMI options for:\n• Model: ${product.brand} ${product.model}\n• Variant: ${activeVariant.ram} / ${activeVariant.storage}\n• Colour: ${activeColor.name}\n\nPlease confirm availability for store pickup in Jagtial.`;

  function handleAddToBag(goToCheckout = false) {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        brand: product.brand,
        model: product.model,
        image: product.images[0],
        colorName: activeColor.name,
        colorHex: activeColor.hex,
        variantId: activeVariant.id,
        ram: activeVariant.ram,
        storage: activeVariant.storage,
        unitPrice: activeVariant.discountedPrice,
        originalUnitPrice: activeVariant.originalPrice,
        quantity: 1,
      },
      !goToCheckout
    );
    if (goToCheckout) {
      router.push("/checkout");
    }
  }

  const specRows = [
    { label: "Display", value: product.specs.display, icon: Monitor },
    { label: "Processor", value: product.specs.processor, icon: Cpu },
    { label: "Rear Camera", value: product.specs.rearCamera, icon: Camera },
    { label: "Front Camera", value: product.specs.frontCamera, icon: Sparkles },
    { label: "Battery & Charging", value: product.specs.battery, icon: BatteryCharging },
    { label: "Operating System", value: product.specs.os, icon: Zap },
    { label: "Network & Connectivity", value: product.specs.network, icon: Wifi },
    { label: "Warranty & Build", value: `${product.specs.warranty}${product.specs.build ? ` · ${product.specs.build}` : ""}`, icon: ShieldCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-6 flex-wrap">
        <Link href="/" className="hover:text-blue-700">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-blue-700">
          Shop Mobiles
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/shop?brand=${encodeURIComponent(product.brand)}`}
          className="hover:text-blue-700"
        >
          {product.brand}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900">{product.model}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-[32px] bg-white border border-slate-200/80 shadow-sm p-5 sm:p-10 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
                {product.brand} Official
              </span>

              <div className="flex items-center gap-2">
                {supports3D && (
                  <div className="inline-flex rounded-full bg-slate-100 p-1 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setViewMode("photo")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        viewMode === "photo"
                          ? "bg-white text-slate-950 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <ImageIcon className="w-3 h-3" />
                      Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("3d")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        viewMode === "3d"
                          ? "bg-slate-950 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Box className="w-3 h-3 text-amber-400" />
                      3D View
                    </button>
                  </div>
                )}

                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                  ₹0 Down Payment EMI
                </span>
              </div>
            </div>

            {viewMode === "3d" && supports3D ? (
              <div className="relative w-full h-[320px] sm:h-[400px] rounded-2xl bg-[#070B14] overflow-hidden">
                <Smartphone3DModel
                  brand={product.brand}
                  model={product.model}
                  colorHex={activeColor.hex}
                  colorName={activeColor.name}
                  fallbackImage={product.images[0]}
                  anglePreset="hero"
                  autoRotate
                />
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={product.images[selectedImage]}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25 }}
                  className="relative w-full h-[300px] sm:h-[400px]"
                >
                  <Image
                    src={product.images[selectedImage] ?? product.images[0]}
                    alt={`${product.brand} ${product.model}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative w-20 h-20 rounded-2xl bg-white border p-2 shrink-0 transition-all cursor-pointer ${
                    selectedImage === idx
                      ? "border-blue-700 ring-2 ring-blue-700/20"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.model} view ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-contain p-1.5"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Interactive Variant Selector & WhatsApp Enquiry */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-[32px] bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                  {product.brand} · {product.category}
                </span>
                <div className="flex items-center gap-1 text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </div>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
                {product.model}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* WhatsApp Price Enquiry Banner (Instead of Revealing Prices) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold text-emerald-950">
                  Today&apos;s Best Showroom Price on WhatsApp
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Ask for live store discount, exchange value &amp; Bajaj/IDFC EMI options.
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  activeVariant.stockCount > 0
                    ? "bg-white text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {activeVariant.stockCount > 0
                  ? `In Stock (${activeVariant.stockCount} units)`
                  : "Enquire for Restock"}
              </span>
            </div>

            {/* Color Selector */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Colour: <span className="text-slate-900">{activeColor.name}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIndex(idx)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold border transition-all cursor-pointer ${
                      selectedColorIndex === idx
                        ? "border-blue-700 bg-blue-50/70 text-blue-900 ring-2 ring-blue-700/15"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* RAM / Storage Variant Selector */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                RAM & Storage Variant
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {product.variants.map((variant, idx) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantIndex(idx)}
                    className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                      selectedVariantIndex === idx
                        ? "border-blue-700 bg-blue-50/70 ring-2 ring-blue-700/15"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">
                      {variant.ram} + {variant.storage}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                      WhatsApp for Price
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-1">
              <a
                href={buildWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base py-4 px-5 shadow-lg shadow-emerald-700/20 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Enquire Price &amp; EMI on WhatsApp
              </a>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAddToBag(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm py-3 px-3 transition-colors cursor-pointer min-h-[46px]"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  Add to Bag
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAddToBag(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm py-3 px-3 transition-colors cursor-pointer min-h-[46px]"
                >
                  Reserve Pickup
                </motion.button>

                <button
                  type="button"
                  onClick={() =>
                    toggleCompare(product.id, `${product.brand} ${product.model}`)
                  }
                  className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border font-bold text-xs sm:text-sm py-3 px-3 transition-colors cursor-pointer min-h-[46px] ${
                    compared
                      ? "bg-blue-50 border-blue-300 text-blue-700"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4 shrink-0" />
                  {compared ? "Comparing" : "Compare"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleWishlist(product.id, `${product.brand} ${product.model}`)
                  }
                  className={`inline-flex items-center justify-center gap-2 rounded-2xl border font-bold text-xs sm:text-sm py-3 px-3 transition-colors cursor-pointer min-h-[46px] ${
                    wishlisted
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Heart className={`w-4 h-4 shrink-0 ${wishlisted ? "fill-rose-500" : ""}`} />
                  {wishlisted ? "Saved" : "Wishlist"}
                </button>
              </div>
            </div>

            {/* Store Availability & WhatsApp Info Card */}
            <div className="rounded-2xl bg-blue-50/60 border border-blue-100 p-4 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-900">
                  Available for Showroom Inspection & Pickup in Jagtial
                </p>
                <p>
                  Visit <strong>{STORE_CONFIG.fullName}</strong> ({STORE_CONFIG.location.addressLine1}) or tap WhatsApp above for instant price &amp; counter availability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Specifications Grid */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
          Detailed Technical Specifications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {specRows.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.label}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 flex items-start gap-4 shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {spec.label}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {spec.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              You May Also Compare
            </h2>
            <Link
              href="/shop"
              className="text-sm font-bold text-blue-700 hover:text-blue-800"
            >
              Browse All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
