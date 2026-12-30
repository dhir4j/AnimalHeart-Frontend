"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { CatIcon, DogIcon, HomeIcon, ScissorsIcon, UserIcon } from "./Icons";

type Tab = "home" | "dogs" | "cats" | "grooming" | "account" | null;

function useActiveTab(): Tab {
  const path = usePathname();
  const pet = useSearchParams().get("pet");
  if (path === "/") return "home";
  if (path.startsWith("/grooming")) return "grooming";
  if (["/account", "/login", "/signup", "/track", "/order"].some((p) => path.startsWith(p))) return "account";
  if (path.startsWith("/shop") && pet === "dog") return "dogs";
  if (path.startsWith("/shop") && pet === "cat") return "cats";
  return null;
}

function Inner() {
  const active = useActiveTab();
  const tabs = [
    { key: "home", href: "/", label: "Home", icon: <HomeIcon size={22} /> },
    { key: "dogs", href: "/shop?pet=dog", label: "Dogs", icon: <DogIcon size={22} /> },
    { key: "cats", href: "/shop?pet=cat", label: "Cats", icon: <CatIcon size={22} /> },
    { key: "grooming", href: "/grooming", label: "Grooming", icon: <ScissorsIcon size={22} /> },
    // /account sends signed-out visitors to log in, then back.
    { key: "account", href: "/account", label: "Account", icon: <UserIcon size={22} /> },
  ] as const;
  return (
    <nav className="bnav" aria-label="Main">
      {tabs.map((t) => (
        <Link key={t.key} href={t.href} className={"bnav__a" + (active === t.key ? " is-on" : "")} aria-current={active === t.key ? "page" : undefined}>
          <span className="bnav__ico">{t.icon}</span>
          <span>{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}

/** Phone tab bar: Home · Dogs · Cats · Grooming · Account. */
export function BottomNav() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}

/** Marks <html data-scrolled> once the page scrolls, so the phone header can fold its chip row. */
export function ScrollFlag() {
  useEffect(() => {
    const el = document.documentElement;
    const on = () => { if (window.scrollY > 120) el.dataset.scrolled = ""; else delete el.dataset.scrolled; };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return null;
}
