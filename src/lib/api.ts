// Server-side client for the Flask storefront API (web/backend, contract in web/backend/API.md).
// Pages call these from server components; the browser itself only calls same-origin /api/* (proxied by next.config.ts).
import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import type {
  AccountData, BookingReceipt, CheckoutData, ConfigData, Customer, GroomingData, HomeData, NavData, OrderReceipt, ProductData, ShopData,
} from "@/lib/types";

export const API_URL = (process.env.API_URL || "http://127.0.0.1:5000").replace(/\/+$/, "");

/** Seconds catalogue responses (no customer data) may be reused before refetching. */
const CATALOG_REVALIDATE = 60;

export class ApiError extends Error {
  constructor(public status: number, message: string, public login = false) {
    super(message);
  }
}

type GetOptions = {
  /** Forward the visitor's Cookie header and never cache (the response depends on the session). */
  user?: boolean;
  /** 404 → notFound() (default true). Set false to get null instead. */
  notFound?: boolean;
};

async function get<T>(path: string, opts: GetOptions = {}): Promise<T> {
  const h: Record<string, string> = { accept: "application/json" };
  if (opts.user) {
    const incoming = await headers();
    const cookie = incoming.get("cookie");
    if (cookie) h.cookie = cookie;
    // Visitor IP for the API's per-IP limits, vouched for by the shared PROXY_SECRET (see src/middleware.ts).
    const secret = process.env.PROXY_SECRET;
    const ip = incoming.get("cf-connecting-ip") ?? incoming.get("x-real-ip") ?? incoming.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (secret && ip) {
      h["x-ah-client-ip"] = ip;
      h["x-ah-proxy-secret"] = secret;
    }
  }
  const res = await fetch(API_URL + path, opts.user ? { headers: h, cache: "no-store" } : { headers: h, next: { revalidate: CATALOG_REVALIDATE } });
  if (res.status === 404 && opts.notFound !== false) notFound();
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error || `API ${path} failed with ${res.status}`, !!data?.login);
  return data as T;
}

const enc = encodeURIComponent;

async function orNullOn401<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
}

export const api = {
  nav: cache(() => get<NavData>("/api/nav", { user: true })),
  home: () => get<HomeData>("/api/home"),
  shop: (query: Record<string, string | undefined>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) qs.set(k, v);
    const s = qs.toString();
    return get<ShopData>(`/api/shop${s ? `?${s}` : ""}`);
  },
  // cache(): generateMetadata and the page share one request per render.
  product: cache((slug: string) => get<ProductData>(`/api/products/${enc(slug)}`, { user: true })),
  grooming: () => get<GroomingData>("/api/grooming", { user: true }),
  /** Receipts are only shown to the customer who placed them: null when not signed in (401), 404 -> notFound(). */
  booking: (code: string) => orNullOn401(get<BookingReceipt>(`/api/bookings/${enc(code)}`, { user: true })),
  order: (code: string) => orNullOn401(get<OrderReceipt>(`/api/orders/${enc(code)}`, { user: true })),
  checkout: () => get<CheckoutData>("/api/checkout", { user: true }),
  config: () => get<ConfigData>("/api/config"),
  me: async () => (await get<{ customer: Customer | null }>("/api/auth/me", { user: true })).customer,
  /** null when not signed in (401). */
  account: async () => {
    try {
      return await get<AccountData>("/api/account", { user: true });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    }
  },
};

/** Only same-site relative paths are allowed as post-login redirects. */
export function safeNext(next: string | null | undefined, fallback = "/account") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
