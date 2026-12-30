// Grooming catalogue types and slot rules (copied from packages/core; mirrors web/backend core/services/grooming.py). Pure — safe in client components.
import { addDays, fromMinutes, istDate, istMinutes, toMinutes } from "./time";

export type PetType = "dog" | "cat";
export type SizeKey = "S" | "M" | "L";
export type PackageKey = string;
export type PriceMatrix = Record<PetType, Record<SizeKey, number>>;

/** A grooming package as served to the storefront/admin (from the GroomingPackage table). */
export type GroomingPackageDTO = {
  id?: string;
  key: string;
  name: string;
  duration: string;
  blurb: string;
  includes: string[];
  prices: PriceMatrix;
  popular?: boolean;
  offerLabel?: string | null;
  discountPct?: number;
  isActive?: boolean;
  sortOrder?: number;
};

export type GroomingAddonDTO = { id?: string; key: string; name: string; detail: string; price: number; isActive?: boolean; sortOrder?: number };

export type GroomingCatalog = { packages: GroomingPackageDTO[]; addons: GroomingAddonDTO[] };

export const SIZES: Record<PetType, { key: SizeKey; name: string; detail: string }[]> = {
  dog: [
    { key: "S", name: "Small", detail: "Up to 10 kg · Pug, Shih Tzu, Indie pup" },
    { key: "M", name: "Medium", detail: "10–25 kg · Beagle, Cocker, most Indies" },
    { key: "L", name: "Large", detail: "Over 25 kg · Labrador, GSD, Retriever" },
  ],
  cat: [
    { key: "S", name: "Short hair", detail: "Indian domestic, Bombay, Siamese" },
    { key: "M", name: "Semi-long", detail: "Maine Coon mix, Ragdoll" },
    { key: "L", name: "Long hair", detail: "Persian, Himalayan" },
  ],
};

/** Slots: 12:00 pm to 7:30 pm, 90 minutes each -> 12:00, 13:30, 15:00, 16:30, 18:00. */
export const SLOT_START = "12:00";
export const SLOT_END = "19:30";
export const SLOT_MINUTES = 90;
/** Customers can book today plus the next 6 days. */
export const BOOKING_WINDOW_DAYS = 7;

export const SLOTS: string[] = (() => {
  const out: string[] = [];
  for (let m = toMinutes(SLOT_START); m + SLOT_MINUTES <= toMinutes(SLOT_END); m += SLOT_MINUTES) out.push(fromMinutes(m));
  return out;
})();

export const slotEnd = (slot: string) => fromMinutes(toMinutes(slot) + SLOT_MINUTES);

export function bookingDates(now: Date = new Date()): string[] {
  const today = istDate(now);
  return Array.from({ length: BOOKING_WINDOW_DAYS }, (_, i) => addDays(today, i));
}

/** Size price after the package's offer discount. */
export function packagePrice(pkg: GroomingPackageDTO, pet: PetType, size: SizeKey): number {
  const base = pkg.prices[pet][size];
  const pct = Math.min(90, Math.max(0, pkg.discountPct ?? 0));
  return Math.round((base * (100 - pct)) / 100);
}

export function quote(catalog: GroomingCatalog, pet: PetType, size: SizeKey, pkgKey: PackageKey, addons: string[]) {
  const p = catalog.packages.find((x) => x.key === pkgKey);
  if (!p) throw new Error("Unknown package");
  const basePrice = p.prices[pet][size];
  const price = packagePrice(p, pet, size);
  const chosen = catalog.addons.filter((a) => addons.includes(a.key));
  const addonsTotal = chosen.reduce((s, a) => s + a.price, 0);
  return { packagePrice: price, basePrice, addonsTotal, total: price + addonsTotal, addons: chosen, pkg: p };
}
