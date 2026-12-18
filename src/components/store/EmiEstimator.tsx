"use client";

import React, { useState } from "react";
import { Calculator, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";

const DEVICE_TIERS = [
  { id: "5g-everyday", label: "Everyday 5G Smartphone", categoryHint: "Redmi / Realme / Motorola / Samsung A" },
  { id: "flagship-pro", label: "Flagship / iPhone Series", categoryHint: "iPhone 17 / Galaxy S25 Ultra / OnePlus 13" },
  { id: "certified-used", label: "Certified Pre-Owned Phone", categoryHint: "Tested iPhones & 5G Used Devices" },
  { id: "laptop-tv", label: "MacBook / Laptop / Smart TV", categoryHint: "Apple M5 / Core i7 / Android Smart TV" },
];

const TENURES = [3, 6, 9, 12];

export function EmiEstimator() {
  const [selectedTier, setSelectedTier] = useState(DEVICE_TIERS[1].id);
  const [partner, setPartner] = useState<string>(STORE_CONFIG.emiPartners[0]);
  const [downPayment, setDownPayment] = useState<"₹0 Down Payment" | "20% Down Payment">("₹0 Down Payment");
  const [tenure, setTenure] = useState<number>(6);
  const [hasExchange, setHasExchange] = useState<boolean>(true);
  const [oldDeviceModel, setOldDeviceModel] = useState<string>("");

  const tierObj = DEVICE_TIERS.find((t) => t.id === selectedTier) ?? DEVICE_TIERS[0];

  const whatsappMsg = `Hello ${STORE_CONFIG.fullName}! I want to check EMI & exchange eligibility:\n• Category: ${tierObj.label}\n• Preferred Finance Partner: ${partner}\n• Down Payment Option: ${downPayment}\n• Tenure: ${tenure} Months\n• Old Phone Exchange: ${hasExchange ? oldDeviceModel.trim() || "Yes, have old phone" : "No exchange"}\n\nPlease share today's store price & EMI eligibility details.`;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white border border-slate-800 p-6 sm:p-8 lg:p-10 shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Calculator className="w-3.5 h-3.5" />
            Instant EMI &amp; Exchange Planner
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Check Your Store EMI &amp; Exchange Eligibility
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Pick your device category, preferred finance partner, and tenure below. Send your preferences straight to our Yawar Road showroom desk on WhatsApp for exact monthly splits and exchange value.
          </p>
          <div className="space-y-2 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Paperless finance with {STORE_CONFIG.emiPartners.join(", ")}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Subject to quick KYC &amp; in-store eligibility check in Jagtial</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6 space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              1. Device Category
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEVICE_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTier(tier.id)}
                  className={`text-left rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer ${
                    selectedTier === tier.id
                      ? "bg-blue-600 border-blue-400 text-white shadow-md"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <p className="text-xs font-bold">{tier.label}</p>
                  <p className="text-[11px] text-slate-300/80 mt-0.5 line-clamp-1">
                    {tier.categoryHint}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                2. Finance Partner
              </label>
              <select
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
                aria-label="Finance Partner"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-xs sm:text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {STORE_CONFIG.emiPartners.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                3. Down Payment Preference
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["₹0 Down Payment", "20% Down Payment"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDownPayment(opt)}
                    className={`rounded-xl px-2.5 py-2.5 text-xs font-bold border transition-colors cursor-pointer ${
                      downPayment === opt
                        ? "bg-amber-500 text-slate-950 border-amber-400"
                        : "bg-slate-950/60 border-slate-700 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                4. Preferred Tenure
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {TENURES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTenure(m)}
                    className={`rounded-xl py-2 text-xs font-bold border transition-colors cursor-pointer ${
                      tenure === m
                        ? "bg-blue-600 text-white border-blue-400"
                        : "bg-slate-950/60 border-slate-700 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {m}M
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-200 mb-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasExchange}
                  onChange={(e) => setHasExchange(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                Include old smartphone exchange
              </label>
              {hasExchange && (
                <input
                  type="text"
                  value={oldDeviceModel}
                  onChange={(e) => setOldDeviceModel(e.target.value)}
                  maxLength={80}
                  placeholder="Optional: e.g. iPhone 13 128GB"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              )}
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3.5 px-5 shadow-lg shadow-emerald-950/30 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Get Exact EMI &amp; Store Quote on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
