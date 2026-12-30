import type { NextConfig } from "next";

// The Flask API (web/backend). Production: https://pro.animalheart.in. Read at build time for the
// rewrites below and at runtime by src/lib/api.ts, so set it in both places on Cloudflare.
const API_URL = (process.env.API_URL || "http://127.0.0.1:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // Lets two dev servers run side by side (NEXT_DIST_DIR=.next-b next dev -p 3002).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Cloudflare has no Next image optimizer: serve files from public/ and /media as they are.
  images: { unoptimized: true },
  // Browser calls stay same-origin (/api/*, /media/*), so the ah_session cookie is first-party.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_URL}/api/:path*` },
      { source: "/media/:path*", destination: `${API_URL}/media/:path*` },
    ];
  },
};

export default nextConfig;
