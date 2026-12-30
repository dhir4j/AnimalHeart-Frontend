import { istMinutes, toMinutes } from "./time";

// Store facts from animalheart.in (/api/settings, /about), used by both apps.
export const STORE = {
  name: "Animal Heart",
  legalName: "Animal Heart India Pvt. Ltd.",
  tagline: "Your neighbourhood pet store",
  blurb: "Made with a little extra heart, for the pets who make it home.",
  phone: "+91 97667 02958",
  phoneHref: "tel:+919766702958",
  whatsapp: "https://wa.me/919766702958",
  instagram: "https://www.instagram.com/animalheartindia.pvt.ltd/",
  address:
    "Shop no. 25, Manav Mandir, Sheetal Apartment, 100 feet road, next to Naturals Ice Cream, Jayraj Nagar, Sai Nagar, Vasai West, Vasai – 401202",
  shortAddress: "Shop no. 25, Manav Mandir, Sheetal Apartment, 100 feet road, Vasai West – 401202",
  hours: { open: "09:00", close: "21:30" },
  yearsServing: 10,
  customersServed: "1,00,000+",
  freeDeliveryAbove: 1000,
  deliveryPromise: "Same-day delivery",
  codEnabled: true,
} as const;

export type Zone = { name: string; pincodes: string[]; deliveryFee: number };

/** Flat fee below the free-delivery threshold. */
export const DELIVERY_FEE = 50;
/** Orders placed (IST) before this time are delivered the same day; later ones the next day. */
export const SAME_DAY_CUTOFF = "21:00";
/** "9 pm" — the cut-off as shown in copy. */
export const CUTOFF_LABEL = (() => {
  const [h, m] = SAME_DAY_CUTOFF.split(":").map(Number);
  return `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
})();

export const ZONES: Zone[] = [
  { name: "Vasai", pincodes: ["401201", "401202", "401207"], deliveryFee: DELIVERY_FEE },
  { name: "Virar", pincodes: ["401303", "401305"], deliveryFee: DELIVERY_FEE },
  { name: "Nallasopara", pincodes: ["401203", "401209"], deliveryFee: DELIVERY_FEE },
  { name: "Naigaon", pincodes: ["401208", "401210"], deliveryFee: DELIVERY_FEE },
];

export function zoneFor(pincode: string): Zone | undefined {
  const p = pincode.trim();
  return ZONES.find((z) => z.pincodes.includes(p));
}

/** Free at or above ₹1,000, otherwise ₹50. */
export function deliveryFee(subtotal: number, zone?: Zone): number {
  return subtotal >= STORE.freeDeliveryAbove ? 0 : (zone?.deliveryFee ?? DELIVERY_FEE);
}

/** "Arrives today" before the cut-off, "Arrives tomorrow" after it. */
export function deliveryPromise(now: Date = new Date()): { sameDay: boolean; label: string } {
  const sameDay = istMinutes(now) < toMinutes(SAME_DAY_CUTOFF);
  return { sameDay, label: sameDay ? "Arrives today" : "Arrives tomorrow" };
}

/** Approximate store location (Vasai West), used to centre the address map. */
export const STORE_LOCATION = { lat: 19.3727, lng: 72.8263 };

/** Google Maps link for a pin (no API key needed). */
export const mapsLink = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
