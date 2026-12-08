import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").host;
  } catch {
    return "";
  }
})();

// Google One Tap is only wired up when a client ID is configured; until then its
// script is not allowed by the policy at all.
const googleSignIn = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

const connectSrc = ["'self'", "https://*.supabase.co", "wss://*.supabase.co"];
if (supabaseHost) connectSrc.push(`https://${supabaseHost}`, `wss://${supabaseHost}`);
if (googleSignIn) connectSrc.push("https://accounts.google.com");

const scriptSrc = ["'self'", "'unsafe-inline'"];
if (googleSignIn) scriptSrc.push("https://accounts.google.com");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js injects inline bootstrap script and inline style attributes.
      `script-src ${scriptSrc.join(" ")}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      `connect-src ${connectSrc.join(" ")}`,
      // The Google button is an iframe owned by Google; FedCM needs it too.
      googleSignIn ? "frame-src https://accounts.google.com" : "frame-src 'none'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  typedRoutes: false,
  poweredByHeader: false,
  devIndicators: false,
  // Only affects `next dev` inside a hosted preview sandbox. Harmless on Vercel.
  allowedDevOrigins: ["*.agent37.app", "*.freebuff.site"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
