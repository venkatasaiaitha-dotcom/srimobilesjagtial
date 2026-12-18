"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  MessageCircle,
  Smartphone,
  Store,
} from "lucide-react";
import { getCartItemKey, useStore } from "@/context/StoreContext";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";

interface ConfirmationState {
  referenceCode: string;
  customerName: string;
  mobileNumber: string;
  itemsSummary: string;
  mode: string;
}

export default function CheckoutPage() {
  const { cart, promoCode, clearCart } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [localArea, setLocalArea] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [paymentPreference, setPaymentPreference] = useState<
    "pay_at_store" | "cod_local_enquiry"
  >("pay_at_store");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const summary = cart
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.brand} ${i.model} (${i.ram}/${i.storage}, ${i.colorName}) x${i.quantity}`
      )
      .join("\n");

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobileNumber,
          email,
          localArea,
          notes,
          paymentPreference,
          promoCode,
          website,
          items: cart,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        referenceCode?: string;
        mode?: string;
        error?: string;
      };

      if (!res.ok || !data.success || !data.referenceCode) {
        setError(data.error ?? "Unable to submit store reservation.");
      } else {
        setConfirmation({
          referenceCode: data.referenceCode,
          customerName,
          mobileNumber,
          itemsSummary: summary,
          mode: data.mode ?? "supabase",
        });
        clearCart();
      }
    } catch {
      setError("Network issue while reserving. Please try WhatsApp enquiry directly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    const waConfirmMsg = `Hello ${STORE_CONFIG.fullName}!\nI just submitted Store Reservation *${confirmation.referenceCode}*:\nName: ${confirmation.customerName}\nMobile: ${confirmation.mobileNumber}\n\nItems:\n${confirmation.itemsSummary}\n\nPlease share today's best store price & confirm counter availability.`;

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="rounded-[32px] bg-white border border-slate-200 p-8 sm:p-10 shadow-xl text-center space-y-6"
        >
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700 mb-2">
              Enquiry Reference: {confirmation.referenceCode}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Store Pickup Enquiry Received!
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
              Thank you, <strong>{confirmation.customerName}</strong>. Tap WhatsApp below to receive today&apos;s best showroom price, EMI options, and counter confirmation from{" "}
              <strong>{STORE_CONFIG.fullName}</strong>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F9FAFB] border border-slate-200/80 p-5 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Showroom Location</span>
              <span className="font-bold text-slate-900">{STORE_CONFIG.location.addressLine1}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Contact Number</span>
              <span className="font-bold text-slate-900">{confirmation.mobileNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pricing &amp; Billing</span>
              <span className="font-bold text-emerald-700">Confirmed via WhatsApp / In-Store</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={buildWhatsAppUrl(waConfirmMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3.5 shadow-lg shadow-emerald-700/20"
            >
              <MessageCircle className="w-4 h-4" />
              Get Best Price on WhatsApp
            </a>
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm px-6 py-3.5"
            >
              Back to Catalogue
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
          Store Pickup &amp; WhatsApp Price Enquiry
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
          Reserve &amp; Enquire at Sri Mobiles Jagtial
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Submit your shortlisted devices to lock showroom availability and receive today&apos;s best offer directly on WhatsApp.
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-base font-bold text-slate-900">Your enquiry bag is empty.</p>
          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold"
          >
            Browse Mobiles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          {/* Customer Details & Payment Preference */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                1. Your Contact Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sai Kiran"
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Area / Town (e.g. Jagtial, Korutla)
                  </label>
                  <input
                    type="text"
                    value={localArea}
                    onChange={(e) => setLocalArea(e.target.value)}
                    placeholder="Your locality"
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pickup Time, EMI, or Exchange Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Visiting showroom around 5 PM today, or asking about phone exchange / Bajaj EMI"
                  className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Payment Preference */}
            <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  2. Payment &amp; Pickup Option
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Complete payment or paperless EMI at our Yawar Road showroom after inspecting your sealed device.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all ${
                    paymentPreference === "pay_at_store"
                      ? "border-blue-700 bg-blue-50/70 ring-2 ring-blue-700/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentPreference"
                    checked={paymentPreference === "pay_at_store"}
                    onChange={() => setPaymentPreference("pay_at_store")}
                    className="mt-1 accent-blue-700"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Store className="w-4 h-4 text-blue-700" /> Pay / EMI at Store Counter
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Pay via Cash, UPI, Card, or ₹0 Down Payment EMI at Sri Mobiles Jagtial.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all ${
                    paymentPreference === "cod_local_enquiry"
                      ? "border-blue-700 bg-blue-50/70 ring-2 ring-blue-700/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentPreference"
                    checked={paymentPreference === "cod_local_enquiry"}
                    onChange={() => setPaymentPreference("cod_local_enquiry")}
                    className="mt-1 accent-blue-700"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 text-emerald-600" /> WhatsApp Price &amp; Hold
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Request today&apos;s lowest price &amp; confirm availability via WhatsApp callback.
                    </p>
                  </div>
                </label>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Accepted In-Store at Billing Counter
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 opacity-75">
                  {[
                    { label: "UPI (GPay / PhonePe)", icon: Smartphone },
                    { label: "Credit / Debit Cards", icon: CreditCard },
                    { label: "Bajaj / IDFC / TVS EMI", icon: Landmark },
                  ].map((placeholder) => {
                    const Icon = placeholder.icon;
                    return (
                      <div
                        key={placeholder.label}
                        className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 flex items-center gap-2 text-xs text-slate-500"
                      >
                        <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-700">
                            {placeholder.label}
                          </p>
                          <p className="text-[10px] text-slate-400">Available at Store</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Enquiry Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Shortlisted Devices
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={getCartItemKey(item)}
                    className="flex items-center gap-3 rounded-2xl bg-[#F9FAFB] border border-slate-200/60 p-3"
                  >
                    <div className="relative w-14 h-14 rounded-xl bg-white border border-slate-100 shrink-0">
                      <Image
                        src={item.image}
                        alt={item.model}
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.brand} {item.model}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.ram} / {item.storage} · {item.colorName} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-full shrink-0">
                      WhatsApp Price
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>
                  Showroom: <strong>{STORE_CONFIG.fullName}</strong>,{" "}
                  {STORE_CONFIG.location.addressLine1}, {STORE_CONFIG.location.city}.
                </span>
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-bold text-sm py-3.5 shadow-lg shadow-blue-700/20 transition-colors cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                {submitting ? "Submitting Enquiry..." : "Confirm Store Enquiry"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
