import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { STORE_CONFIG } from "@/config/store";
import type { CartItem } from "@/types/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      mobileNumber?: string;
      email?: string;
      localArea?: string;
      notes?: string;
      paymentPreference?: "pay_at_store" | "cod_local_enquiry";
      promoCode?: string;
      items?: CartItem[];
    };

    const customerName = body.customerName?.trim() ?? "";
    const mobileNumber = body.mobileNumber?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const localArea = body.localArea?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";
    const paymentPreference = body.paymentPreference ?? "pay_at_store";
    const items = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    const digits = mobileNumber.replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your reservation bag is empty." },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.unitPrice)) * Math.max(1, Number(item.quantity)),
      0
    );

    const promoInput = body.promoCode?.trim().toUpperCase() ?? "";
    const matchedPromo = STORE_CONFIG.demoPromoCodes.find(
      (p) => p.code === promoInput && subtotal >= p.minOrder
    );
    const discountAmount = matchedPromo ? matchedPromo.discountFlat : 0;
    const totalAmount = Math.max(0, subtotal - discountAmount);

    const randomPart = Math.floor(1000 + Math.random() * 9000);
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
        items,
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
  } catch {
    return NextResponse.json(
      { error: "Invalid reservation request." },
      { status: 400 }
    );
  }
}
