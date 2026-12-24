"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import { useStore } from "@/context/StoreContext";
import { SriMobilesLogo } from "@/components/brand/SriMobilesLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Smartphones", href: "/shop" },
  { label: "Brands", href: "/#brands" },
  { label: "Latest Launches", href: "/#latest-launches" },
  { label: "Offers", href: "/#offers" },
  { label: "About Us", href: "/#about-us" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const {
    cartCount,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setSearchOpen]);

  // Transparent over hero video at top of homepage; clean solid glassmorphic bar on scroll or inner pages
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={`${
        isHome ? "fixed top-0 inset-x-0" : "sticky top-0"
      } z-40 transition-all duration-300 ${
        isTransparent
          ? "bg-gradient-to-b from-slate-950/75 via-slate-950/40 to-transparent text-white"
          : "bg-white/95 backdrop-blur-xl shadow-sm border-b border-slate-200/80 text-slate-900"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
          <SriMobilesLogo size={38} />
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-base sm:text-xl font-extrabold tracking-tight transition-colors whitespace-nowrap ${
                  isTransparent ? "text-white" : "text-slate-900"
                }`}
              >
                {STORE_CONFIG.name}
              </span>
              <span
                className={`hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                  isTransparent
                    ? "bg-amber-400/20 border-amber-300/40 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-700"
                }`}
              >
                Jagtial
              </span>
            </div>
            <p
              className={`text-[10px] font-bold leading-none hidden sm:block ${
                isTransparent ? "text-slate-200/85" : "text-amber-700"
              }`}
            >
              Sales · Service · Accessories · Gadgets
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : !link.href.startsWith("/#") && pathname.startsWith(link.href);

            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                  isTransparent
                    ? active
                      ? "text-amber-300 bg-white/10"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                    : active
                    ? "text-blue-700 bg-blue-50/80"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Search Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setSearchOpen(true)}
            aria-label="Search smartphones"
            className={`inline-flex items-center justify-center gap-2 rounded-xl w-9 h-9 sm:w-auto sm:h-10 sm:px-3 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              isTransparent
                ? "bg-white/15 hover:bg-white/25 text-white border border-white/20 backdrop-blur-md"
                : "bg-slate-100 hover:bg-slate-200/80 text-slate-600"
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="hidden xl:inline">Search...</span>
          </motion.button>

          {/* Wishlist Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setWishlistOpen(true)}
            aria-label="Open wishlist"
            className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isTransparent
                ? "border-white/20 bg-white/15 hover:bg-white/25 text-white backdrop-blur-md"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            }`}
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center shadow"
              >
                {wishlist.length}
              </motion.span>
            )}
          </motion.button>

          {/* Bag / Cart Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setCartOpen(true)}
            aria-label="Open enquiry bag"
            className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white px-2.5 sm:px-3.5 h-9 sm:h-10 text-xs sm:text-sm font-semibold shadow-sm shadow-blue-700/25 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="min-w-[18px] sm:min-w-[20px] h-4 sm:h-5 px-1 sm:px-1.5 rounded-full bg-white/20 text-white text-[11px] sm:text-xs font-bold flex items-center justify-center">
              {cartCount}
            </span>
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className={`lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center ${
              isTransparent
                ? "border-white/25 bg-white/15 text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden border-t border-slate-100 bg-white text-slate-900 shadow-xl"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-blue-700 hover:bg-blue-50/70 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold"
                >
                  View Bag ({cartCount})
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${STORE_CONFIG.fullName}! I have an enquiry.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Store
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
