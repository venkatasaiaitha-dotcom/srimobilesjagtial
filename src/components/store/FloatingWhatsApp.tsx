"use client";

import React from "react";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";

export function FloatingWhatsApp() {
  return (
    <motion.a
      href={buildWhatsAppUrl(
        `Hello ${STORE_CONFIG.fullName}! I'm browsing your website and would like to enquire about a smartphone.`
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Sri Mobiles on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.7, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="hidden lg:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 shadow-xl shadow-emerald-900/25 border border-emerald-400/40"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-80" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
      </span>
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-bold tracking-tight">
        WhatsApp Enquiry
      </span>
    </motion.a>
  );
}
