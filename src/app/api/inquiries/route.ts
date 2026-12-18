import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      subject?: string;
      message?: string;
      source?: string;
    };

    const name = body.name?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const subject = body.subject?.trim() || "Owner Enquiry";
    const message = body.message?.trim() ?? "";
    const source = body.source?.trim() || "footer_form";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile or WhatsApp number." },
        { status: 400 }
      );
    }

    if (message.length < 6) {
      return NextResponse.json(
        { error: "Please share a short message or phone model you are looking for." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.from("contact_inquiries").insert({
        name,
        phone,
        email: email || null,
        subject,
        message,
        source,
      });

      if (error) {
        console.error("Supabase inquiry insert error:", error.message);
        return NextResponse.json(
          { error: "Unable to save inquiry right now. Please try WhatsApp directly." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        mode: "supabase",
        message: "Your message has been sent to the Sri Mobiles owner desk.",
      });
    }

    return NextResponse.json({
      success: true,
      mode: "demo_fallback",
      message:
        "Enquiry recorded in preview mode (add Supabase keys in .env.local to store in PostgreSQL). You can also tap WhatsApp for an instant reply.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
