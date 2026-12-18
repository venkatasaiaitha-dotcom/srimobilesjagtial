"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SriMobilesLogo } from "@/components/brand/SriMobilesLogo";

const LOADER_SESSION_KEY = "srimobiles_intro_played_v2";

export function CinematicLoader() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    try {
      const seen = sessionStorage.getItem(LOADER_SESSION_KEY);
      if (!seen) {
        sessionStorage.setItem(LOADER_SESSION_KEY, "1");
        const tShow = window.setTimeout(() => setVisible(true), 0);
        const tHide = window.setTimeout(() => setVisible(false), 1250);
        return () => {
          window.clearTimeout(tShow);
          window.clearTimeout(tHide);
        };
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[70] bg-slate-950 flex flex-col items-center justify-center px-6"
        >
          {/* Ambient Electric Blue & Warm Gold Glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute w-80 h-80 rounded-full bg-blue-600/20 blur-3xl"
          />

          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <SriMobilesLogo size={72} />

            {/* Glowing Orbital Arc */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.15 }}
              className="mt-4 h-0.5 w-36 rounded-full bg-gradient-to-r from-transparent via-sky-400 to-transparent"
            />

            <motion.h2
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-[0.18em] text-amber-300 uppercase"
            >
              SRI MOBILES
            </motion.h2>
            <motion.p
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.3 }}
              className="text-xs tracking-[0.3em] text-slate-300 uppercase mt-1"
            >
              Jagtial
            </motion.p>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="mt-6 text-[11px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Skip →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
