// Response shapes of the Flask storefront API (web/backend/API.md). Types only, safe to import anywhere.
import type { GroomingAddonDTO, GroomingCatalog, GroomingPackageDTO, HistoryEntry } from "@/lib/shared";

/** Listing card (plain JSON so it can cross into client components). */
export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  pet: string;
  imageUrl: string | null;
  category: string;
  variants: { id: string; pack: string; price: number; mrp: number; stock: number }[];
  rating?: { avg: number; count: number };
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  pet: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  _count: { products: number };
};

export type BrandCount = { brand: string; count: number };
export type Budget = { key: string; label: string; max: number; blurb: string };
export type SortOption = { key: string; label: string };
export type RatingSummary = { avg: number; count: number; dist: Record<string, number> };

export type Customer = {
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  landmark: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
};

export type OnlinePayments = { enabled: boolean; mode: "test" | "live" | null };

export type NavData = { categories: Category[]; dogBrands: BrandCount[]; catBrands: BrandCount[]; customer: { name: string; phone: string } | null };

export type RailTab = { key: string; label: string; href: string; items: CardProduct[] };

export type HomeData = {
  categories: Category[];
  categoryShowcase: Record<string, string[]>;
  brands: BrandCount[];
  brandShowcase: { brand: string; count: number; pets: ("dog" | "cat")[]; from: number; image: string | null }[];
  budgets: (Budget & { count: number; images: string[] })[];
  grooming: GroomingCatalog;
  groomingFromPrice: number | null;
  groomingOffer: GroomingPackageDTO | null;
  brandTabs: RailTab[];
  categoryTabs: RailTab[];
  deals: CardProduct[];
};

export type ShopData = {
  total: number;
  page: number;
  pages: number;
  items: CardProduct[];
  categories: Category[];
  brands: BrandCount[];
  budgets: Budget[];
  sorts: SortOption[];
};

export type ProductReview = { id: string; rating: number; title: string | null; body: string; verified: boolean; author: string; createdAt: string };

export type ProductData = {
  product: CardProduct & {
    categoryId: string;
    categorySlug: string;
    featured: boolean;
    description: string | null;
    descriptionText: string;
    additionalInfo: { label: string; value: string }[];
    manufacturer: string | null;
    manufacturerText: string;
  };
  images: { url: string; alt: string | null }[];
  infoRows: { label: string; value: string }[];
  rating: RatingSummary;
  reviews: ProductReview[];
  related: CardProduct[];
  viewer: {
    loggedIn: boolean;
    myReview: { id: string; rating: number; title: string | null; body: string; verified: boolean; status: string } | null;
  };
  policies: { shipping: string[]; cancellation: string[]; trustBadges: { key: string; title: string; note: string }[] };
};

export type SlotDay = { date: string; closed: boolean; slots: { slot: string; available: boolean; blocked: boolean }[] };

export type GroomingReviewItem = { id: string; rating: number; body: string | null; author: string; packageName: string; petType: string; createdAt: string };

export type GroomingData = {
  days: SlotDay[];
  catalog: GroomingCatalog;
  customer: Customer | null;
  onlinePayments: OnlinePayments;
  reviews: { summary: RatingSummary; items: GroomingReviewItem[] };
};

export type BookingAddon = Pick<GroomingAddonDTO, "key" | "name" | "price">;

export type BookingReceipt = {
  code: string;
  petType: "dog" | "cat";
  size: "S" | "M" | "L";
  sizeName: string;
  petName: string | null;
  packageKey: string;
  packageName: string;
  packagePrice: number;
  addons: BookingAddon[];
  addonsTotal: number;
  total: number;
  date: string;
  slot: string;
  slotEnd: string;
  dateLabel: string;
  timeLabel: string;
  status: string;
  statusLabel: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
};

export type BookingRow = Omit<BookingReceipt, "sizeName"> & {
  id: string;
  review: { rating: number; body: string | null; status: string } | null;
  canReview: boolean;
};

export type AccountData = {
  customer: Customer & { id: string; createdAt: string };
  orders: { id: string; code: string; createdAt: string; itemCount: number; status: string; statusLabel: string; total: number; paymentMethod: string; paymentStatus: string }[];
  upcomingBookings: BookingRow[];
  pastBookings: BookingRow[];
};

export type OrderReceipt = {
  code: string;
  firstName: string;
  status: string;
  statusLabel: string;
  zone: string | null;
  sameDay: boolean;
  hasPin: boolean;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  items: { id: string; name: string; brand: string; pack: string; qty: number; price: number; mrp: number; imageUrl: string | null }[];
};

export type TrackResult = {
  code: string;
  status: string;
  history: HistoryEntry[];
  createdAt: string;
  zone: string | null;
  total: number;
  subtotal: number;
  deliveryFee: number;
  paymentMethod: string;
  paymentStatus: string;
  items: { name: string; pack: string; qty: number; price: number; imageUrl: string | null }[];
};

export type CheckoutData = { loggedIn: boolean; phone: string | null; customer: Customer | null; onlinePayments: OnlinePayments };

export type ConfigData = {
  demoLogin: { phone: string; code: string } | null;
  onlinePayments: OnlinePayments;
};
