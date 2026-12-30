import type { Metadata } from "next";
import Link from "next/link";
import { CUTOFF_LABEL, STORE } from "@/lib/shared";

export const metadata: Metadata = { title: "Returns & refunds" };

export default function Returns() {
  return (
    <>
      <div className="phead phead--band">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link> / <span>Returns & refunds</span></nav>
          <small className="eyebrow">Customer care</small>
          <h1>Returns & refunds</h1>
          <p>Clear help if something is wrong with your order. Last updated 29 November 2026.</p>
        </div>
      </div>
      <div className="wrap prose">
        <h2>Delivery</h2>
        <p>We deliver across Vasai, Virar, Nallasopara and Naigaon. Orders placed before {CUTOFF_LABEL} are delivered the same day; orders placed later are delivered the next day. Delivery is free on orders of ₹{STORE.freeDeliveryAbove.toLocaleString("en-IN")} or more, and ₹50 below that.</p>
        <h2>Order changes and cancellations</h2>
        <p>Orders are processed quickly. Contact us as soon as possible if you need to change an order. Once it has been accepted and packed for delivery, we may not be able to stop dispatch. We do not add a cancellation charge through this website.</p>
        <h2>Returns</h2>
        <p>We do not accept returns for change of mind, an item ordered by mistake, or a pet refusing the food. Because pet food is consumable, opened or used products cannot be returned, except where the issue is damage, expiry or another issue covered by applicable consumer law.</p>
        <h2>Damaged, expired or incorrect items</h2>
        <p>Please contact us as soon as you receive your order if a product is damaged, past its printed expiry date, defective, or materially different from what you ordered. Share clear photos of the product, packaging and expiry date. Please do not use the product while we review the claim.</p>
        <h2>Resolution</h2>
        <p>If a claim is approved, we will arrange a replacement or refund with you. For cash-on-delivery orders, our support team will agree a suitable refund method with you. Approved refunds are processed within 2 working days.</p>
        <h2>Need help?</h2>
        <p>Call customer support at <a href={STORE.phoneHref}>{STORE.phone}</a>. We will acknowledge complaints within 48 hours and work to resolve them within one month.</p>
        <p><b>Grievance contact:</b> Animal Heart Customer Support · {STORE.phone}</p>
      </div>
    </>
  );
}
