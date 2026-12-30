import type { Metadata, Viewport } from "next";
import { Nunito, Nunito_Sans } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartToast, MobileCartBar } from "@/components/HeaderClient";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

const body = Nunito_Sans({ subsets: ["latin"], variable: "--f-body", display: "swap" });
const display = Nunito({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--f-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Animal Heart — Premium pet food & grooming, delivered same day", template: "%s | Animal Heart" },
  description:
    "Your neighbourhood pet store in Vasai Virar. Dog and cat food, treats, litter and care with same-day delivery and cash on delivery, plus grooming & spa at our Vasai West store.",
};

// Header/footer read categories and brands from the DB; refresh static pages every 5 minutes.
export const revalidate = 300;

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#7e1f2e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${body.variable} ${display.variable}`}>
      <body>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileCartBar />
          <BottomNav />
          <CartToast />
        </CartProvider>
      </body>
    </html>
  );
}
