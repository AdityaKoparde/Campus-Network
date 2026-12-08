"use client";

import type { Attachment } from "./types";

export const MAX_ATTACHMENTS = 3;
/** Base64 inflates by ~4/3 and localStorage is the demo's only store. */
const MAX_STORED_CHARS = 1_200_000;
const MAX_RAW_IMAGE = 12 * 1024 * 1024;
const MAX_RAW_PDF = 1_000_000;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const COMPRESS_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function formatBytes(size: number) {
  if (!size) return "0 KB";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImage(attachment: Attachment) {
  return attachment.type.startsWith("image/");
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read that file. Try again."));
    reader.readAsDataURL(file);
  });
}

async function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("That image would not open."));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Phones produce 4 MB photos; the board only needs something readable. */
async function compressImage(file: File): Promise<string> {
  const image = await loadImage(file);
  const maxSide = 1400;
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return readAsDataUrl(file);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

export async function makeAttachment(file: File): Promise<Attachment> {
  const isPdf = file.type === "application/pdf";
  if (!isPdf && !IMAGE_TYPES.includes(file.type)) {
    throw new Error("Photos (JPG, PNG, WebP) and PDFs only — a note you can actually read.");
  }
  if (isPdf && file.size > MAX_RAW_PDF) {
    throw new Error("That PDF is over 1 MB. Upload a photo of the page instead.");
  }
  if (!isPdf && file.size > MAX_RAW_IMAGE) {
    throw new Error("That photo is over 12 MB. Take a smaller one.");
  }

  const url = COMPRESS_TYPES.includes(file.type) ? await compressImage(file) : await readAsDataUrl(file);
  if (url.length > MAX_STORED_CHARS) {
    throw new Error("Still too heavy after compressing. Crop it, or photograph a single page.");
  }

  const name = file.name || (isPdf ? "notes.pdf" : "photo.jpg");
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    type: isPdf ? "application/pdf" : "image/jpeg",
    size: Math.round((url.length * 3) / 4),
    url,
  };
}

/** Supabase storage needs bytes, and the composer already holds a data URL. */
export async function dataUrlToBlob(url: string) {
  const response = await fetch(url);
  return response.blob();
}
