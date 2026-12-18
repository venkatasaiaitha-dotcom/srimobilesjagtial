"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Flame,
  MessageCircle,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import { FadeUpReveal } from "@/components/motion/MotionPrimitives";

interface ReelHighlight {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  views: string;
  image: string;
  accent: string;
  reelUrl: string;
  ctaHref: string;
  whatsappMsg: string;
  highlights: string[];
}

const REEL_HIGHLIGHTS: ReelHighlight[] = [
  {
    id: "reel-curtain",
    tag: "Grand Showroom Reveal",
    title: "Sri Mobiles Jagtial · Everything Under One Roof",
    subtitle: "Sales · Service · Accessories · Gadgets at Yawar Road",
    views: "Featured Reel",
    image: "/images/showroom-grand-reveal.jpg",
    accent: "from-rose-700/80 via-slate-950/50 to-slate-950/90",
    reelUrl: "https://www.instagram.com/reel/DXpMAvgDfxn/",
    ctaHref: "/shop",
    whatsappMsg: "Hello Sri Mobiles Jagtial! I watched your showroom reveal reel and want to enquire about available stock.",
    highlights: ["Indian Seal Pack Phones", "Live Counter Demos", "Trusted Sales & Service"],
  },
  {
    id: "reel-iphone17",
    tag: "Apple Flagship Stock",
    title: "iPhone 17, 17 Air & Pro Series — Full Stock Ready",
    subtitle: "Zero Down Payment EMI & Old iPhone Exchange Facility",
    views: "62.1K Views",
    image: "/images/phone-iphone-pro.jpg",
    accent: "from-blue-900/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?brand=Apple",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share today's best price & exchange offer for iPhone 17 / Pro models.",
    highlights: ["All Credit Cards Accepted", "Instant Exchange Value", "1 Year Apple India Warranty"],
  },
  {
    id: "reel-used",
    tag: "Quality Checked · EMI Avl",
    title: "Certified Pre-Owned iPhones & 5G Smartphones",
    subtitle: "100% Quality Checked with Bajaj Finance EMI on Old Phones",
    views: "40.8K Views",
    image: "/images/used-phones-tray.svg",
    accent: "from-emerald-800/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?category=Pre-Owned%20Phones",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share currently available certified pre-owned phones and EMI options.",
    highlights: ["100% Quality Checked", "Exchange & Cash Buyback", "Bajaj Finserv EMI Available"],
  },
  {
    id: "reel-tv",
    tag: "Smart TVs & Audio",
    title: "Frameless Android Smart TVs, Soundbars & Party Speakers",
    subtitle: "22\" to 43\" Smart TVs + 120W/140W/160W Soundbars in Stock",
    views: "38.5K Views",
    image: "/images/smart-tv-soundbar.svg",
    accent: "from-indigo-900/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?category=Smart%20TVs%20%26%20Audio",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share today's best price for Android Smart TVs and 160W Soundbars.",
    highlights: ["Frameless Full HD / 4K", "Zero Down Payment EMI", "Live Audio Demo at Store"],
  },
  {
    id: "reel-laptops",
    tag: "Laptops & MacBooks",
    title: "MacBook M5, Core i3 / i7 & Ryzen Laptops",
    subtitle: "Student, Office & Creator Laptops with Easy Monthly EMI",
    views: "15K Views",
    image: "/images/laptops-studio.svg",
    accent: "from-slate-800/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?category=Laptops",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share available MacBook, Intel i3/i7, and Ryzen laptop prices.",
    highlights: ["MacBook M5 512GB", "HP & ThinkBook Series", "Bajaj / IDFC EMI Avl"],
  },
  {
    id: "reel-vivo-oppo",
    tag: "Pre-Book & Launch Offers",
    title: "vivo ZEISS Pro Cameras & OPPO F35 Series 5G",
    subtitle: "Surprise Gifts, Screen Protection & Cashback Deals",
    views: "5.2K+ Views",
    image: "/images/phone-vivo-pro.jpg",
    accent: "from-amber-700/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?brand=Vivo",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share today's best offer & pre-book gifts on Vivo & OPPO 5G models.",
    highlights: ["ZEISS Portrait Optics", "Live Counter Demo", "Bundle Accessory Perks"],
  },
  {
    id: "reel-accessories",
    tag: "Cases, Buds & Gear",
    title: "TWS Earbuds, Neckbands, Cases & Fast Chargers",
    subtitle: "vivo TWS, OPPO Buds Pro Plus, Armor Cases & Smartwatches",
    views: "49.7K Views",
    image: "/images/accessories-wall.jpg",
    accent: "from-blue-800/70 via-slate-900/40 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/shop?category=Accessories",
    whatsappMsg: "Hello Sri Mobiles Jagtial! I want to enquire about smartphone cases, TWS earbuds, and fast chargers.",
    highlights: ["Converter & Armor Cases", "ANC Earbuds & Neckbands", "Genuine Fast Chargers"],
  },
  {
    id: "reel-luckydraw",
    tag: "100 Happy Customers",
    title: "Festive Lucky Draw & ₹0 Down Payment Celebration",
    subtitle: "Electric Bike Grand Prize, Smart TVs, Watches & Earbuds Gifts",
    views: "51.5K Views",
    image: "/images/hero-flagship.jpg",
    accent: "from-amber-600/75 via-rose-950/45 to-slate-950/90",
    reelUrl: STORE_CONFIG.social.instagram,
    ctaHref: "/#offers",
    whatsappMsg: "Hello Sri Mobiles Jagtial! Please share details about your current festive offers and lucky draw perks.",
    highlights: ["Bajaj · IDFC · TVS · HDB", "100+ Customer Rewards", "Yawar Road Showroom"],
  },
];

export function ReelsShowcase() {
  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeReelIndex === null) return;
    const timer = window.setInterval(() => {
      setActiveReelIndex((prev) =>
        prev === null ? null : (prev + 1) % REEL_HIGHLIGHTS.length
      );
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeReelIndex]);

  const activeReel =
    activeReelIndex !== null ? REEL_HIGHLIGHTS[activeReelIndex] : null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <FadeUpReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600">
              <Film className="w-3.5 h-3.5" /> Inspired by {STORE_CONFIG.social.instagramHandle} Reels
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Showroom Reels &amp; Visual Highlights
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Tap any animated reel story below to preview our showroom highlights or enquire directly on WhatsApp.
            </p>
          </div>

          <a
            href={STORE_CONFIG.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-bold shadow-sm transition-colors self-start md:self-auto"
          >
            Follow {STORE_CONFIG.social.instagramHandle} on Instagram
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </FadeUpReveal>

      {/* Vertical 9:16 Animated Reel Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        {REEL_HIGHLIGHTS.map((reel, idx) => (
          <motion.div
            key={reel.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25) }}
            whileHover={{ y: -6, scale: 1.015 }}
            onClick={() => setActiveReelIndex(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveReelIndex(idx);
              }
            }}
            className="group relative aspect-[9/14] rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-md hover:shadow-2xl cursor-pointer text-left"
          >
            {/* Subtle Continuous Ken Burns Motion Visual */}
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{
                repeat: Infinity,
                duration: 10 + (idx % 3) * 2,
                ease: "easeInOut",
              }}
              className="absolute inset-0 bg-[#F9FAFB]"
            >
              <Image
                src={reel.image}
                alt={reel.title}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </motion.div>

            {/* Gradient Overlay */}
            <div
              className={`absolute inset-0 bg-gradient-to-b ${reel.accent}`}
            />

            {/* Top Pills */}
            <div className="relative z-10 p-3.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900 shadow">
                <Flame className="w-3 h-3 text-amber-600" />
                {reel.views}
              </span>
              <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-white group-hover:bg-blue-600 group-hover:border-blue-500 transition-colors">
                <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
              </span>
            </div>

            {/* Bottom Info */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 space-y-1.5 text-white">
              <span className="inline-block rounded-md bg-amber-500/90 text-slate-950 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide">
                {reel.tag}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold leading-snug line-clamp-2">
                {reel.title}
              </h3>
              <p className="text-[11px] text-white/80 line-clamp-2">
                {reel.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Interactive Animated Reel Story Player Modal */}
      <AnimatePresence>
        {activeReel && activeReelIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="relative w-full max-w-md rounded-[32px] bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden text-white"
            >
              {/* Animated Story Progress Bars */}
              <div className="absolute top-3 inset-x-4 z-20 flex gap-1">
                {REEL_HIGHLIGHTS.map((r, i) => (
                  <div
                    key={r.id}
                    className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden"
                  >
                    {i < activeReelIndex && <div className="h-full w-full bg-white" />}
                    {i === activeReelIndex && (
                      <motion.div
                        key={`prog-${activeReelIndex}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 6, ease: "linear" }}
                        className="h-full bg-amber-400"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Header */}
              <div className="relative z-20 pt-7 px-5 pb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> {activeReel.tag}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {STORE_CONFIG.fullName} · {activeReel.views}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReelIndex(null)}
                  aria-label="Close reel story"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Animated Visual Stage */}
              <div className="relative h-72 sm:h-80 w-full bg-[#F9FAFB] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeReel.id}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="relative w-full h-full"
                  >
                    <Image
                      src={activeReel.image}
                      alt={activeReel.title}
                      fill
                      sizes="448px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  aria-label="Previous reel"
                  onClick={() =>
                    setActiveReelIndex(
                      (activeReelIndex - 1 + REEL_HIGHLIGHTS.length) %
                        REEL_HIGHLIGHTS.length
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next reel"
                  onClick={() =>
                    setActiveReelIndex(
                      (activeReelIndex + 1) % REEL_HIGHLIGHTS.length
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Details & Actions */}
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold">{activeReel.title}</h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {activeReel.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeReel.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-slate-100"
                    >
                      ✓ {h}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppUrl(activeReel.whatsappMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-3 px-4"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp for Price
                  </a>
                  <Link
                    href={activeReel.ctaHref}
                    onClick={() => setActiveReelIndex(null)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-3 px-4"
                  >
                    Browse Products
                  </Link>
                </div>

                <a
                  href={activeReel.reelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-[11px] font-semibold text-amber-400 hover:underline"
                >
                  Watch Original Reel on Instagram ↗
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
