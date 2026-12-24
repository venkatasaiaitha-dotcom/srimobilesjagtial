"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageCircle,
  ShoppingBag,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import { useStore } from "@/context/StoreContext";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { cartCount, setCartOpen } = useStore();

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop") || pathname.startsWith("/products");

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1.5 max-w-md mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors ${
            isHome ? "text-blue-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors ${
            isShop ? "text-blue-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Smartphone className="w-5 h-5" />
          <span>Mobiles</span>
        </Link>

        <Link
          href="/#offers"
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold text-slate-600 hover:text-blue-700 transition-colors"
        >
          <Sparkles className="w-5 h-5 text-amber-600" />
          <span>Offers</span>
        </Link>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label="Open enquiry bag"
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-blue-700 text-white text-[9px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </button>

        <a
          href={buildWhatsAppUrl(
            `Hello ${STORE_CONFIG.fullName}! I am browsing on mobile and want to enquire about a smartphone.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Sticky WhatsApp enquiry"
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 mx-0.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold shadow-sm"
        >
          <MessageCircle className="w-5 h-5" />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  );
}
