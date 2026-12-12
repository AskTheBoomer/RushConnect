import type { NextConfig } from "next";
import path from "node:path";

const isDev = process.env.NODE_ENV === "development";

// The Supabase project the browser talks to: gallery photos are loaded from
// its storage, and the Admin Portal uploads and deletes photos through it.
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : "";

// Cloudflare Turnstile, the bot check on the inquiry and review forms.
const turnstileOrigin = "https://challenges.cloudflare.com";

// Content Security Policy: the only places a page may load content from.
// Next.js adds small inline scripts to each page, so 'unsafe-inline' is
// needed without nonces; nonces would stop pages being prerendered. In
// development React also needs 'unsafe-eval' and the reload websocket.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${turnstileOrigin}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${supabaseOrigin}`,
  "font-src 'self'",
  `connect-src 'self' ${supabaseOrigin} ${turnstileOrigin}${isDev ? " ws:" : ""}`,
  `frame-src ${turnstileOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

// Security headers sent with every page (OWASP ASVS; checked with
// Mozilla's HTTP Observatory).
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // No other site may show these pages in a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Browsers must use the file type the server sends, not guess it.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites only learn which site a visitor came from, not the page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never uses these, so nothing on a page may ask for them.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    root: path.resolve(process.cwd()),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
