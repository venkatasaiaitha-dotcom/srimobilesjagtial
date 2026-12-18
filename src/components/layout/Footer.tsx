"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Smartphone,
} from "lucide-react";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";

export function Footer() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleOwnerFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject: "Footer Owner Enquiry",
          message,
          website,
          source: "footer_form",
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setError(data.error ?? "Could not send message. Please try WhatsApp.");
      } else {
        setSuccessMsg(
          data.message ?? "Thank you! Your message has been sent to the store owner."
        );
        setName("");
        setPhone("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setError("Network issue while sending enquiry. Please tap WhatsApp below.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer
      id="owner-contact"
      className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Column: About & Store Contact Info */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white tracking-tight">
                  {STORE_CONFIG.fullName}
                </h3>
                <p className="text-xs text-amber-400 font-semibold">
                  Est. {STORE_CONFIG.establishedYear} · Authorized Multi-Brand Retail
                </p>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-400">
              {STORE_CONFIG.shortDescription}
            </p>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <span>
                  {STORE_CONFIG.location.addressLine1},{" "}
                  {STORE_CONFIG.location.addressLine2}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <a
                  href={STORE_CONFIG.contact.phoneHref}
                  className="hover:text-white transition-colors"
                >
                  {STORE_CONFIG.contact.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <a
                  href={`mailto:${STORE_CONFIG.contact.email}`}
                  className="hover:text-white transition-colors"
                >
                  {STORE_CONFIG.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{STORE_CONFIG.location.hours}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={STORE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-xs font-semibold hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                {STORE_CONFIG.social.instagramHandle}
              </a>
              <a
                href={STORE_CONFIG.contact.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl bg-emerald-950/80 border border-emerald-700/60 hover:bg-emerald-900 text-xs font-semibold text-emerald-300 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Channel
              </a>
            </div>
          </div>

          {/* Middle Columns: Navigation & Policies */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="text-white font-bold mb-4 text-xs uppercase tracking-wider">
                Explore Store
              </h4>
              <ul className="space-y-2.5 text-slate-400">
                <li>
                  <Link href="/shop" className="hover:text-white transition-colors">
                    All Smartphones
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=Premium%20Smartphones"
                    className="hover:text-white transition-colors"
                  >
                    Flagship Phones
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=5G%20Smartphones"
                    className="hover:text-white transition-colors"
                  >
                    5G Smartphones
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=Smartwatches"
                    className="hover:text-white transition-colors"
                  >
                    Smartwatches
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=Accessories"
                    className="hover:text-white transition-colors"
                  >
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Store Location & FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4 text-xs uppercase tracking-wider">
                Customer Policies
              </h4>
              <ul className="space-y-2.5 text-slate-400">
                <li>
                  <Link
                    href="/policies/shipping"
                    className="hover:text-white transition-colors"
                  >
                    Store Pickup Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/returns"
                    className="hover:text-white transition-colors"
                  >
                    Return & Warranty
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/privacy"
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/policies/terms"
                    className="hover:text-white transition-colors"
                  >
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white transition-colors">
                    Reservation Bag
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Direct Contact Owner Form */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                    Direct Owner Desk
                  </span>
                  <h4 className="text-lg font-bold text-white">
                    Message the Store Owner
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ask for today&apos;s best store price, exchange value, or stock availability in Jagtial.
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${STORE_CONFIG.contact.ownerName}, I have a quick enquiry for ${STORE_CONFIG.fullName}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>

              {successMsg ? (
                <div className="rounded-2xl bg-emerald-950/60 border border-emerald-700/60 p-4 text-sm text-emerald-200 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Message Sent to Owner</p>
                    <p className="text-xs text-emerald-200/90 mt-1">{successMsg}</p>
                    <button
                      type="button"
                      onClick={() => setSuccessMsg(null)}
                      className="mt-3 text-xs font-semibold text-amber-400 hover:underline cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOwnerFormSubmit} className="space-y-3">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Full Name *"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Mobile / WhatsApp No *"
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address (optional)"
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Which phone model, variant, or exchange enquiry can we help you with?"
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-none"
                  />
                  {error && (
                    <p className="text-xs text-rose-400 font-medium">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold text-sm py-2.5 px-4 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? "Sending to Owner..." : "Send Message to Store Owner"}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © 2026 {STORE_CONFIG.fullName}. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Prices & sample promotional offers are for store reference and verified at showroom pickup.
          </p>
        </div>
      </div>
    </footer>
  );
}
