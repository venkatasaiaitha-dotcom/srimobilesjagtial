"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BatteryCharging,
  Camera,
  Cpu,
  GitCompareArrows,
  MessageCircle,
  Monitor,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types/store";
import type { CameraAnglePreset } from "@/components/three/Smartphone3DModel";

// Dynamically load Three.js canvas client-side to keep initial mobile page load ultra-fast
const Smartphone3DModel = dynamic(
  () =>
    import("@/components/three/Smartphone3DModel").then(
      (m) => m.Smartphone3DModel
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500/40 border-t-blue-400 animate-spin" />
        <span>Loading 3D Showroom...</span>
      </div>
    ),
  }
);

const ANGLE_PRESETS: { id: CameraAnglePreset; label: string }[] = [
  { id: "hero", label: "3/4 View" },
  { id: "front", label: "Front OLED" },
  { id: "camera", label: "Camera Array" },
  { id: "side", label: "Side Frame" },
];

export function Showcase3DLab({ products }: { products: Product[] }) {
  const { toggleCompare, isCompared } = useStore();
  const showcasePhones = products
    .filter((p) => p.isFeatured && p.category.includes("Smartphones"))
    .slice(0, 6);

  const items = showcasePhones.length > 0 ? showcasePhones : products.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const [anglePreset, setAnglePreset] = useState<CameraAnglePreset>("hero");
  const [autoRotate, setAutoRotate] = useState(true);

  const activePhone = items[activeIndex] ?? items[0];
  if (!activePhone) return null;

  const activeColor = activePhone.colors[colorIndex] ?? {
    name: "Titanium Black",
    hex: "#1E293B",
  };
  const compared = isCompared(activePhone.id);

  const handleSelectPhone = (idx: number) => {
    setActiveIndex(idx);
    setColorIndex(0);
  };

  return (
    <section
      id="showcase-3d"
      className="relative bg-[#070B14] text-white py-14 sm:py-20 lg:py-24 overflow-hidden border-y border-slate-800/80"
    >
      {/* Subtle ambient glow backdrops */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Interactive 3D Showroom
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-3">
              Inspect Every Curve in Real-Time 3D
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
              Rotate flagship smartphones 360°, switch titanium finishes, and examine camera silhouettes right from your mobile screen before visiting our Jagtial counter.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-bold text-slate-100 cursor-pointer transition-colors"
          >
            {autoRotate ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-300" /> Pause 3D Spin
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" /> Auto-Spin 3D
              </>
            )}
          </button>
        </div>

        {/* Horizontal Mobile-Friendly Device Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 snap-x no-scrollbar">
          {items.map((phone, idx) => (
            <button
              key={phone.id}
              type="button"
              onClick={() => handleSelectPhone(idx)}
              className={`snap-start shrink-0 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold border transition-all cursor-pointer min-h-[44px] ${
                idx === activeIndex
                  ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider opacity-75 block text-left">
                {phone.brand}
              </span>
              {phone.model}
            </button>
          ))}
        </div>

        {/* Main 3D Stage Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center rounded-[32px] bg-white/[0.04] backdrop-blur-xl border border-white/10 p-4 sm:p-8 shadow-2xl">
          {/* 3D Canvas Column */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative h-[340px] sm:h-[430px] lg:h-[480px] w-full rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-900/90 border border-white/10 overflow-hidden">
              <Smartphone3DModel
                brand={activePhone.brand}
                model={activePhone.model}
                colorHex={activeColor.hex}
                colorName={activeColor.name}
                fallbackImage={activePhone.images[0]}
                anglePreset={anglePreset}
                autoRotate={autoRotate}
              />
            </div>

            {/* Camera Angle Presets */}
            <div className="grid grid-cols-4 gap-2 mt-3">
              {ANGLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setAnglePreset(preset.id);
                    setAutoRotate(false);
                  }}
                  className={`rounded-xl py-2.5 px-2 text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer min-h-[40px] ${
                    anglePreset === preset.id && !autoRotate
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Details & Live Finish Customizer Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-[11px] font-bold text-blue-200">
                {activePhone.brand} · {activePhone.category}
              </span>
              {activePhone.is5G && (
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-slate-200">
                  5G Ready
                </span>
              )}
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-[11px] font-bold text-emerald-300">
                ₹0 Down Payment EMI*
              </span>
            </div>

            <div>
              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                {activePhone.model}
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {activePhone.tagline}
              </p>
            </div>

            {/* Interactive 3D Finish Switcher */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                3D Finish: <span className="text-white">{activeColor.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {activePhone.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIndex(idx)}
                    className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-bold border transition-all cursor-pointer min-h-[42px] ${
                      idx === colorIndex
                        ? "bg-white text-slate-950 border-white shadow-md"
                        : "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-slate-400/60 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Hardware Specs Glass Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5">
                <Monitor className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 font-semibold">Display</p>
                  <p className="text-white font-bold mt-0.5">{activePhone.specs.display}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5">
                <Cpu className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 font-semibold">Chipset</p>
                  <p className="text-white font-bold mt-0.5">{activePhone.specs.processor}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 font-semibold">Camera System</p>
                  <p className="text-white font-bold mt-0.5">{activePhone.specs.rearCamera}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 flex items-start gap-2.5">
                <BatteryCharging className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 font-semibold">Battery &amp; Charge</p>
                  <p className="text-white font-bold mt-0.5">{activePhone.specs.battery}</p>
                </div>
              </div>
            </div>

            {/* Large Touch-Friendly Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${STORE_CONFIG.fullName}! I explored ${activePhone.brand} ${activePhone.model} (${activeColor.name}) in your 3D showroom. Please share today's best store price & ₹0 Down Payment EMI details.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3.5 text-sm font-extrabold shadow-lg shadow-emerald-950/30 transition-colors min-h-[48px]"
              >
                <MessageCircle className="w-4 h-4" />
                Ask Best Price on WhatsApp
              </a>

              <div className="flex gap-2.5">
                <Link
                  href={`/products/${activePhone.slug}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white text-slate-950 hover:bg-blue-50 px-5 py-3.5 text-sm font-extrabold transition-colors min-h-[48px]"
                >
                  Full Specs <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    toggleCompare(
                      activePhone.id,
                      `${activePhone.brand} ${activePhone.model}`
                    )
                  }
                  aria-label="Compare selected 3D smartphone"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3.5 text-xs font-bold border transition-colors cursor-pointer min-h-[48px] ${
                    compared
                      ? "bg-blue-600 border-blue-400 text-white"
                      : "bg-white/10 border-white/15 text-white hover:bg-white/20"
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4" />
                  <span className="sm:hidden lg:inline">
                    {compared ? "Comparing" : "Compare"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
