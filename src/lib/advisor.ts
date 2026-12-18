import { GoogleGenAI } from "@google/genai";
import { STORE_CONFIG } from "@/config/store";
import type { OfferBanner, Product } from "@/types/store";

export type AdvisorLanguage = "en" | "te" | "hi";

export interface PublicAdvisorVariant {
  id: string;
  ram: string;
  storage: string;
  stockCount: number;
}

export interface PublicAdvisorProduct {
  id: string;
  slug: string;
  brand: string;
  model: string;
  category: string;
  tagline: string;
  rating: number;
  is5G: boolean;
  isBestseller: boolean;
  isNewLaunch: boolean;
  isFeatured: boolean;
  stockCount: number;
  screenSizeInches: number;
  batteryMah: number;
  mainCameraMp: number;
  image: string;
  colors: { name: string; hex: string }[];
  variants: PublicAdvisorVariant[];
  specs: {
    display: string;
    processor: string;
    rearCamera: string;
    frontCamera: string;
    battery: string;
    os: string;
    network: string;
    warranty: string;
  };
}

export interface PublicAdvisorBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface AdvisorChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AdvisorResponsePayload {
  reply: string;
  language: AdvisorLanguage;
  provider: "ai" | "smart-catalog";
  recommendations: PublicAdvisorProduct[];
  offers: PublicAdvisorBanner[];
  showEmiGuide: boolean;
}

export function sanitizeProductForAdvisor(product: Product): PublicAdvisorProduct {
  return {
    id: product.id,
    slug: product.slug,
    brand: product.brand,
    model: product.model,
    category: product.category,
    tagline: stripCurrencyPrices(product.tagline),
    rating: product.rating,
    is5G: product.is5G,
    isBestseller: product.isBestseller,
    isNewLaunch: product.isNewLaunch,
    isFeatured: product.isFeatured,
    stockCount: product.stockCount,
    screenSizeInches: product.screenSizeInches,
    batteryMah: product.batteryMah,
    mainCameraMp: product.mainCameraMp,
    image: product.images[0] || "/images/devices/iphone-17.jpg",
    colors: product.colors.slice(0, 5),
    variants: product.variants.map((v) => ({
      id: v.id,
      ram: v.ram,
      storage: v.storage,
      stockCount: v.stockCount,
    })),
    specs: {
      display: product.specs.display,
      processor: product.specs.processor,
      rearCamera: product.specs.rearCamera,
      frontCamera: product.specs.frontCamera,
      battery: product.specs.battery,
      os: product.specs.os,
      network: product.specs.network,
      warranty: product.specs.warranty,
    },
  };
}

export function sanitizeBannerForAdvisor(banner: OfferBanner): PublicAdvisorBanner {
  return {
    id: banner.id,
    badge: stripCurrencyPrices(banner.badge),
    title: stripCurrencyPrices(banner.title),
    subtitle: stripCurrencyPrices(banner.subtitle),
    ctaLabel: banner.ctaLabel,
    ctaHref: banner.ctaHref,
  };
}

/**
 * Removes exact cash prices (e.g. ₹84,999 / Rs. 29,999) while preserving "₹0 Down Payment".
 */
export function stripCurrencyPrices(text: string): string {
  if (!text) return "";
  return text
    .replace(/(?:₹|rs\.?|inr)\s*(?!0\b)[\d,]+(?:\.\d+)?/gi, "Best Store Price on WhatsApp")
    .trim();
}

const TELUGU_SCRIPT_RE = /[\u0C00-\u0C7F]/;
const HINDI_SCRIPT_RE = /[\u0900-\u097F]/;

const TELGLISH_HINTS = [
  "cheppandi",
  "kavali",
  "kavala",
  "manchi",
  "dhara",
  "entha",
  "ekkada",
  "chupinchu",
  "undi",
  "unna",
  "phonlu",
  "kisti",
  "naku",
  "meeku",
  "ela",
];

const HINGLISH_HINTS = [
  "chahiye",
  "batao",
  "bataiye",
  "dikhao",
  "dikhaiye",
  "kaise",
  "milega",
  "accha",
  "achha",
  "sabse",
  "kitna",
  "kahan",
  "dukan",
  "sasta",
  "kaun",
  "wala",
  "muje",
  "mujhe",
];

export function detectAdvisorLanguage(
  message: string,
  preferred: AdvisorLanguage
): AdvisorLanguage {
  if (TELUGU_SCRIPT_RE.test(message)) return "te";
  if (HINDI_SCRIPT_RE.test(message)) return "hi";

  const lower = message.toLowerCase();
  if (TELGLISH_HINTS.some((w) => new RegExp(`\\b${w}\\b`, "i").test(lower))) {
    return "te";
  }
  if (HINGLISH_HINTS.some((w) => new RegExp(`\\b${w}\\b`, "i").test(lower))) {
    return "hi";
  }

  return preferred;
}

interface IntentFlags {
  asksPrice: boolean;
  asksEmi: boolean;
  asksExchange: boolean;
  asksCamera: boolean;
  asksBattery: boolean;
  asksGaming: boolean;
  asks5G: boolean;
  asksFlagship: boolean;
  asksBudget: boolean;
  asksPreOwned: boolean;
  asksLaptop: boolean;
  asksTv: boolean;
  asksWatch: boolean;
  asksOffers: boolean;
  asksStoreInfo: boolean;
  matchedBrands: string[];
}

const KNOWN_BRANDS = [
  "apple",
  "iphone",
  "samsung",
  "galaxy",
  "oneplus",
  "xiaomi",
  "redmi",
  "realme",
  "vivo",
  "oppo",
  "motorola",
  "moto",
  "nothing",
  "hp",
  "macbook",
  "nikashi",
];

export function analyzeAdvisorIntent(message: string): IntentFlags {
  const lower = message.toLowerCase();

  const matchedBrands: string[] = [];
  for (const token of KNOWN_BRANDS) {
    if (lower.includes(token)) {
      if (token === "iphone" || token === "macbook") {
        matchedBrands.push("apple");
      } else if (token === "galaxy") {
        matchedBrands.push("samsung");
      } else if (token === "moto") {
        matchedBrands.push("motorola");
      } else {
        matchedBrands.push(token);
      }
    }
  }

  return {
    asksPrice:
      /(price|cost|rate|how much|mrp|discount|amount|dhara|entha|రేటు|ధర|దాం|dam|daam|kitna|kitne|कीमत|दाम|रेट)/i.test(
        lower
      ),
    asksEmi:
      /(emi|finance|loan|down\s*payment|zero down|0 down|bajaj|idfc|tvs|hdb|pine|installment|kisti|కిస్తీ|ఈఎంఐ|लोन|किस्त|ईएमआई)/i.test(
        lower
      ),
    asksExchange:
      /(exchange|trade|old phone|purana|patha|ఎక్స్|మార్పిడి|एक्सचेंज|पुराना)/i.test(
        lower
      ),
    asksCamera:
      /(camera|photo|selfie|zoom|portrait|zeiss|leica|periscope|mp|కెమెరా|ఫోటో|कैमरा|फोटो)/i.test(
        lower
      ),
    asksBattery:
      /(battery|mah|backup|charge|charging|fast charge|supervooc|బ్యాటరీ|ఛార్జింగ్|बैटरी|चार्जिंग)/i.test(
        lower
      ),
    asksGaming:
      /(gaming|game|processor|snapdragon|dimensity|chip|fast|speed|performance|గేమింగ్|गेमिंग)/i.test(
        lower
      ),
    asks5G: /(5g|network|ఫైవ్\s*జీ|5जी)/i.test(lower),
    asksFlagship:
      /(flagship|premium|pro|ultra|best|top|iphone|s25|ప్రీమియం|బెస్ట్|फ्लैगशिप|प्रीमियम|बेस्ट)/i.test(
        lower
      ),
    asksBudget:
      /(budget|affordable|cheap|entry|value|everyday|under|sasta|kam|బడ్జెట్|తక్కువ|सस्ता|बजट|कम)/i.test(
        lower
      ),
    asksPreOwned:
      /(used|pre-owned|preowned|second\s*hand|refurb|సెకండ్|పాత|सेकंड\s*हैंड|यूज्ड)/i.test(
        lower
      ),
    asksLaptop: /(laptop|macbook|computer|i3|i7|ryzen|ల్యాప్|लैपटॉप)/i.test(lower),
    asksTv: /(tv|smart\s*tv|soundbar|speaker|audio|టీవీ|टीवी|साउंडबार)/i.test(lower),
    asksWatch: /(watch|smartwatch|wearable|వాచ్|घड़ी|स्मार्टवॉच)/i.test(lower),
    asksOffers: /(offer|deal|festive|gift|channel|ఆఫర్|ऑफर|डील)/i.test(lower),
    asksStoreInfo:
      /(address|location|where|jagtial|yawar|timing|open|hours|contact|number|phone number|map|ఎక్కడ|జగిత్యాల|టైమింగ్|अता|पता|कहाँ|कहां|टाइम|नंबर)/i.test(
        lower
      ),
    matchedBrands: Array.from(new Set(matchedBrands)),
  };
}

export function selectGroundedRecommendations(
  message: string,
  catalog: PublicAdvisorProduct[]
): PublicAdvisorProduct[] {
  const intents = analyzeAdvisorIntent(message);
  const lower = message.toLowerCase();

  const scored = catalog.map((item) => {
    let score = 0;
    const itemBrand = item.brand.toLowerCase();
    const itemModel = item.model.toLowerCase();
    const itemCat = item.category.toLowerCase();
    const specsBlob = `${item.tagline} ${item.specs.display} ${item.specs.processor} ${item.specs.rearCamera} ${item.specs.battery}`.toLowerCase();

    // Direct model token hits
    for (const token of lower.split(/\s+/)) {
      if (token.length >= 2 && (itemModel.includes(token) || itemBrand.includes(token))) {
        score += 12;
      }
    }

    if (intents.matchedBrands.includes(itemBrand)) {
      score += 20;
    }

    if (intents.asksLaptop && itemCat.includes("laptop")) score += 24;
    if (intents.asksTv && itemCat.includes("tv")) score += 24;
    if (intents.asksWatch && itemCat.includes("watch")) score += 24;
    if (intents.asksPreOwned && itemCat.includes("pre-owned")) score += 24;

    if (intents.asksCamera) {
      if (item.mainCameraMp >= 50) score += 8;
      if (item.mainCameraMp >= 200 || /zeiss|leica|periscope|fusion/i.test(specsBlob)) {
        score += 12;
      }
    }

    if (intents.asksBattery) {
      if (item.batteryMah >= 5500) score += 14;
      else if (item.batteryMah >= 5000) score += 8;
    }

    if (intents.asksGaming && /snapdragon 8 elite|dimensity 9400|a19|a18 pro/i.test(specsBlob)) {
      score += 14;
    }

    if (intents.asks5G && item.is5G) score += 5;

    if (intents.asksFlagship && itemCat.includes("premium")) score += 10;
    if (intents.asksBudget && itemCat.includes("budget")) score += 14;

    if (item.isBestseller) score += 2;
    if (item.isNewLaunch) score += 2;
    if (item.stockCount > 0) score += 1;

    return { item, score };
  });

  const positiveMatches = scored
    .filter((s) => s.score > 5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.item);

  if (positiveMatches.length > 0) {
    return positiveMatches;
  }

  // Fallback to top featured / flagship / bestselling smartphones in live catalog
  const defaults = catalog
    .filter((p) => p.isFeatured && p.category.includes("Smartphones"))
    .slice(0, 3);

  return defaults.length > 0 ? defaults : catalog.slice(0, 3);
}

export function buildDeterministicReply(
  message: string,
  language: AdvisorLanguage,
  catalog: PublicAdvisorProduct[],
  banners: PublicAdvisorBanner[]
): AdvisorResponsePayload {
  const intents = analyzeAdvisorIntent(message);
  const recommendations = selectGroundedRecommendations(message, catalog);
  const modelList = recommendations.map((r) => `${r.brand} ${r.model}`).join(", ");
  const partners = STORE_CONFIG.emiPartners.join(", ");

  let reply = "";

  if (language === "te") {
    if (intents.asksStoreInfo) {
      reply = `శ్రీ మొబైల్స్ జగిత్యాల షోరూమ్ చిరునామా: ${STORE_CONFIG.location.addressLine1}, ${STORE_CONFIG.location.addressLine2}. ప్రతిరోజూ ఉదయం 10:00 నుండి రాత్రి 9:30 వరకు అందుబాటులో ఉంటాము. ఫోన్ / WhatsApp: ${STORE_CONFIG.contact.phoneDisplay}.`;
    } else if (intents.asksEmi || intents.asksExchange) {
      reply = `శ్రీ మొబైల్స్ జగిత్యాలలో ${partners} ద్వారా ₹0 డౌన్ పేమెంట్ EMI సదుపాయం (యవర్ రోడ్ షోరూమ్‌లో అర్హత పరిశీలనకు లోబడి) మరియు పాత ఫోన్ ఎక్స్‌చేంజ్ బోనస్ అందుబాటులో ఉన్నాయి. మీ బడ్జెట్ మరియు మోడల్ కోసం క్రింది ఫోన్లను చూడండి లేదా WhatsApp‌లో అడగండి.`;
    } else if (intents.asksPrice) {
      reply = `మేము వెబ్‌సైట్‌లో క్యాష్ ధరలను బహిరంగంగా చూపించము — ఎందుకంటే ప్రతి రోజు ప్రత్యేక స్టోర్ డిస్కౌంట్లు, బ్యాంక్ ఆఫర్లు & ఎక్స్‌చేంజ్ బోనస్ మారుతుంటాయి. ఈ రోజు బెస్ట్ స్టోర్ ధర & EMI కోసం ${modelList} పై ఉన్న WhatsApp బటన్‌ను నొక్కండి!`;
    } else {
      reply = `మీ అవసరానికి సరిపోయే అత్యుత్తమ ఎంపికలు: ${modelList}. ప్రతి డివైస్ 100% ఇండియన్ సీల్ ప్యాక్ వారంటీతో యవర్ రోడ్, జగిత్యాల షోరూమ్‌లో లభిస్తుంది. బెస్ట్ స్టోర్ ధర మరియు ₹0 డౌన్ పేమెంట్ EMI కోసం WhatsApp‌లో మెస్సేజ్ చేయండి.`;
    }
  } else if (language === "hi") {
    if (intents.asksStoreInfo) {
      reply = `श्री मोबाइल्स जगतियाल शोरूम पता: ${STORE_CONFIG.location.addressLine1}, ${STORE_CONFIG.location.addressLine2}। हम रोज़ सुबह 10:00 से रात 9:30 बजे तक खुले हैं। कॉल / WhatsApp: ${STORE_CONFIG.contact.phoneDisplay}।`;
    } else if (intents.asksEmi || intents.asksExchange) {
      reply = `श्री मोबाइल्स जगतियाल में ${partners} के साथ ₹0 डाउन पेमेंट EMI (यावर रोड शोरूम में पात्रता जांच के अधीन) और पुराने फोन पर एक्सचेंज बोनस उपलब्ध है। आज के सटीक प्लान के लिए नीचे दिए गए मॉडल चुनें या WhatsApp पर पूछें।`;
    } else if (intents.asksPrice) {
      reply = `हम वेबसाइट पर नकद कीमतें सार्वजनिक नहीं दिखाते ताकि आपको रोज़ के स्पेशल स्टोर ऑफर और एक्सचेंज बोनस का सबसे अच्छा रेट मिल सके। आज की बेस्ट कीमत और EMI जानने के लिए ${modelList} पर WhatsApp बटन दबाएँ!`;
    } else {
      reply = `आपकी जरूरत के अनुसार हमारे शोरूम के बेहतरीन विकल्प हैं: ${modelList}। सभी डिवाइस ऑफिशियल इंडिया वारंटी और ₹0 डाउन पेमेंट EMI विकल्प के साथ यावर रोड, जगतियाल में उपलब्ध हैं। आज की बेस्ट कीमत के लिए WhatsApp करें।`;
    }
  } else {
    if (intents.asksStoreInfo) {
      reply = `Visit Sri Mobiles Jagtial at ${STORE_CONFIG.location.addressLine1}, ${STORE_CONFIG.location.addressLine2} (${STORE_CONFIG.location.hours}). Call or WhatsApp ${STORE_CONFIG.contact.phoneDisplay} for live stock & today's showroom price.`;
    } else if (intents.asksEmi || intents.asksExchange) {
      reply = `We offer paperless EMI via ${partners} — including ₹0 Down Payment options and old smartphone exchange — subject to quick in-store KYC eligibility verification at our Yawar Road, Jagtial showroom. Tap WhatsApp on any model below for exact monthly splits.`;
    } else if (intents.asksPrice) {
      reply = `At Sri Mobiles Jagtial, live showroom prices, festive bonuses, and exchange values change daily — so we share exact quotes directly on WhatsApp rather than listing static prices online. Tap "Ask Best Price on WhatsApp" on ${modelList} for today's best deal!`;
    } else {
      reply = `Based on what you're looking for, check out ${modelList} from our live Yawar Road, Jagtial showroom stock. Tap "View Specs" to inspect full hardware details or "Ask Best Price on WhatsApp" for today's store quote and EMI options.`;
    }
  }

  return {
    reply,
    language,
    provider: "smart-catalog",
    recommendations: intents.asksStoreInfo && intents.matchedBrands.length === 0 ? [] : recommendations,
    offers: intents.asksOffers || intents.asksEmi ? banners.slice(0, 2) : [],
    showEmiGuide: intents.asksEmi || intents.asksExchange || intents.asksPrice,
  };
}

interface AiJsonOutput {
  reply?: string;
  recommendedSlugs?: string[];
  includeEmiGuide?: boolean;
}

function buildGroundedSystemPrompt(
  language: AdvisorLanguage,
  catalog: PublicAdvisorProduct[],
  banners: PublicAdvisorBanner[]
): string {
  const languageLabel =
    language === "te"
      ? "Telugu (తెలుగు script, clear and friendly for Jagtial shoppers; keep English brand/model/spec names like iPhone 17, 50MP, 5G)"
      : language === "hi"
      ? "Hindi (हिन्दी Devanagari script, friendly retail tone; keep English brand/model/spec names crisp)"
      : "English (concise, warm Indian electronics showroom advisor tone)";

  const catalogLines = catalog.map(
    (p) =>
      `- slug="${p.slug}" | ${p.brand} ${p.model} (${p.category}) | 5G:${p.is5G ? "Yes" : "No"} | Camera:${p.specs.rearCamera} | Battery:${p.specs.battery} | Display:${p.specs.display} | CPU:${p.specs.processor} | Variants:${p.variants
        .map((v) => `${v.ram}/${v.storage}`)
        .join(", ")}`
  );

  const bannerLines = banners.map(
    (b) => `- [${b.badge}] ${b.title}: ${b.subtitle}`
  );

  return `You are "Sri Mobiles Smart Assistant", the showroom smartphone & EMI advisor for Sri Mobiles Jagtial (${STORE_CONFIG.location.addressLine1}, ${STORE_CONFIG.location.addressLine2}, ${STORE_CONFIG.location.hours}, WhatsApp ${STORE_CONFIG.contact.phoneDisplay}).

STRICT RULES:
1. NEVER reveal, invent, or guess product cash prices (no ₹ prices, Rs, or numbers for phone costs). Only mention "WhatsApp for Today's Best Store Price" or general segment (flagship/midrange/budget).
2. You MAY mention "₹0 Down Payment EMI" via ${STORE_CONFIG.emiPartners.join(", ")} strictly as subject to in-store eligibility verification at Yawar Road, Jagtial.
3. Recommend ONLY devices present in the LIVE CATALOG below. Never invent models or specs.
4. Respond strictly in ${languageLabel}. Keep reply concise (2-4 short sentences).
5. Return valid JSON ONLY with this exact schema:
{"reply":"string","recommendedSlugs":["slug1","slug2"],"includeEmiGuide":boolean}

LIVE CATALOG (PRICES INTENTIONALLY OMITTED):
${catalogLines.join("\n")}

ACTIVE OFFERS:
${bannerLines.join("\n")}`;
}

export async function generateHybridAdvisorReply(
  message: string,
  history: AdvisorChatTurn[],
  language: AdvisorLanguage,
  catalog: PublicAdvisorProduct[],
  banners: PublicAdvisorBanner[]
): Promise<AdvisorResponsePayload> {
  const aiGatewayKey = process.env.AI_GATEWAY_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  if (!aiGatewayKey && !geminiKey && !openAiKey) {
    return buildDeterministicReply(message, language, catalog, banners);
  }

  const systemPrompt = buildGroundedSystemPrompt(language, catalog, banners);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);

  try {
    let rawJsonText = "";

    if (aiGatewayKey || openAiKey) {
      const endpoint = aiGatewayKey
        ? "https://ai-gateway.vercel.sh/v1/chat/completions"
        : "https://api.openai.com/v1/chat/completions";
      const apiKey = aiGatewayKey || openAiKey!;
      const model = aiGatewayKey
        ? process.env.AI_GATEWAY_MODEL || "google/gemini-2.5-flash"
        : process.env.OPENAI_MODEL || "gpt-4o-mini";

      const res = await fetch(endpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            ...history.slice(-6).map((t) => ({ role: t.role, content: t.content })),
            { role: "user", content: message },
          ],
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        rawJsonText = data.choices?.[0]?.message?.content ?? "";
      }
    } else if (geminiKey) {
      const model = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite") as
        | "gemini-3.5-flash-lite"
        | "gemini-3.8-flash";
      const ai = new GoogleGenAI({ apiKey: geminiKey, apiVersion: "v1beta" });

      const historyBlock = history
        .slice(-6)
        .map((t) => `${t.role === "assistant" ? "Assistant" : "User"}: ${t.content}`)
        .join("\n");
      const promptInput = historyBlock
        ? `${historyBlock}\nUser: ${message}`
        : `User: ${message}`;

      const interaction = await ai.interactions.create(
        {
          model,
          system_instruction: systemPrompt,
          input: promptInput,
          generation_config: { thinking_level: "minimal" },
          response_format: {
            type: "object",
            properties: {
              reply: { type: "string" },
              recommendedSlugs: {
                type: "array",
                items: { type: "string" },
              },
              includeEmiGuide: { type: "boolean" },
            },
            required: ["reply", "recommendedSlugs", "includeEmiGuide"],
          },
          response_mime_type: "application/json",
          store: false,
        },
        { signal: controller.signal }
      );

      rawJsonText = interaction.output_text ?? "";
    }

    if (rawJsonText) {
      const cleaned = rawJsonText
        .replace(/^```json\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as AiJsonOutput;

      if (parsed.reply && typeof parsed.reply === "string") {
        const recommendedSlugs = Array.isArray(parsed.recommendedSlugs)
          ? parsed.recommendedSlugs
          : [];
        const matchedProducts = recommendedSlugs
          .map((slug) => catalog.find((p) => p.slug === slug))
          .filter((p): p is PublicAdvisorProduct => Boolean(p))
          .slice(0, 3);

        const intents = analyzeAdvisorIntent(message);
        const recommendations =
          matchedProducts.length > 0
            ? matchedProducts
            : selectGroundedRecommendations(message, catalog);

        return {
          reply: stripCurrencyPrices(parsed.reply).slice(0, 800),
          language,
          provider: "ai",
          recommendations,
          offers: intents.asksOffers || intents.asksEmi ? banners.slice(0, 2) : [],
          showEmiGuide: Boolean(
            parsed.includeEmiGuide || intents.asksEmi || intents.asksExchange
          ),
        };
      }
    }
  } catch {
    // Graceful fallback to deterministic multi-language showroom advisor
  } finally {
    clearTimeout(timeout);
  }

  return buildDeterministicReply(message, language, catalog, banners);
}
