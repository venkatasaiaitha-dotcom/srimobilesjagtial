"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { OfferBanner, OfferBannerTheme } from "@/types/store";

const THEME_CLASSES: Record<
  OfferBannerTheme,
  { container: string; badge: string; button: string }
> = {
  cobalt: {
    container: "from-blue-700 via-blue-800 to-indigo-900 text-white",
    badge: "bg-white/15 text-blue-50 border-white/25",
    button: "bg-white text-blue-900 hover:bg-blue-50",
  },
  amber: {
    container: "from-amber-600 via-amber-700 to-orange-800 text-white",
    badge: "bg-white/15 text-amber-50 border-white/25",
    button: "bg-white text-amber-950 hover:bg-amber-50",
  },
  emerald: {
    container: "from-emerald-700 via-emerald-800 to-teal-900 text-white",
    badge: "bg-white/15 text-emerald-50 border-white/25",
    button: "bg-white text-emerald-950 hover:bg-emerald-50",
  },
  slate: {
    container: "from-slate-800 via-slate-900 to-slate-950 text-white",
    badge: "bg-amber-500/20 text-amber-200 border-amber-400/30",
    button: "bg-amber-500 text-slate-950 hover:bg-amber-400",
  },
};

export function SpecialOfferBannerStrip({
  banners,
}: {
  banners: OfferBanner[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (banners.length <= 1 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [banners.length, isPaused, prefersReducedMotion]);

  if (banners.length === 0) return null;

  const safeIndex = index % banners.length;
  const active = banners[safeIndex];
  const style = THEME_CLASSES[active.theme] ?? THEME_CLASSES.cobalt;
  const isExternal = active.ctaHref.startsWith("http");

  return (
    <section
      aria-label="Special Store Offers"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
    >
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        className={`relative rounded-3xl bg-gradient-to-r ${style.container} p-5 sm:px-8 sm:py-6 shadow-xl overflow-hidden`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-1.5 max-w-3xl"
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${style.badge}`}
              >
                <Sparkles className="w-3 h-3" />
                {active.badge}
              </span>
              <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                {active.title}
              </h2>
              {active.subtitle && (
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {active.subtitle}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-3 shrink-0">
            {isExternal ? (
              <a
                href={active.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition-colors ${style.button}`}
              >
                {active.ctaLabel} <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <Link
                href={active.ctaHref}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition-colors ${style.button}`}
              >
                {active.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            {banners.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous offer"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + banners.length) % banners.length)
                  }
                  className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next offer"
                  onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
                  className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {banners.length > 1 && (
          <div className="mt-4 flex items-center gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Show offer ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === safeIndex ? "w-6 bg-white" : "w-2 bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
