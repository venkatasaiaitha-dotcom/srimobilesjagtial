"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types/store";

export function SearchModal({ products }: { products: Product[] }) {
  const { isSearchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [liveProducts, setLiveProducts] = useState<Product[]>(products);
  const router = useRouter();

  useEffect(() => {
    if (!isSearchOpen) return;
    let cancelled = false;
    fetch("/api/catalog")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (!cancelled && data?.products && data.products.length > 0) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {
        // Keep initial SSR products
      });
    return () => {
      cancelled = true;
    };
  }, [isSearchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveProducts.slice(0, 5);
    return liveProducts
      .filter(
        (p) =>
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [liveProducts, query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-slate-100"
            >
              <Search className="w-5 h-5 text-blue-700 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by brand or model (e.g., iPhone 16 Pro, Samsung S25, OnePlus 13)..."
                className="flex-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {query.trim() ? "Matching Smartphones & Gadgets" : "Popular at Sri Mobiles"}
              </p>

              {matches.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No phones matched &ldquo;{query}&rdquo;. Try Apple, Samsung, OnePlus, or 5G.
                </div>
              ) : (
                matches.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group"
                  >
                    <div className="relative w-14 h-14 rounded-xl bg-[#F9FAFB] border border-slate-100 shrink-0">
                      <Image
                        src={product.images[0]}
                        alt={product.model}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold uppercase text-blue-700">
                        {product.brand}
                      </p>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 truncate">
                        {product.model}
                      </h4>
                      <p className="text-xs text-slate-500 truncate">{product.tagline}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        WhatsApp Price
                      </span>
                      <span className="block text-[11px] text-blue-700 font-semibold inline-flex items-center gap-0.5 mt-1">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>

            {query.trim() && (
              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800 cursor-pointer"
                >
                  See all results in Catalogue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
