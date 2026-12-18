import { NextResponse } from "next/server";
import { getActiveOfferBanners, getAllProducts } from "@/lib/catalog";
import {
  type AdvisorChatTurn,
  type AdvisorLanguage,
  detectAdvisorLanguage,
  generateHybridAdvisorReply,
  sanitizeBannerForAdvisor,
  sanitizeProductForAdvisor,
} from "@/lib/advisor";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  hasAttackSignature,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";

const VALID_LANGUAGES = new Set<AdvisorLanguage>(["en", "te", "hi"]);

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("chat-advisor", ip, 15, 5 * 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(
      limit.retryAfterSeconds,
      "Too many chat messages in a short time. Please wait a moment or message us directly on WhatsApp."
    );
  }

  const parsed = await readJsonWithLimit<{
    message?: unknown;
    language?: unknown;
    history?: unknown;
  }>(request, 16_384);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const message = sanitizePlainText(parsed.data.message, 500);
  if (!message) {
    return NextResponse.json(
      { error: "Please enter a question about smartphones, EMI, or store offers." },
      { status: 400 }
    );
  }

  if (hasAttackSignature(message)) {
    return NextResponse.json(
      { error: "Your message contains disallowed characters or markup." },
      { status: 400 }
    );
  }

  const preferredLang: AdvisorLanguage =
    typeof parsed.data.language === "string" &&
    VALID_LANGUAGES.has(parsed.data.language as AdvisorLanguage)
      ? (parsed.data.language as AdvisorLanguage)
      : "en";

  const activeLanguage = detectAdvisorLanguage(message, preferredLang);

  const sanitizedHistory: AdvisorChatTurn[] = [];
  if (Array.isArray(parsed.data.history)) {
    for (const item of parsed.data.history.slice(-8)) {
      if (!item || typeof item !== "object") continue;
      const turn = item as { role?: unknown; content?: unknown };
      const role = turn.role === "assistant" ? "assistant" : "user";
      const content = sanitizePlainText(turn.content, 500);
      if (!content || hasAttackSignature(content)) continue;
      sanitizedHistory.push({ role, content });
    }
  }

  const [rawProducts, rawBanners] = await Promise.all([
    getAllProducts(false),
    getActiveOfferBanners(false),
  ]);

  const safeCatalog = rawProducts.map(sanitizeProductForAdvisor);
  const safeBanners = rawBanners.map(sanitizeBannerForAdvisor);

  const payload = await generateHybridAdvisorReply(
    message,
    sanitizedHistory,
    activeLanguage,
    safeCatalog,
    safeBanners
  );

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
      "X-RateLimit-Remaining": String(limit.remaining),
    },
  });
}
