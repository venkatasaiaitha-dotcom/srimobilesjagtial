"use client";

import React from "react";
import { motion } from "framer-motion";

export function SriMobilesLogo({ size = 42 }: { size?: number }) {
  return (
    <motion.div
      whileHover={{ rotate: -6, scale: 1.06 }}
      transition={{ type: "spring", stiffness: 320, damping: 18 }}
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-full bg-slate-950 border-2 border-amber-500/80 shadow-md shadow-blue-900/20 flex items-center justify-center overflow-hidden"
    >
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="smGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>
        {/* Orbital Swoosh */}
        <path
          d="M10 38 C 18 48, 46 48, 54 24"
          fill="none"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Smartphone Outline */}
        <rect
          x="22"
          y="14"
          width="20"
          height="34"
          rx="4"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        {/* Screen Accent */}
        <text
          x="32"
          y="33"
          textAnchor="middle"
          fill="url(#smGold)"
          fontSize="11"
          fontWeight="800"
        >
          శ్రీ
        </text>
        {/* Lightning Bolt */}
        <path
          d="M44 10 L38 20 L43 20 L39 29 L49 17 L44 17 Z"
          fill="url(#smGold)"
        />
      </svg>
    </motion.div>
  );
}
