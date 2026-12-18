import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
  verifyImageMagicBytes,
} from "@/lib/security";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-upload", `${ip}:${session.email}`, 30, 60_000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSeconds);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WEBP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const signature = verifyImageMagicBytes(bytes);
    if (!signature.valid) {
      return NextResponse.json(
        { error: "File content does not match a valid JPG, PNG, or WEBP image." },
        { status: 400 }
      );
    }

    const filename = `product-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${signature.ext}`;

    const supabase = getSupabaseServerClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.storage
        .from("product-images")
        .upload(filename, bytes, {
          contentType: signature.mime,
          upsert: false,
        });

      if (!error) {
        const { data } = supabase.storage
          .from("product-images")
          .getPublicUrl(filename);
        return NextResponse.json({
          success: true,
          url: data.publicUrl,
          storage: "supabase",
        });
      }
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), bytes);

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
      storage: "local",
    });
  } catch {
    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 }
    );
  }
}
