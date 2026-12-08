import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function shortCollege(college: string) {
  return college.split(",")[0] ?? college;
}

/**
 * Attachment URLs come from rows written by other students. Only allow what a
 * file link can safely be: a data/blob URL from the composer, or an http(s) URL.
 * Blocks javascript:, file:, vbscript: and anything else that could execute.
 */
export function safeFileUrl(url: string | null | undefined) {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (trimmed.startsWith("blob:")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}

/**
 * Links can come from a database row, so only ever follow a same-site path.
 * Blocks javascript:, data:, protocol-relative //evil.example and absolute URLs.
 */
export function safeHref(href: string | null | undefined, fallback = "/dashboard") {
  if (!href) return fallback;
  if (!href.startsWith("/")) return fallback;
  if (href.startsWith("//") || href.startsWith("/\\")) return fallback;
  return href;
}
