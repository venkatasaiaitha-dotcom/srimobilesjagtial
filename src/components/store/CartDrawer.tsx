"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { getCartItemKey, useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";

export function CartDrawer({ products }: { products: Product[] }) {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    removeFromCart,
    updateQuantity,
  } = useStore();

  const whatsappBagSummary = cart
    .map(
      (i, idx) =>
        `${idx + 1}. ${i.brand} ${i.model} (${i.ram}/${i.storage}, ${i.colorName}) x${i.quantity}`
    )
    .join("\n");

  const whatsappHref = buildWhatsAppUrl(
    `Hello Sri Mobiles Jagtial! Please share today's best store price & EMI options for these shortlisted devices:\n${whatsappBagSummary}`
  );

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <ShoppingBag className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Your Enquiry Bag</h2>
                  <p className="text-xs text-slate-500">
                    {cart.length === 0
                      ? "No items added yet"
                      : `${cart.reduce((s, i) => s + i.quantity, 0)} device(s) shortlisted`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Your bag is empty</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs">
                    Shortlist smartphones here and enquire for today&apos;s best store price &amp; EMI options on WhatsApp.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                    Browse Mobiles <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => {
                  const key = getCartItemKey(item);
                  const exists = products.some((p) => p.id === item.productId);
                  return (
                    <motion.div
                      layout
                      key={key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="flex gap-4 p-3.5 rounded-2xl bg-[#F9FAFB] border border-slate-200/70"
                    >
                      <Link
                        href={exists ? `/products/${item.slug}` : "/shop"}
                        onClick={() => setCartOpen(false)}
                        className="relative w-20 h-20 rounded-xl bg-white border border-slate-100 shrink-0 overflow-hidden"
                      >
                        <Image
                          src={item.image}
                          alt={item.model}
                          fill
                          sizes="80px"
                          className="object-contain p-1.5"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-bold uppercase text-blue-700">
                              {item.brand}
                            </p>
                            <h4 className="text-sm font-bold text-slate-900 truncate">
                              {item.model}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(key)}
                            aria-label="Remove item"
                            className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          <span
                            className="w-3 h-3 rounded-full border border-slate-300"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>
                            {item.colorName} · {item.ram} / {item.storage}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg bg-white border border-slate-200">
                            <button
                              type="button"
                              onClick={() => updateQuantity(key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                            WhatsApp for Price
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-slate-100 p-6 bg-white space-y-4">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900">
                  <strong>Best Price &amp; EMI Check:</strong> Tap below to send your shortlisted devices directly on WhatsApp or reserve for Jagtial showroom pickup.
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 shadow-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enquire Bag Price on WhatsApp
                  </a>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/cart"
                      onClick={() => setCartOpen(false)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold py-2.5"
                    >
                      View Full Bag
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={() => setCartOpen(false)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold py-2.5"
                    >
                      Reserve Pickup <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
