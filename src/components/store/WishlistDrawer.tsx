"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";

export function WishlistDrawer({ products }: { products: Product[] }) {
  const {
    wishlist,
    isWishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Heart className="w-4.5 h-4.5 fill-rose-500" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Saved Wishlist</h2>
                  <p className="text-xs text-slate-500">
                    {savedProducts.length} shortlisted device(s)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
                className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {savedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-3xl bg-rose-50 flex items-center justify-center text-rose-400 mb-4">
                    <Heart className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">No saved phones yet</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs">
                    Tap the heart icon on any smartphone to save and compare your top picks.
                  </p>
                </div>
              ) : (
                savedProducts.map((product) => {
                  const defaultVariant = product.variants[0];
                  const defaultColor = product.colors[0];
                  return (
                    <div
                      key={product.id}
                      className="flex gap-4 p-3.5 rounded-2xl bg-[#F9FAFB] border border-slate-200/70"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="relative w-20 h-20 rounded-xl bg-white border border-slate-100 shrink-0 overflow-hidden"
                      >
                        <Image
                          src={product.images[0]}
                          alt={product.model}
                          fill
                          sizes="80px"
                          className="object-contain p-1.5"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${product.slug}`}
                            onClick={() => setWishlistOpen(false)}
                            className="min-w-0"
                          >
                            <p className="text-[11px] font-bold uppercase text-blue-700">
                              {product.brand}
                            </p>
                            <h4 className="text-sm font-bold text-slate-900 truncate hover:text-blue-700">
                              {product.model}
                            </h4>
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              toggleWishlist(product.id, `${product.brand} ${product.model}`)
                            }
                            aria-label="Remove from wishlist"
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <a
                            href={buildWhatsAppUrl(
                              `Hello Sri Mobiles Jagtial! Please share today's best price for ${product.brand} ${product.model}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-xs font-semibold"
                          >
                            WhatsApp Price
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              if (!defaultVariant) return;
                              addToCart(
                                {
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
                                },
                                true
                              );
                              setWishlistOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Move to Bag
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
