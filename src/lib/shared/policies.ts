// Store policies shown on product pages (tabs) and policy pages. Pure.
import { CUTOFF_LABEL, STORE } from "./store";

export const SHIPPING_POLICY: string[] = [
  `Same-day delivery across Vasai, Virar, Nallasopara and Naigaon for orders placed before ${CUTOFF_LABEL}. Orders after ${CUTOFF_LABEL} are delivered the next day.`,
  `Delivery is free on orders of ₹${STORE.freeDeliveryAbove.toLocaleString("en-IN")} or more. Below that, a flat ₹50 delivery charge applies.`,
  "Enter your pincode at checkout to confirm we deliver to your area. Cash on delivery is available; online payment is coming soon.",
];

export const CANCELLATION_POLICY: string[] = [
  "Orders are processed quickly. Call us as soon as possible if you need to change or cancel an order. Once it has been packed for delivery, we may not be able to stop dispatch. There is no cancellation charge.",
  "Pet food is consumable, so opened or used products cannot be returned, except where the item is damaged, past its expiry date or not what you ordered.",
  `For a damaged, expired or incorrect item, contact us on ${STORE.phone} with photos of the product, packaging and expiry date. Approved refunds are processed within 2 working days.`,
];

export const TRUST_BADGES = [
  { key: "brand", title: "Top Brand", note: "Genuine products from authorised distributors" },
  { key: "safe", title: "Safe Transaction", note: "Pay cash on delivery" },
  { key: "nonreturn", title: "Non Returnable", note: "Food can't be returned once opened" },
  { key: "shipping", title: "Free Shipping", note: `On orders above ₹${STORE.freeDeliveryAbove.toLocaleString("en-IN")}` },
] as const;

/** Default "Manufacturer details" text when the admin hasn't filled it in. */
export const manufacturerFallback = (brand: string) =>
  `${brand}. The full name and address of the manufacturer, packer and importer (where applicable), along with the country of origin, are printed on the product pack.`;
