"use client";

import { STORE } from "@/lib/shared";

/** Options returned by /api/payments/razorpay/order (see web/backend/API.md). */
export type CheckoutSession = {
  keyId: string;
  orderId: string;
  amount: number;
  currency: "INR";
  description: string;
  timeout: number;
  prefill: { name: string; contact: string; email?: string };
};

export type PayResult =
  | { ok: true; code: string; url: string }
  | { ok: false; reason: "dismissed" | "error"; message: string; login?: boolean };

type RazorpayCtor = new (opts: Record<string, unknown>) => { open(): void; on(ev: string, cb: (r: unknown) => void): void };

let loading: Promise<RazorpayCtor> | null = null;
function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Razorpay failed to load")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Could not load the payment window. Check your connection and try again."));
    };
    document.head.appendChild(s);
  });
  return loading;
}

const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

/**
 * Full online payment: hold stock / slot on the server, open Razorpay Checkout, verify the result.
 * body is the same JSON the COD order / pay-at-store booking endpoints take, plus kind.
 */
export async function payOnline(body: { kind: "order" | "booking" } & Record<string, unknown>): Promise<PayResult> {
  const res = await post("/api/payments/razorpay/order", body);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) return { ok: false, reason: "error", message: data.error, login: true };
  if (!res.ok) return { ok: false, reason: "error", message: data.error || "Could not start the payment." };
  const s = data as CheckoutSession;

  let Razorpay: RazorpayCtor;
  try {
    Razorpay = await loadCheckout();
  } catch (e) {
    void post("/api/payments/razorpay/release", { orderId: s.orderId });
    return { ok: false, reason: "error", message: (e as Error).message };
  }

  return new Promise<PayResult>((resolve) => {
    let settled = false;
    const rzp = new Razorpay({
      key: s.keyId,
      order_id: s.orderId,
      amount: s.amount,
      currency: s.currency,
      name: STORE.name,
      description: s.description,
      prefill: s.prefill,
      timeout: s.timeout,
      retry: { enabled: true, max_count: 3 },
      theme: { color: "#7e1f2e" },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        settled = true;
        const v = await post("/api/payments/razorpay/verify", r);
        const d = await v.json().catch(() => ({}));
        resolve(v.ok ? { ok: true, code: d.code, url: d.url } : { ok: false, reason: "error", message: d.error || "Payment could not be confirmed. Please call us before paying again." });
      },
      modal: {
        confirm_close: true,
        ondismiss: () => {
          if (settled) return;
          void post("/api/payments/razorpay/release", { orderId: s.orderId });
          resolve({ ok: false, reason: "dismissed", message: "Payment cancelled. Nothing was charged. You can try again or choose another payment option." });
        },
      },
    });
    rzp.open();
  });
}
