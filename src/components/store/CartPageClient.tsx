"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { getCartItemKey, useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";

export function CartPageClient({ products }: { products: Product[] }) {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    updateCartVariant,
  } = useStore();

  const bagWhatsAppText = cart
    .map(
      (i, idx) =>
        `${idx + 1}. ${i.brand} ${i.model} (${i.ram}/${i.storage}, ${i.colorName}) x${i.quantity}`
    )
    .join("\n");

  const totalUnits = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Sri Mobiles Jagtial
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
          Your Price Enquiry &amp; Pickup Bag
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Your bag is currently empty</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Browse our catalogue of Apple, Vivo, OPPO, Samsung, OnePlus, Xiaomi, and Nothing smartphones to enquire for today&apos;s best store price on WhatsApp.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 text-sm font-bold"
          >
            Explore Smartphones <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Bag Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const key = getCartItemKey(item);
              const catalogProduct = products.find((p) => p.id === item.productId);

              return (
                <motion.div
                  layout
                  key={key}
                  className="rounded-3xl bg-white border border-slate-200/80 p-5 flex flex-col sm:flex-row gap-5 shadow-xs"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative w-28 h-28 rounded-2xl bg-[#F9FAFB] border border-slate-100 shrink-0 mx-auto sm:mx-0"
                  >
                    <Image
                      src={item.image}
                      alt={item.model}
                      fill
                      sizes="112px"
                      className="object-contain p-2"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase text-blue-700">
                          {item.brand}
                        </p>
                        <Link
                          href={`/products/${item.slug}`}
                          className="text-lg font-bold text-slate-900 hover:text-blue-700"
                        >
                          {item.model}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(key)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </button>
                    </div>

                    {/* Variant & Color Switchers inside Cart */}
                    {catalogProduct && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {catalogProduct.variants.length > 1 && (
                          <select
                            aria-label="Change RAM and storage variant"
                            value={item.variantId}
                            onChange={(e) =>
                              updateCartVariant(key, catalogProduct, e.target.value)
                            }
                            className="rounded-xl border border-slate-200 bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                          >
                            {catalogProduct.variants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.ram} / {v.storage}
                              </option>
                            ))}
                          </select>
                        )}

                        {catalogProduct.colors.length > 1 && (
                          <select
                            aria-label="Change color"
                            value={item.colorName}
                            onChange={(e) =>
                              updateCartVariant(
                                key,
                                catalogProduct,
                                item.variantId,
                                e.target.value
                              )
                            }
                            className="rounded-xl border border-slate-200 bg-[#F9FAFB] px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                          >
                            {catalogProduct.colors.map((c) => (
                              <option key={c.name} value={c.name}>
                                Colour: {c.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F9FAFB]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(key, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(key, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <a
                        href={buildWhatsAppUrl(
                          `Hello Sri Mobiles Jagtial! Please share today's best price for ${item.brand} ${item.model} (${item.ram}/${item.storage}, ${item.colorName}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 px-3 py-1.5 text-xs font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Price
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            <div className="pt-2">
              <Link
                href="/shop"
                className="text-sm font-bold text-blue-700 hover:text-blue-800"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Enquiry Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Store Enquiry Summary
              </h2>

              <div className="space-y-2 text-sm pt-2 border-t border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Shortlisted Devices</span>
                  <span className="font-bold text-slate-900">{totalUnits} unit(s)</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Jagtial Store Pickup</span>
                  <span className="font-bold text-emerald-700">Available</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>EMI / Exchange Quote</span>
                  <span className="font-bold text-blue-700">Via WhatsApp</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    `Hello Sri Mobiles Jagtial! Please share today's best store price & EMI options for:\n${bagWhatsAppText}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire Bag Price on WhatsApp
                </a>
                <Link
                  href="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm py-3"
                >
                  Proceed to Store Reservation <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
