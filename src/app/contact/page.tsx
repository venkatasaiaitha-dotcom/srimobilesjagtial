"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";

const FAQS = [
  {
    q: "How do I reserve or buy a phone from Sri Mobiles Jagtial?",
    a: "Browse any smartphone, choose your preferred RAM/storage variant and colour, and either tap 'Enquire on WhatsApp' or submit a Store Reservation at Checkout. You pay directly at our Jagtial showroom after inspecting your sealed device.",
  },
  {
    q: "Do you offer home delivery?",
    a: "We focus on verified in-store pickup and direct WhatsApp enquiries so you can inspect your smartphone in person, verify official warranty, and get hands-on data transfer help at our showroom.",
  },
  {
    q: "Are all smartphones genuine and covered by brand warranty?",
    a: "Yes. Every smartphone, smartwatch, and accessory sold at Sri Mobiles Jagtial carries official India brand warranty with GST billing.",
  },
  {
    q: "Can I trade in or exchange my old smartphone?",
    a: "Yes! Bring your old smartphone to our Jagtial counter or send its model and condition details via WhatsApp / the Owner Contact Form for an instant exchange estimate.",
  },
  {
    q: "What payment modes are accepted at the showroom?",
    a: "We accept Cash, UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, and in-store EMI financing options subject to eligibility checks.",
  },
];

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Store Availability Enquiry");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject,
          message,
          website,
          source: "contact_page",
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.success) {
        setError(data.error ?? "Unable to send inquiry.");
      } else {
        setSuccess(data.message ?? "Enquiry sent to Sri Mobiles!");
        setName("");
        setPhone("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please reach us directly on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Store Location & Support Info */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Customer Support & Showroom
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Visit {STORE_CONFIG.fullName}
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Have a question about today&apos;s stock, colour availability, or phone exchange? Message us directly or drop by our Jagtial showroom.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Showroom Address</p>
                <p className="text-slate-600 mt-0.5">
                  {STORE_CONFIG.location.addressLine1}, {STORE_CONFIG.location.addressLine2}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {STORE_CONFIG.location.landmark}
                </p>
                <a
                  href={STORE_CONFIG.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-1.5 text-xs font-bold text-blue-700 hover:underline"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Phone</p>
                <a
                  href={STORE_CONFIG.contact.phoneHref}
                  className="text-slate-600 hover:text-blue-700"
                >
                  {STORE_CONFIG.contact.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Email</p>
                <a
                  href={`mailto:${STORE_CONFIG.contact.email}`}
                  className="text-slate-600 hover:text-blue-700"
                >
                  {STORE_CONFIG.contact.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Store Hours</p>
                <p className="text-slate-600">{STORE_CONFIG.location.hours}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${STORE_CONFIG.fullName}! I need assistance from your support desk.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 px-4 shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              <a
                href={STORE_CONFIG.contact.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 px-4 shadow-md transition-colors"
              >
                Join WhatsApp Channel
              </a>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-xl font-extrabold text-slate-900 mb-1">
              Send a Store Enquiry
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Also available directly in the page footer anytime.
            </p>

            {success ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">Enquiry Received</p>
                  <p className="text-xs text-emerald-800 mt-1">{success}</p>
                  <button
                    type="button"
                    onClick={() => setSuccess(null)}
                    className="mt-3 text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit phone"
                      className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm font-semibold focus:border-blue-600 focus:bg-white focus:outline-none"
                    >
                      <option>Store Availability Enquiry</option>
                      <option>Exchange Valuation Request</option>
                      <option>In-Store EMI / Offer Check</option>
                      <option>Accessories & Service Help</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us the smartphone model, variant, or question..."
                    className="w-full rounded-xl border border-slate-200 bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-blue-600 focus:bg-white focus:outline-none resize-none"
                  />
                </div>

                {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-bold text-sm px-6 py-3.5 shadow-md shadow-blue-700/20 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? "Sending..." : "Submit Enquiry"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>

      {/* FAQs Section */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Quick Answers Before You Visit
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
