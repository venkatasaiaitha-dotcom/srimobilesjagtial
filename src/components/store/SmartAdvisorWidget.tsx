"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Cpu,
  MessageCircle,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { STORE_CONFIG, buildWhatsAppUrl } from "@/config/store";
import type { Product } from "@/types/store";
import type {
  AdvisorLanguage,
  AdvisorResponsePayload,
  PublicAdvisorBanner,
  PublicAdvisorProduct,
} from "@/lib/advisor";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: AdvisorLanguage;
  recommendations?: PublicAdvisorProduct[];
  offers?: PublicAdvisorBanner[];
  showEmiGuide?: boolean;
}

const LANG_STORAGE_KEY = "srimobiles_advisor_lang_v1";

const UI_COPY: Record<
  AdvisorLanguage,
  {
    launcher: string;
    title: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    viewSpecs: string;
    addToBag: string;
    whatsappCta: string;
    emiHeading: string;
    emiNote: string;
    emiWhatsapp: string;
    priceBadge: string;
    thinking: string;
    starters: string[];
  }
> = {
  en: {
    launcher: "Ask AI Advisor",
    title: "Sri Mobiles Smart Assistant",
    subtitle: "Showroom Phone & EMI Advisor · Jagtial",
    welcome:
      "Namaste! Ask me to recommend 5G phones, compare flagships, check ₹0 Down Payment EMI options, or find laptops & certified used iPhones at Sri Mobiles Jagtial.",
    placeholder: "Ask about 5G phones, cameras, EMI, or brands...",
    viewSpecs: "View Specs",
    addToBag: "Add to Bag",
    whatsappCta: "Ask Best Price on WhatsApp",
    emiHeading: "In-Store Finance & ₹0 Down Payment EMI",
    emiNote:
      "Subject to quick KYC & eligibility check at Yawar Road, Jagtial. Supported partners:",
    emiWhatsapp: "Check EMI Eligibility on WhatsApp",
    priceBadge: "WhatsApp for Today's Best Store Price",
    thinking: "Checking live showroom stock...",
    starters: [
      "Best 5G camera phone",
      "Compare iPhone 17 vs Galaxy S25 Ultra",
      "How does ₹0 Down Payment EMI work?",
      "Show certified used phones & laptops",
    ],
  },
  te: {
    launcher: "AI సహాయకుడు",
    title: "శ్రీ మొబైల్స్ స్మార్ట్ అసిస్టెంట్",
    subtitle: "షోరూమ్ ఫోన్ & EMI గైడ్ · జగిత్యాల",
    welcome:
      "నమస్కారం! మంచి 5G కెమెరా ఫోన్లు, ఫ్లాగ్‌షిప్ పోలిక, ₹0 డౌన్ పేమెంట్ EMI లేదా ల్యాప్‌టాప్‌ల గురించి తెలుగులో లేదా ఇంగ్లీష్‌లో అడగండి.",
    placeholder: "ఫోన్ మోడల్, కెమెరా, 5G లేదా EMI గురించి అడగండి...",
    viewSpecs: "ఫీచర్లు చూడండి",
    addToBag: "బ్యాగ్‌కు జోడించండి",
    whatsappCta: "WhatsAppలో బెస్ట్ ధర అడగండి",
    emiHeading: "షోరూమ్ EMI & ₹0 డౌన్ పేమెంట్ వివరాలు",
    emiNote:
      "యవర్ రోడ్, జగిత్యాల షోరూమ్‌లో KYC మరియు అర్హత పరిశీలనకు లోబడి ఉంటుంది. పార్ట్‌నర్లు:",
    emiWhatsapp: "WhatsAppలో EMI అర్హత తనిఖీ చేయండి",
    priceBadge: "ఈ రోజు బెస్ట్ ధర కోసం WhatsApp చేయండి",
    thinking: "షోరూమ్ స్టాక్ పరిశీలిస్తోంది...",
    starters: [
      "మంచి కెమెరా ఉన్న 5G ఫోన్ చెప్పండి",
      "iPhone 17 vs Galaxy S25 Ultra పోల్చండి",
      "₹0 డౌన్ పేమెంట్ EMI ఎలా పొందాలి?",
      "సెకండ్ హ్యాండ్ ఫోన్లు & ల్యాప్‌టాప్‌లు చూపించు",
    ],
  },
  hi: {
    launcher: "AI सलाहकार",
    title: "श्री मोबाइल्स स्मार्ट असिस्टेंट",
    subtitle: "शोरूम फोन और EMI गाइड · जगतियाल",
    welcome:
      "नमस्ते! मुझसे 5G कैमरा फोन, फ्लैगशिप तुलना, ₹0 डाउन पेमेंट EMI, या लैपटॉप और सर्टिफाइड प्री-ओन्ड iPhone के बारे में पूछें।",
    placeholder: "फोन, कैमरा, 5G या EMI के बारे में पूछें...",
    viewSpecs: "स्पेक्स देखें",
    addToBag: "बैग में जोड़ें",
    whatsappCta: "WhatsApp पर बेस्ट कीमत पूछें",
    emiHeading: "शोरूम फाइनेंस और ₹0 डाउन पेमेंट EMI",
    emiNote:
      "यावर रोड, जगतियाल शोरूम में KYC और पात्रता जांच के अधीन। पार्टनर्स:",
    emiWhatsapp: "WhatsApp पर EMI पात्रता जांचें",
    priceBadge: "आज की बेस्ट कीमत के लिए WhatsApp करें",
    thinking: "शोरूम स्टॉक जांच रहा है...",
    starters: [
      "अच्छा कैमरा वाला 5G फोन बताइए",
      "iPhone 17 और Galaxy S25 Ultra की तुलना करें",
      "₹0 डाउन पेमेंट EMI कैसे मिलेगी?",
      "सेकंड हैंड फोन और लैपटॉप दिखाएं",
    ],
  },
};

const LANGUAGE_LABELS: { code: AdvisorLanguage; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

function buildLocalizedWhatsAppNote(
  rec: PublicAdvisorProduct,
  language: AdvisorLanguage
): string {
  const variant = rec.variants[0];
  const color = rec.colors[0];
  const langLabel =
    language === "te" ? "Telugu" : language === "hi" ? "Hindi" : "English";

  return `Hello ${STORE_CONFIG.fullName}! I checked your Smart Assistant (${langLabel} guide) and would like today's best store price & EMI eligibility for:\n• Model: ${rec.brand} ${rec.model}\n• Variant: ${variant ? `${variant.ram} / ${variant.storage}` : "Standard"}\n• Colour: ${color?.name ?? "Showroom Choice"}\nPlease share ₹0 Down Payment EMI & exchange options at Yawar Road, Jagtial.`;
}

export function SmartAdvisorWidget({ products }: { products: Product[] }) {
  const prefersReducedMotion = useReducedMotion();
  const { addToCart } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<AdvisorLanguage>("en");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === "en" || saved === "te" || saved === "hi") {
          setLanguage(saved);
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, loading, isOpen, prefersReducedMotion]);

  function handleLanguageSwitch(nextLang: AdvisorLanguage) {
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }

  function handleAddRecommendedToBag(rec: PublicAdvisorProduct) {
    const matched = products.find((p) => p.slug === rec.slug || p.id === rec.id);
    const firstVariant = matched?.variants[0];
    const firstRecVariant = rec.variants[0];
    const firstColor = matched?.colors[0] ?? rec.colors[0];

    addToCart({
      productId: matched?.id ?? rec.id,
      slug: rec.slug,
      brand: rec.brand,
      model: rec.model,
      image: matched?.images[0] ?? rec.image,
      colorName: firstColor?.name ?? "Standard",
      colorHex: firstColor?.hex ?? "#1D4ED8",
      variantId: firstVariant?.id ?? firstRecVariant?.id ?? `${rec.slug}-v1`,
      ram: firstVariant?.ram ?? firstRecVariant?.ram ?? "8 GB",
      storage: firstVariant?.storage ?? firstRecVariant?.storage ?? "128 GB",
      unitPrice: firstVariant?.discountedPrice ?? matched?.discountedPrice ?? 0,
      originalUnitPrice:
        firstVariant?.originalPrice ?? matched?.originalPrice ?? 0,
      quantity: 1,
    });
  }

  async function sendQuery(queryText: string) {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    msgCounterRef.current += 1;
    const userMessage: ChatMessage = {
      id: `user-${msgCounterRef.current}`,
      role: "user",
      content: trimmed,
      language,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: messages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await res.json()) as Partial<AdvisorResponsePayload> & {
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error ??
            "Could not reach advisor right now. Please tap WhatsApp Enquiry below."
        );
        return;
      }

      const replyLang =
        data.language === "en" || data.language === "te" || data.language === "hi"
          ? data.language
          : language;

      if (replyLang !== language) {
        handleLanguageSwitch(replyLang);
      }

      msgCounterRef.current += 1;
      const assistantId = `assistant-${msgCounterRef.current}`;

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: data.reply!,
          language: replyLang,
          recommendations: Array.isArray(data.recommendations)
            ? data.recommendations
            : [],
          offers: Array.isArray(data.offers) ? data.offers : [],
          showEmiGuide: Boolean(data.showEmiGuide),
        },
      ]);
    } catch {
      setErrorMsg(
        "Network timeout. Please try again or tap WhatsApp Enquiry directly."
      );
    } finally {
      setLoading(false);
    }
  }

  const copy = UI_COPY[language];

  return (
    <>
      {/* Stacked cleanly above FloatingWhatsApp (bottom-5 right-5) */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Sri Mobiles Smart Assistant" : "Open Sri Mobiles Smart Assistant"}
        aria-expanded={isOpen}
        initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 22 }}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
        className="fixed bottom-20 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-blue-700 text-white px-4 py-3 shadow-xl shadow-slate-950/30 border border-blue-400/40 transition-colors cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span className="hidden sm:inline text-xs font-bold tracking-tight">
          {copy.launcher}
        </span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label={copy.title}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.97 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{ duration: 0.22 }}
            className="fixed bottom-20 right-4 sm:right-5 z-[45] w-[calc(100vw-2rem)] sm:w-[410px] max-h-[76vh] flex flex-col rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-2xl shadow-slate-950/25 overflow-hidden"
          >
            {/* Header + Multi-Language Selector */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white p-4 space-y-3 shrink-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-blue-600/90 border border-blue-400/40 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold leading-tight">
                      {copy.title}
                    </h2>
                    <p className="text-[11px] text-blue-200/90 mt-0.5">
                      {copy.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat assistant"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="flex items-center gap-1.5 bg-white/10 rounded-xl p-1"
                role="group"
                aria-label="Select chat language"
              >
                {LANGUAGE_LABELS.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleLanguageSwitch(item.code)}
                    className={`flex-1 rounded-lg py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                      language === item.code
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F9FAFB]">
              {/* Welcome Card + Starter Chips */}
              <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 shadow-xs space-y-3">
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {copy.welcome}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {copy.starters.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={loading}
                      onClick={() => sendQuery(prompt)}
                      className="text-left rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200/70 px-2.5 py-1.5 text-[11px] font-semibold text-blue-800 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {messages.map((msg) => {
                const msgCopy = UI_COPY[msg.language] ?? copy;
                if (msg.role === "user") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-700 text-white px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-xs">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="space-y-2.5">
                    <div className="max-w-[95%] rounded-2xl rounded-bl-sm bg-white border border-slate-200/80 px-3.5 py-2.5 text-xs sm:text-[13px] text-slate-800 leading-relaxed shadow-xs">
                      {msg.content}
                    </div>

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="space-y-2">
                        {msg.recommendations.map((rec) => (
                          <div
                            key={`${msg.id}-${rec.id}`}
                            className="rounded-2xl bg-white border border-slate-200/90 p-3 shadow-xs space-y-2.5"
                          >
                            <div className="flex items-center gap-3">
                              <div className="relative w-14 h-16 rounded-xl bg-[#F9FAFB] border border-slate-100 shrink-0 overflow-hidden">
                                <Image
                                  src={rec.image}
                                  alt={`${rec.brand} ${rec.model}`}
                                  fill
                                  sizes="56px"
                                  className="object-contain p-1"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                                    {rec.brand}
                                  </span>
                                  {rec.is5G && (
                                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">
                                      5G
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-extrabold text-slate-900 truncate">
                                  {rec.model}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                  <Cpu className="w-3 h-3 inline mr-1 text-slate-400" />
                                  {rec.specs.processor}
                                </p>
                                <p className="text-[10px] font-semibold text-emerald-700 mt-1">
                                  {msgCopy.priceBadge}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-600 bg-[#F9FAFB] rounded-xl p-2">
                              <div className="truncate" title={rec.specs.display}>
                                {rec.screenSizeInches > 0
                                  ? `${rec.screenSizeInches}" Display`
                                  : rec.specs.display}
                              </div>
                              <div className="truncate" title={rec.specs.rearCamera}>
                                {rec.mainCameraMp > 0
                                  ? `${rec.mainCameraMp}MP Cam`
                                  : rec.specs.rearCamera}
                              </div>
                              <div className="truncate" title={rec.specs.battery}>
                                {rec.batteryMah > 0
                                  ? `${rec.batteryMah} mAh`
                                  : rec.specs.battery}
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              <Link
                                href={`/products/${rec.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="flex-1 text-center rounded-xl border border-slate-200 hover:border-blue-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition-colors"
                              >
                                {msgCopy.viewSpecs}
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleAddRecommendedToBag(rec)}
                                className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                {msgCopy.addToBag}
                              </button>
                              <a
                                href={buildWhatsAppUrl(
                                  buildLocalizedWhatsAppNote(rec, msg.language)
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-[11px] font-bold transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                {msgCopy.whatsappCta}
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.showEmiGuide && (
                      <div className="rounded-2xl bg-slate-900 text-white p-3.5 space-y-2 shadow-sm">
                        <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-bold">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span>{msgCopy.emiHeading}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {msgCopy.emiNote}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {STORE_CONFIG.emiPartners.map((partner) => (
                            <span
                              key={partner}
                              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-100"
                            >
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                              {partner}
                            </span>
                          ))}
                        </div>
                        <a
                          href={buildWhatsAppUrl(
                            `Hello ${STORE_CONFIG.fullName}! Please help me check ₹0 Down Payment EMI eligibility and exchange value at your Yawar Road, Jagtial showroom.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white py-2 px-3 text-[11px] font-bold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {msgCopy.emiWhatsapp}
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-500 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  <span>{copy.thinking}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(input);
              }}
              className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                className="flex-1 rounded-xl border border-slate-200 bg-[#F9FAFB] px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
