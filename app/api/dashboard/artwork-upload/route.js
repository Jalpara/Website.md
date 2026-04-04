import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireDashboardAdmin } from "@/lib/dashboard";
import { slugify } from "@/lib/content";

const ALLOWED_COLLECTIONS = new Set(["art-pixel", "art-sketches"]);
const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads", "artwork");

function getExtension(file) {
  const nameExtension = path.extname(file.name || "").toLowerCase();

  if (nameExtension) {
    return nameExtension;
  }

  switch (file.type) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/gif":
      return ".gif";
    default:
      return "";
  }
}

export async function POST(request) {
  try {
    await requireDashboardAdmin();
    const formData = await request.formData();
    const collection = String(formData.get("collection") || "");
    const file = formData.get("file");

    if (!ALLOWED_COLLECTIONS.has(collection)) {
      throw new Error("Artwork uploads are only available for art collections.");
    }

    if (!(file instanceof File)) {
      throw new Error("No image file was provided.");
    }

    if (!file.type.startsWith("image/")) {
      throw new Error("Only image uploads are allowed.");
    }

    const extension = getExtension(file);

    if (!extension) {
      throw new Error("Unsupported image format.");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const targetDirectory = path.join(UPLOAD_ROOT, collection);
    const fileName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "artwork"}${extension}`;
    const outputPath = path.join(targetDirectory, fileName);

    await fs.mkdir(targetDirectory, { recursive: true });
    await fs.writeFile(outputPath, buffer);

    return NextResponse.json({
      url: `/uploads/artwork/${collection}/${fileName}`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to upload artwork image.",
      },
      { status: 400 },
    );
  }
}
