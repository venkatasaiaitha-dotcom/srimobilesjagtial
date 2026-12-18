import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filename = `product-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const supabase = getSupabaseServerClient();
    if (supabase && isSupabaseConfigured()) {
      const { error } = await supabase.storage
        .from("product-images")
        .upload(filename, bytes, {
          contentType: file.type,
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
