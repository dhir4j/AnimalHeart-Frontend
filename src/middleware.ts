import { NextResponse, type NextRequest } from "next/server";

// Browser calls to /api/* are proxied to the Flask API by the rewrites in next.config.ts. Every proxied request reaches
// the API from this server's address, so tell the API who the visitor is (for its per-IP rate limits): the visitor IP
// from Cloudflare (CF-Connecting-IP) plus the shared PROXY_SECRET (runtime env var, same value as the API's
// PROXY_SECRET). Values a browser sends in these headers are always dropped.
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.delete("x-ah-client-ip");
  headers.delete("x-ah-proxy-secret");
  const secret = process.env.PROXY_SECRET;
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (secret && ip) {
    headers.set("x-ah-client-ip", ip);
    headers.set("x-ah-proxy-secret", secret);
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/api/:path*"] };
