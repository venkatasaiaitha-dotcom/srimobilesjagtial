import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getAllProducts } from "@/lib/catalog";
import { STORE_CONFIG } from "@/config/store";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  hasAttackSignature,
  isSafeEmail,
  isSafeIndianPhone,
  rateLimitResponse,
  readJsonWithLimit,
  sanitizePlainText,
} from "@/lib/security";
import type { CartItem } from "@/types/store";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("reservations", ip, 8, 10 * 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  const parsed = await readJsonWithLimit<{
    customerName?: unknown;
    mobileNumber?: unknown;
    email?: unknown;
    localArea?: unknown;
    notes?: unknown;
    paymentPreference?: unknown;
    promoCode?: unknown;
    website?: unknown; // honeypot
    items?: unknown;
  }>(request, 32_768);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  if (
    typeof parsed.data.website === "string" &&
    parsed.data.website.trim().length > 0
  ) {
    return NextResponse.json({
      success: true,
      mode: "filtered",
      referenceCode: `SM-${new Date().getFullYear()}-000000`,
      subtotal: 0,
      discountAmount: 0,
      totalAmount: 0,
    });
  }

  const customerName = sanitizePlainText(parsed.data.customerName, 100);
  const mobileNumber = sanitizePlainText(parsed.data.mobileNumber, 25);
  const email = sanitizePlainText(parsed.data.email, 160);
  const localArea = sanitizePlainText(parsed.data.localArea, 120);
  const notes = sanitizePlainText(parsed.data.notes, 600);
  const paymentPreference =
    parsed.data.paymentPreference === "cod_local_enquiry"
      ? "cod_local_enquiry"
      : "pay_at_store";

  if (customerName.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!isSafeIndianPhone(mobileNumber)) {
    return NextResponse.json(
      { error: "Please enter a valid 10-digit mobile number." },
      { status: 400 }
    );
  }

  if (!isSafeEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (
    hasAttackSignature(customerName) ||
    hasAttackSignature(email) ||
    hasAttackSignature(localArea) ||
    hasAttackSignature(notes)
  ) {
    return NextResponse.json(
      { error: "Reservation details contain disallowed characters or markup." },
      { status: 400 }
    );
  }

  const rawItems = Array.isArray(parsed.data.items)
    ? parsed.data.items.slice(0, 20)
    : [];

  if (rawItems.length === 0) {
    return NextResponse.json(
      { error: "Your reservation bag is empty." },
      { status: 400 }
    );
  }

  // Recompute authoritative unit prices and device metadata on the server
  const catalogProducts = await getAllProducts(false);
  const verifiedItems: CartItem[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<CartItem>;
    const matchedProduct = catalogProducts.find(
      (p) =>
        (typeof item.productId === "string" && p.id === item.productId) ||
        (typeof item.slug === "string" && p.slug === item.slug)
    );
    if (!matchedProduct) continue;

    const matchedVariant =
      matchedProduct.variants.find((v) => v.id === item.variantId) ??
      matchedProduct.variants[0];

    const quantity = Math.min(10, Math.max(1, Math.floor(Number(item.quantity) || 1)));
    const authoritativeUnitPrice =
      matchedVariant?.discountedPrice ?? matchedProduct.discountedPrice;
    const authoritativeOriginalPrice =
      matchedVariant?.originalPrice ?? matchedProduct.originalPrice;

    verifiedItems.push({
      productId: matchedProduct.id,
      slug: matchedProduct.slug,
      brand: matchedProduct.brand,
      model: matchedProduct.model,
      image: matchedProduct.images[0] ?? "/images/devices/iphone-17.jpg",
      colorName: sanitizePlainText(item.colorName, 60) || "Standard",
      colorHex:
        typeof item.colorHex === "string" && /^#[0-9a-fA-F]{3,8}$/.test(item.colorHex)
          ? item.colorHex
          : "#1D4ED8",
      variantId: matchedVariant?.id ?? `${matchedProduct.slug}-v1`,
      ram: matchedVariant?.ram ?? "8 GB",
      storage: matchedVariant?.storage ?? "128 GB",
      unitPrice: authoritativeUnitPrice,
      originalUnitPrice: authoritativeOriginalPrice,
      quantity,
    });
  }

  if (verifiedItems.length === 0) {
    return NextResponse.json(
      { error: "No valid showroom items found in your reservation bag." },
      { status: 400 }
    );
  }

  const subtotal = verifiedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const promoInput = sanitizePlainText(parsed.data.promoCode, 40).toUpperCase();
  const matchedPromo = STORE_CONFIG.demoPromoCodes.find(
    (p) => p.code === promoInput && subtotal >= p.minOrder
  );
  const discountAmount = matchedPromo ? matchedPromo.discountFlat : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount);

  const randomPart = crypto.randomInt(100000, 999999);
  const referenceCode = `SM-${new Date().getFullYear()}-${randomPart}`;

  const supabase = getSupabaseServerClient();
  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from("store_reservations").insert({
      reference_code: referenceCode,
      customer_name: customerName,
      mobile_number: mobileNumber,
      email: email || null,
      local_area: localArea || null,
      notes: notes || null,
      payment_preference: paymentPreference,
      promo_code: matchedPromo ? matchedPromo.code : null,
      subtotal,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      items: verifiedItems,
      status: "pending_enquiry",
    });

    if (error) {
      console.error("Supabase reservation insert error:", error.message);
      return NextResponse.json(
        { error: "Could not save store reservation. Please contact us on WhatsApp." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "supabase",
      referenceCode,
      subtotal,
      discountAmount,
      totalAmount,
    });
  }

  return NextResponse.json({
    success: true,
    mode: "demo_fallback",
    referenceCode,
    subtotal,
    discountAmount,
    totalAmount,
  });
}
