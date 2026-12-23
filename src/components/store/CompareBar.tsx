"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompareArrows, MessageCircle, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";

export function CompareBar({ products }: { products: Product[] }) {
  const {
    compareIds,
    isCompareOpen,
    setCompareOpen,
    toggleCompare,
    clearCompare,
  } = useStore();

  const comparedProducts = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  if (comparedProducts.length === 0) return null;

  const compareWhatsAppText = `Hello Sri Mobiles Jagtial! Please compare today's best store price, exchange value & EMI options for:\n${comparedProducts
    .map((p, idx) => `${idx + 1}. ${p.brand} ${p.model}`)
    .join("\n")}`;

  return (
    <>
      {/* Floating bottom comparison pill */}
      <div className="fixed bottom-20 left-3 lg:bottom-5 lg:left-6 z-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 px-3.5 py-2.5 shadow-2xl"
        >
          <div className="flex -space-x-2">
            {comparedProducts.map((p) => (
              <div
                key={p.id}
                className="relative w-8 h-8 rounded-full bg-white border-2 border-slate-900 overflow-hidden"
                title={`${p.brand} ${p.model}`}
              >
                <Image
                  src={p.images[0]}
                  alt={`${p.brand} ${p.model}`}
                  fill
                  sizes="32px"
                  className="object-contain p-0.5"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4 text-amber-400" />
            Compare ({comparedProducts.length}/3)
          </button>

          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear comparison"
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {isCompareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setCompareOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    Side-by-Side Showroom Compare
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    Compare Models at Sri Mobiles Jagtial
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close comparison modal"
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto mt-6">
                <table className="w-full text-left border-collapse min-w-[560px]">
                  <thead>
                    <tr>
                      <th className="py-3 pr-4 text-xs font-bold uppercase tracking-wider text-slate-400 w-40">
                        Specification
                      </th>
                      {comparedProducts.map((p) => (
                        <th key={p.id} className="py-3 px-4 align-top">
                          <div className="rounded-2xl bg-[#F9FAFB] border border-slate-200/80 p-3 relative">
                            <button
                              type="button"
                              onClick={() => toggleCompare(p.id, `${p.brand} ${p.model}`)}
                              aria-label={`Remove ${p.model} from compare`}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <Link
                              href={`/products/${p.slug}`}
                              onClick={() => setCompareOpen(false)}
                              className="block"
                            >
                              <div className="relative h-28 w-full mb-2">
                                <Image
                                  src={p.images[0]}
                                  alt={`${p.brand} ${p.model}`}
                                  fill
                                  sizes="160px"
                                  className="object-contain"
                                />
                              </div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                                {p.brand}
                              </p>
                              <p className="text-sm font-bold text-slate-900 line-clamp-1">
                                {p.model}
                              </p>
                            </Link>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Display</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.specs.display}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Processor</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800 font-medium">
                          {p.specs.processor}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Rear Camera</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.specs.rearCamera}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Front Camera</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.specs.frontCamera}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Battery</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.specs.battery}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Variants</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.variants.map((v) => `${v.ram}/${v.storage}`).join(" · ")}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">5G &amp; OS</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.is5G ? "5G Ready · " : ""}
                          {p.specs.os}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Warranty</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-3 px-4 text-slate-800">
                          {p.specs.warranty}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Clear All Selections
                </button>
                <a
                  href={buildWhatsAppUrl(compareWhatsAppText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-sm font-bold shadow-lg shadow-emerald-600/20 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Ask Best Price on WhatsApp for Compared Models
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
