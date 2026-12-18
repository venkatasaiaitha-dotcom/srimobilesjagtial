"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SriMobilesLogo } from "@/components/brand/SriMobilesLogo";
import { STORE_CONFIG } from "@/config/store";

const SESSION_KEY = "srimobiles_curtain_seen_v1";

export function CurtainRevealIntro({
  replaySignal = 0,
}: {
  replaySignal?: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (replaySignal > 0) {
      const tShow = window.setTimeout(() => setVisible(true), 0);
      const tHide = window.setTimeout(() => setVisible(false), 1850);
      return () => {
        window.clearTimeout(tShow);
        window.clearTimeout(tHide);
      };
    }

    try {
      const seen = sessionStorage.getItem(SESSION_KEY);
      if (!seen) {
        sessionStorage.setItem(SESSION_KEY, "1");
        const tShow = window.setTimeout(() => setVisible(true), 0);
        const tHide = window.setTimeout(() => setVisible(false), 1650);
        return () => {
          window.clearTimeout(tShow);
          window.clearTimeout(tHide);
        };
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, [replaySignal]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[60] pointer-events-auto overflow-hidden flex items-center justify-center"
        >
          {/* Left Crimson Velvet Curtain */}
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: "-100%" }}
            transition={{ duration: 1.15, delay: 0.35, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#580814] via-[#881327] to-[#680b19] border-r-2 border-amber-400/50 shadow-2xl"
          />

          {/* Right Crimson Velvet Curtain */}
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.15, delay: 0.35, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#580814] via-[#881327] to-[#680b19] border-l-2 border-amber-400/50 shadow-2xl"
          />

          {/* Center Emblem Spotlight */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.08, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 text-center px-6 py-6 rounded-3xl bg-slate-950/90 border border-amber-400/40 shadow-2xl backdrop-blur-md"
          >
            <div className="flex justify-center mb-3">
              <SriMobilesLogo size={64} />
            </div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-400">
              <Sparkles className="w-3.5 h-3.5" /> Grand Showroom Experience
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {STORE_CONFIG.fullName}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Sales · Service · Accessories · Gadgets
            </p>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="mt-4 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold px-4 py-1.5 cursor-pointer"
            >
              Enter Storefront →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
