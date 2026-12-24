"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { GitCompareArrows, Heart, MessageCircle, ShoppingBag, Star, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";
import { TiltCardShell } from "@/components/motion/MotionPrimitives";

export function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isCompared } = useStore();
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const defaultVariant = product.variants[0];
  const defaultColor = product.colors[0];

  const whatsappText = `Hello Sri Mobiles Jagtial! Please share today's best store price & EMI options for ${product.brand} ${product.model} (${defaultVariant?.ram ?? ""} / ${defaultVariant?.storage ?? ""}).`;

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      brand: product.brand,
      model: product.model,
      image: product.images[0],
      colorName: defaultColor?.name ?? "Standard",
      colorHex: defaultColor?.hex ?? "#1D4ED8",
      variantId: defaultVariant.id,
      ram: defaultVariant.ram,
      storage: defaultVariant.storage,
      unitPrice: defaultVariant.discountedPrice,
      originalUnitPrice: defaultVariant.originalPrice,
      quantity: 1,
    });
  }

  function handleToggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id, `${product.brand} ${product.model}`);
  }

  function handleToggleCompare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product.id, `${product.brand} ${product.model}`);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="h-full"
    >
      <TiltCardShell className="group h-full flex flex-col rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-blue-950/5 hover:border-blue-200 transition-all duration-300 overflow-hidden">
        {/* Top Badges & Wishlist */}
        <div className="relative p-4 pb-0 flex items-start justify-between z-20">
          <div className="flex flex-wrap gap-1.5">
            {product.isNewLaunch && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                <Sparkles className="w-3 h-3" /> New
              </span>
            )}
            {product.is5G && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-700">
                5G
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              EMI Avl
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={handleToggleCompare}
              aria-label={compared ? "Remove from compare" : "Add to compare"}
              title={compared ? "Selected for comparison" : "Compare specifications"}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                compared
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white/90 border-slate-200 text-slate-400 hover:text-blue-700 hover:border-blue-200"
              }`}
            >
              <GitCompareArrows className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={handleToggleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                wishlisted
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "bg-white/90 border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200"
              }`}
            >
              <Heart className={`w-4 h-4 ${wishlisted ? "fill-rose-500" : ""}`} />
            </motion.button>
          </div>
        </div>

        {/* Product Image */}
        <Link
          href={`/products/${product.slug}`}
          className="relative block px-6 pt-3 pb-4 flex items-center justify-center bg-gradient-to-b from-white to-[#F9FAFB]"
        >
          <div className="relative w-full h-52 sm:h-56 transition-transform duration-500 group-hover:scale-105">
            <Image
              src={product.images[0]}
              alt={`${product.brand} ${product.model}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-contain drop-shadow-md"
            />
          </div>
        </Link>

        {/* Details */}
        <div className="flex-1 flex flex-col p-5 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({product.reviewCount})</span>
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="group/title">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover/title:text-blue-700 transition-colors line-clamp-1">
              {product.model}
            </h3>
          </Link>

          <p className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[2rem]">
            {product.tagline}
          </p>

          {/* Color Swatches Preview */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  style={{ backgroundColor: color.hex }}
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-inner"
                />
              ))}
            </div>
            {defaultVariant && (
              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {defaultVariant.ram} · {defaultVariant.storage}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
            <a
              href={buildWhatsAppUrl(whatsappText)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold py-2.5 px-3 min-h-[44px] shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp for Best Price
            </a>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-2.5 min-h-[42px] transition-colors"
              >
                View Details
              </Link>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleAddToCart}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-700 text-blue-800 hover:text-white border border-blue-200 hover:border-blue-700 text-xs font-bold py-2.5 px-2.5 min-h-[42px] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Bag
              </motion.button>
            </div>
          </div>
        </div>
      </TiltCardShell>
    </motion.div>
  );
}
