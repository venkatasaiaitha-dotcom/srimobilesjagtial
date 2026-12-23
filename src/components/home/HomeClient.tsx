"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Box,
  ChevronDown,
  Clock,
  Compass,
  Headphones,
  Layers,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Store,
} from "lucide-react";
import type { OfferBanner, Product } from "@/types/store";
import { FEATURED_CATEGORIES, STORE_REVIEWS } from "@/data/products";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import { ProductCard } from "@/components/store/ProductCard";
import { SpecialOfferBannerStrip } from "@/components/home/SpecialOfferBannerStrip";
import { CinematicLoader } from "@/components/home/CinematicLoader";
import { FadeUpReveal } from "@/components/motion/MotionPrimitives";
import { useGsapShowroomScroll } from "@/components/motion/GsapScrollRegistry";
import { Showcase3DLab } from "@/components/three/Showcase3DLab";
import { EmiEstimator } from "@/components/store/EmiEstimator";

const TOP_BRANDS = [
  { name: "Apple", note: "iPhone 17, Pro, MacBook & Watch" },
  { name: "Samsung", note: "Galaxy S25 Ultra, A-Series & Watch" },
  { name: "OnePlus", note: "Flagship 5G & Audio Ecosystem" },
  { name: "Xiaomi", note: "Leica Camera Flagships" },
  { name: "Redmi", note: "Note Series & Everyday 5G" },
  { name: "Realme", note: "GT Performance & 5G Series" },
  { name: "Vivo", note: "ZEISS Co-Engineered Flagships" },
  { name: "OPPO", note: "Reno & F-Series 5G Portraits" },
  { name: "Motorola", note: "Edge pOLED & Clean Hello UI" },
  { name: "Nothing", note: "Iconic Glyph Design & Clean OS" },
];

const WHY_SRI_MOBILES = [
  {
    title: "Multiple Smartphone Brands",
    description:
      "Compare Apple, Samsung, OnePlus, OPPO, Vivo, Realme, Redmi, Motorola, and Nothing side-by-side under one roof.",
    icon: Layers,
  },
  {
    title: "Complete Product Variety",
    description:
      "New Indian Seal Pack smartphones, quality-checked pre-owned phones, laptops, Android Smart TVs, smartwatches, and genuine accessories.",
    icon: Smartphone,
  },
  {
    title: "Personal Shopping Assistance",
    description:
      "Hands-on guidance from our Jagtial showroom team to match the right camera, storage, and battery to your daily needs.",
    icon: Compass,
  },
  {
    title: "Sales, Service & Support",
    description:
      "Trusted local after-sales guidance, accessory setup, and quick WhatsApp enquiry support before and after purchase.",
    icon: Headphones,
  },
  {
    title: "Convenient Jagtial Location",
    description:
      "Easy-to-reach showroom at Yawar Road, Near Noor Masjid, Beside Balaji Medical, open daily from 10:00 AM to 9:30 PM.",
    icon: Store,
  },
];

export function HomeClient({
  products,
  offerBanners,
}: {
  products: Product[];
  offerBanners: OfferBanner[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);
  const [activeCollectionIndex, setActiveCollectionIndex] = useState(0);
  const [launchFilter, setLaunchFilter] = useState<string>("All");

  const homeScopeRef = useRef<HTMLDivElement | null>(null);
  useGsapShowroomScroll(homeScopeRef);

  const featuredSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: featuredProgress } = useScroll({
    target: featuredSectionRef,
    offset: ["start end", "end start"],
  });
  const featuredParallaxY = useTransform(
    featuredProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [28, -28]
  );

  const featuredCollection = products.filter((p) => p.isFeatured).slice(0, 5);
  const activeFeatured =
    featuredCollection[activeCollectionIndex] ?? products[0];

  const smartphoneShowcase = products
    .filter((p) =>
      ["Smartphones", "Premium Smartphones", "Budget Smartphones", "5G Smartphones"].includes(
        p.category
      )
    )
    .slice(0, 8);

  const newLaunchesAll = products.filter((p) => p.isNewLaunch);
  const launchBrands = [
    "All",
    ...Array.from(new Set(newLaunchesAll.map((p) => p.brand))),
  ];
  const filteredLaunches =
    launchFilter === "All"
      ? newLaunchesAll.slice(0, 4)
      : newLaunchesAll.filter((p) => p.brand === launchFilter).slice(0, 4);

  return (
    <div ref={homeScopeRef} className="overflow-x-clip">
      <CinematicLoader />

      {/* ================================================================= */}
      {/* 2. FULL-SCREEN CINEMATIC VIDEO HERO SECTION                       */}
      {/* ================================================================= */}
      <section className="relative w-full h-[100svh] min-h-[620px] max-h-[980px] overflow-hidden bg-slate-950 flex items-center justify-center">
        {/* Background Video / Fallback Poster */}
        {!videoFailed ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-video-poster.jpg"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          >
            <source src="/videos/sri-mobiles-ad.mp4" type="video/mp4" />
          </video>
        ) : (
          <Image
            src="/images/hero-video-poster.jpg"
            alt="Sri Mobiles Jagtial Showroom"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}

        {/* Cinematic Dark Shading Overlays for Text Readability */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/40 to-slate-950/85"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-radial from-transparent via-slate-950/20 to-slate-950/70"
        />

        {/* Hero Overlay Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white pt-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-300 mb-5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Authorized Multi-Brand Mobile Showroom · Jagtial</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03]"
          >
            <span className="block bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
              SRI MOBILES
            </span>
            <span className="block text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[0.24em] text-white/95 mt-2">
              JAGTIAL
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-base sm:text-xl font-semibold text-amber-200 tracking-wide"
          >
            &ldquo;Your Smartphone. Your Style. Your Store.&rdquo;
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 text-sm sm:text-base text-slate-200/90 max-w-2xl mx-auto leading-relaxed"
          >
            Discover the latest smartphones, explore premium brands, and experience technology at Sri Mobiles.
          </motion.p>

          {/* Touch-Friendly Mobile-First Hero CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-xl shadow-blue-600/30 transition-all hover:scale-[1.03] min-h-[48px]"
            >
              EXPLORE MOBILES <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="#showcase-3d"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-xl shadow-amber-400/20 transition-all hover:scale-[1.03] min-h-[48px]"
            >
              <Box className="w-4 h-4" />
              3D SHOWROOM
            </Link>

            <Link
              href="#visit-our-store"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/30 px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all hover:scale-[1.03] min-h-[48px]"
            >
              <MapPin className="w-4 h-4 text-amber-300" />
              VISIT OUR STORE
            </Link>
          </motion.div>
        </div>

        {/* Scroll Down Cue */}
        <motion.a
          href="#about-us"
          aria-label="Scroll to brand introduction"
          animate={prefersReducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1 text-white/75 hover:text-white text-[10px] font-bold uppercase tracking-[0.2em]"
        >
          <span>Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </motion.a>
      </section>

      {/* ================================================================= */}
      {/* ADMIN-CONTROLLED SPECIAL OFFERS BANNER STRIP                      */}
      {/* ================================================================= */}
      <div id="offers" className="bg-[#F9FAFB] pb-4">
        <SpecialOfferBannerStrip banners={offerBanners} />
      </div>

      {/* ================================================================= */}
      {/* SECTION 1 — BRAND INTRODUCTION (ACTUAL STORE PHOTOGRAPHS)         */}
      {/* ================================================================= */}
      <section
        id="about-us"
        className="bg-white border-b border-slate-200/70 py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <FadeUpReveal className="lg:col-span-5 space-y-5">
              <span className="inline-block text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700">
                Sri Mobiles · Jagtial
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                MORE THAN JUST A MOBILE STORE.
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Discover technology, innovation, and the latest smartphones at Sri Mobiles, Jagtial.
              </p>
              <p className="text-sm text-slate-500 leading-relaxed">
                Located at {STORE_CONFIG.location.addressLine1}, our showroom brings together leading smartphone brands, laptops, Android Smart TVs, and genuine accessories with transparent local service.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-blue-700 text-white px-5 py-3 text-xs sm:text-sm font-bold transition-colors"
                >
                  Browse Full Catalogue <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${STORE_CONFIG.fullName}! I would like to enquire about smartphones at your Jagtial showroom.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-xs sm:text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Store Desk
                </a>
              </div>
            </FadeUpReveal>

            {/* Actual Storefront & Showroom Interior Photographs */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
                className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-lg group"
              >
                <Image
                  src="/images/store-exterior.jpg"
                  alt="Sri Mobiles Jagtial Showroom Exterior"
                  fill
                  sizes="(max-width: 640px) 100vw, 35vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 text-white">
                  <p className="text-xs font-extrabold">Showroom Exterior</p>
                  <p className="text-[11px] text-slate-200">Yawar Road, Jagtial</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-lg group sm:mt-6"
              >
                <Image
                  src="/images/store-brand-wall.jpg"
                  alt="Sri Mobiles Jagtial Multi-Brand Display Wall"
                  fill
                  sizes="(max-width: 640px) 100vw, 35vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent p-4 text-white">
                  <p className="text-xs font-extrabold">Multi-Brand Wall</p>
                  <p className="text-[11px] text-slate-200">All Leading Smartphone Brands</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* INTERACTIVE 3D SMARTPHONE SHOWCASE LAB (FUTURISTIC DARK STAGE)    */}
      {/* ================================================================= */}
      <Showcase3DLab products={products} />

      {/* ================================================================= */}
      {/* SECTION 2 — EXPLORE SMARTPHONES                                   */}
      {/* ================================================================= */}
      <section className="bg-[#F9FAFB] py-14 sm:py-20" data-gsap-reveal>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUpReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Explore Smartphones
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Latest Flagships &amp; Everyday 5G Phones
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-800"
              >
                View Full Catalogue <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeUpReveal>

          <div
            data-gsap-stagger
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
          >
            {smartphoneShowcase.map((product, index) => (
              <div key={product.id} data-gsap-item>
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CATEGORIES SHOWCASE (INCLUDING LAPTOPS, TVS, PRE-OWNED & GEAR)    */}
      {/* ================================================================= */}
      <section className="bg-white border-y border-slate-200/70 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUpReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Shop by Category
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Mobiles, Laptops, Smart TVs &amp; Accessories
                </h2>
              </div>
            </div>
          </FadeUpReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_CATEGORIES.map((cat, idx) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group flex items-center justify-between gap-4 rounded-3xl bg-[#F9FAFB] hover:bg-white border border-slate-200/80 hover:border-blue-300 p-5 shadow-xs hover:shadow-xl hover:shadow-blue-950/5 transition-all"
                >
                  <div className="space-y-2 max-w-[60%]">
                    <span className="inline-block rounded-full bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                      {cat.badge}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {cat.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 pt-1">
                      Explore{" "}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                  <div className="relative w-28 h-28 shrink-0 rounded-2xl bg-white border border-slate-100 p-2 overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="112px"
                      className="object-contain p-1 transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3 — EXPLORE TOP BRANDS                                    */}
      {/* ================================================================= */}
      <section id="brands" className="bg-[#F9FAFB] py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUpReveal>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Explore Top Brands
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                10 Leading Smartphone Brands in Stock
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                Choose a brand below to inspect models, specifications, and enquire directly on WhatsApp.
              </p>
            </div>
          </FadeUpReveal>

          {/* Animated Brand Marquee */}
          <div className="relative mb-10 py-3 border-y border-slate-200/80 bg-white rounded-2xl overflow-hidden">
            <div className="animate-marquee flex items-center gap-10">
              {[...TOP_BRANDS, ...TOP_BRANDS].map((b, i) => (
                <Link
                  key={`${b.name}-${i}`}
                  href={`/shop?brand=${encodeURIComponent(b.name)}`}
                  className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-400 hover:text-blue-700 transition-colors px-4 whitespace-nowrap"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </div>

          {/* 10-Brand Editorial Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {TOP_BRANDS.map((brand, idx) => (
              <motion.div
                key={brand.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href={`/shop?brand=${encodeURIComponent(brand.name)}`}
                  className="group flex items-center justify-between rounded-2xl bg-white hover:bg-blue-700 border border-slate-200/80 hover:border-blue-700 p-5 transition-all duration-300 shadow-xs hover:shadow-lg hover:shadow-blue-700/20"
                >
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-white transition-colors">
                      {brand.name}
                    </h3>
                    <p className="text-xs text-slate-500 group-hover:text-blue-100 mt-0.5">
                      {brand.note}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 4 — FEATURED COLLECTION (CINEMATIC PARALLAX SHOWCASE)     */}
      {/* ================================================================= */}
      <section
        ref={featuredSectionRef}
        id="latest-launches"
        className="bg-white border-y border-slate-200/70 py-16 sm:py-24 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Editorial Spotlight */}
          {activeFeatured && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-[36px] bg-[#F9FAFB] border border-slate-200/80 p-6 sm:p-10">
              <motion.div
                style={{ y: featuredParallaxY }}
                className="lg:col-span-6 relative h-[280px] sm:h-[380px] rounded-3xl overflow-hidden bg-slate-950 shadow-xl"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatured.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="relative w-full h-full bg-white"
                  >
                    <Image
                      src={activeFeatured.images[0]}
                      alt={`${activeFeatured.brand} ${activeFeatured.model}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-contain p-6"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Featured Collection
                </span>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatured.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28 }}
                    className="space-y-3"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                      {activeFeatured.brand} · {activeFeatured.category}
                    </p>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      {activeFeatured.model}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {activeFeatured.description}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {activeFeatured.specs.display} · {activeFeatured.specs.processor}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="flex flex-wrap gap-2 pt-1">
                  {featuredCollection.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveCollectionIndex(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        activeCollectionIndex === idx
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      {item.model}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={`/products/${activeFeatured.slug}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-md transition-colors"
                  >
                    View Specifications <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${STORE_CONFIG.fullName}! Please share today's best store price for ${activeFeatured.brand} ${activeFeatured.model}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-xs sm:text-sm font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp for Best Price
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Latest Launches Filterable Grid */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Latest Launches
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Fresh Arrivals in Jagtial
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {launchBrands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setLaunchFilter(brand)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      launchFilter === brand
                        ? "bg-blue-700 text-white shadow-sm"
                        : "bg-[#F9FAFB] border border-slate-200 text-slate-600 hover:border-blue-300"
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredLaunches.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 5 — WHY SRI MOBILES? (VERIFIED BUSINESS CLAIMS ONLY)      */}
      {/* ================================================================= */}
      <section className="bg-[#F9FAFB] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUpReveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Why Sri Mobiles?
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                A Local Showroom Built Around Clarity &amp; Choice
              </h2>
            </div>
          </FadeUpReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_SRI_MOBILES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="rounded-3xl bg-white border border-slate-200/80 p-7 shadow-xs hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}

            {/* Verified EMI & Support Note Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="rounded-3xl bg-slate-900 text-white p-7 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 text-amber-300 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold">In-Store Finance &amp; Exchange Desk</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Check Bajaj Finserv, IDFC FIRST, TVS Credit, HDB EMI eligibility, or old phone exchange directly on WhatsApp or at our counter.
                </p>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${STORE_CONFIG.fullName}! I want to check EMI and exchange options.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
              >
                <MessageCircle className="w-4 h-4" />
                Ask Store Desk on WhatsApp →
              </a>
            </motion.div>
          </div>

          <div className="mt-12">
            <EmiEstimator />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 6 — VISIT OUR STORE (ACTUAL STORE PHOTOS & DIRECTIONS)    */}
      {/* ================================================================= */}
      <section
        id="visit-our-store"
        className="bg-white border-t border-slate-200/70 py-16 sm:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700">
                  Visit Our Store
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                  SRI MOBILES
                  <span className="block text-blue-700 text-2xl sm:text-3xl mt-0.5">
                    JAGTIAL
                  </span>
                </h2>
              </div>

              <div className="rounded-3xl bg-[#F9FAFB] border border-slate-200/80 p-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Showroom Address</p>
                    <p className="text-slate-600 mt-0.5">
                      {STORE_CONFIG.location.addressLine1},{" "}
                      {STORE_CONFIG.location.addressLine2}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {STORE_CONFIG.location.landmark}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-blue-700 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900">Phone &amp; WhatsApp</p>
                    <a
                      href={STORE_CONFIG.contact.phoneHref}
                      className="text-slate-600 hover:text-blue-700"
                    >
                      {STORE_CONFIG.contact.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900">Store Timings</p>
                    <p className="text-slate-600">{STORE_CONFIG.location.hours}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={STORE_CONFIG.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white px-6 py-3.5 text-sm font-bold shadow-lg shadow-blue-700/20 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${STORE_CONFIG.fullName}! I am planning to visit your Yawar Road showroom.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3.5 text-sm font-bold shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message on WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-md">
                <Image
                  src="/images/store-exterior.jpg"
                  alt="Sri Mobiles Jagtial Storefront"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-md">
                <Image
                  src="/images/store-brand-wall.jpg"
                  alt="Sri Mobiles Jagtial Interior Shelves"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SAMPLE CUSTOMER REVIEWS & SHOWROOM FEEDBACK                       */}
      {/* ================================================================= */}
      <section className="bg-[#F9FAFB] border-t border-slate-200/70 py-14 sm:py-18" data-gsap-reveal>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Shopper Feedback (Sample Previews)
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Why Jagtial Chooses Sri Mobiles
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Clearly marked sample customer reviews
            </span>
          </div>

          <div
            data-gsap-stagger
            className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto pb-2 snap-x no-scrollbar"
          >
            {STORE_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                data-gsap-item
                className="snap-start shrink-0 w-[85vw] sm:w-[360px] md:w-auto rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-500">
                      {rev.date}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {rev.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{rev.author}</span>
                  <span className="text-slate-500">{rev.city}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
