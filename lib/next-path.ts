/**
 * Where to land after a sign-in round trip.
 *
 * The destination travels in a short-lived cookie rather than a query string,
 * so the URL Supabase echoes back stays a plain `/auth/callback`: one URL to
 * allow-list, and nothing for the email template to append a `?` to.
 */

export const NEXT_COOKIE = "cn-next";

/**
 * Only same-site paths are allowed. `//evil.com` and `/\\evil.com` are read as
 * protocol-relative URLs by browsers, so both are refused along with anything
 * that is not a path at all.
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.length > 300) return null;
  if (/[\r\n]/.test(value)) return null;
  return value;
}

export function rememberNextPath(next: string | null | undefined) {
  if (typeof document === "undefined") return;
  const safe = safeNextPath(next);
  if (!safe) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${NEXT_COOKIE}=${encodeURIComponent(safe)}; Path=/; Max-Age=3600; SameSite=Lax${secure}`;
}
