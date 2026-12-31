"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { STORE, ZONES, deliveryFee, deliveryPromise, zoneFor } from "@/lib/shared";
import { PincodeField } from "./PincodeField";
import { useCart } from "@/lib/cart";
import { ArrowIcon, BoxIcon, CartIcon, CheckIcon, CloseIcon, MenuIcon, PinIcon, ScissorsIcon, SearchIcon, UserIcon } from "./Icons";

export type HeaderAccount = { name: string } | null;

function SearchInner({ compact }: { compact?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);
  return (
    <form
      role="search"
      className={"search" + (compact ? " search--sm" : "")}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
      }}
    >
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food, treats, litter or brands" aria-label="Search products" />
      <button aria-label="Search"><SearchIcon size={18} /></button>
    </form>
  );
}

export function SearchBox({ compact }: { compact?: boolean }) {
  return (
    <Suspense fallback={<div className={"search" + (compact ? " search--sm" : "")} />}>
      <SearchInner compact={compact} />
    </Suspense>
  );
}

export function PincodeChip() {
  const { pincode, setPincode } = useCart();
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState("");
  const zone = pincode ? zoneFor(pincode) : undefined;
  // Esc closes; on phones the popover is a bottom sheet with a backdrop.
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (
    <div className="pinchip">
      <button className="pinchip__btn" onClick={() => { setChecked(""); setOpen((o) => !o); }} aria-expanded={open} aria-label={pincode ? `Deliver to ${pincode}. Change pincode` : "Choose delivery pincode"}>
        <PinIcon size={18} />
        <span>
          <small>Deliver to</small>
          <b>{pincode ? (zone ? `${zone.name} ${pincode}` : `${pincode} · not served`) : "Select area"}</b>
        </span>
      </button>
      {open && (
        <>
          <button className="pinchip__scrim" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="pinchip__pop" role="dialog" aria-label="Delivery pincode">
            <div className="pinchip__head">
              <b>Where should we deliver?</b>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close"><CloseIcon size={18} /></button>
            </div>
            <p className="pinchip__sub">Same-day delivery across {ZONES.map((z) => z.name).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
            <PincodeField id="pin-hdr" initial={pincode} autoFocus onCheck={(p) => { setChecked(p); setPincode(p); }} />
            {checked && <PinResult pincode={checked} />}
            {checked && zoneFor(checked) && <button type="button" className="btn btn--primary btn--block" onClick={() => setOpen(false)}>Continue shopping</button>}
          </div>
        </>
      )}
    </div>
  );
}

export function PinResult({ pincode }: { pincode: string }) {
  const z = zoneFor(pincode);
  const promise = deliveryPromise();
  return z ? (
    <p className="pinres pinres--ok">
      <CheckIcon size={16} />
      <span>
        We deliver to {z.name}. Order now and it arrives {promise.sameDay ? "today" : "tomorrow"}. Free above ₹{STORE.freeDeliveryAbove.toLocaleString("en-IN")}, otherwise ₹{deliveryFee(0, z)}.
      </span>
    </p>
  ) : (
    <p className="pinres pinres--no">
      <CloseIcon size={16} />
      <span>We don&apos;t deliver to {pincode} yet. We serve Vasai, Virar, Nallasopara and Naigaon.</span>
    </p>
  );
}

export function HeaderActions({ account }: { account: HeaderAccount }) {
  const { count, ready } = useCart();
  return (
    <div className="hactions">
      <PincodeChip />
      <Link href={account ? "/account" : "/login"} className="hact hact--acct" aria-label={account ? `Your account, ${account.name}` : "Log in"}>
        {account ? <span className="avatar" aria-hidden="true">{account.name[0]?.toUpperCase()}</span> : <UserIcon size={20} />}
        <span className="hide-md">{account ? account.name : "Log in"}</span>
      </Link>
      <Link href="/track" className="hact hide-sm">
        <BoxIcon size={20} />
        <span className="hide-md">Track order</span>
      </Link>
      <Link href="/cart" className="hact hact--cart" aria-label={`Cart, ${count} items`}>
        <CartIcon size={22} />
        <span className="hide-sm">Cart</span>
        {ready && count > 0 && <i className="badge">{count}</i>}
      </Link>
    </div>
  );
}

export function MobileMenu({ nav, account }: { nav: { href: string; label: string; count: number }[]; account: HeaderAccount }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  return (
    <>
      <button className="menubtn" aria-label="Open menu" onClick={() => setOpen(true)}>
        <MenuIcon size={22} />
      </button>
      {open && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={() => setOpen(false)}>
          <div className="drawer__panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer__head">
              <b>Animal Heart</b>
              <button aria-label="Close menu" onClick={() => setOpen(false)}><CloseIcon /></button>
            </div>
            <Link href={account ? "/account" : "/login"} className="drawer__acct">
              <UserIcon size={18} />
              <span>{account ? <>Hi {account.name} <small>Orders, bookings &amp; profile</small></> : <>Log in or sign up <small>Track orders and rate your visits</small></>}</span>
              <ArrowIcon size={16} />
            </Link>
            <Link href="/grooming" className="drawer__hot"><span>Book grooming &amp; spa</span><ScissorsIcon size={18} /></Link>
            <p className="drawer__label">Shop by pet</p>
            <Link href="/shop?pet=dog" className="drawer__a">Dogs<ArrowIcon size={16} /></Link>
            <Link href="/shop?pet=cat" className="drawer__a">Cats<ArrowIcon size={16} /></Link>
            <p className="drawer__label">Categories</p>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="drawer__a">{n.label}<small>{n.count}</small></Link>
            ))}
            <Link href="/shop?sort=discount" className="drawer__a">Offers<ArrowIcon size={16} /></Link>
            <p className="drawer__label">Help</p>
            <Link href="/track" className="drawer__a">Track my order</Link>
            <Link href="/about" className="drawer__a">Our story</Link>
            <Link href="/return-refund-policy" className="drawer__a">Returns &amp; refunds</Link>
            <a href={STORE.phoneHref} className="drawer__a">Call {STORE.phone}</a>
          </div>
        </div>
      )}
    </>
  );
}

export function CartToast() {
  const { toast } = useCart();
  return toast ? (
    <div className="toast" role="status">
      <CheckIcon size={16} />
      <span>{toast}</span>
      <Link href="/cart">View cart</Link>
    </div>
  ) : null;
}

export function MobileCartBar() {
  const { count, subtotal, ready } = useCart();
  const path = usePathname();
  if (!ready || !count || path.startsWith("/cart") || path.startsWith("/checkout")) return null;
  const left = Math.max(0, STORE.freeDeliveryAbove - subtotal);
  return (
    <Link href="/cart" className="mcart" aria-label={`View cart: ${count} item${count > 1 ? "s" : ""}, ₹${subtotal.toLocaleString("en-IN")}`}>
      <span className="mcart__bag"><CartIcon size={20} /><i>{count}</i></span>
      <span className="mcart__info">
        <b>₹{subtotal.toLocaleString("en-IN")} <small>· {count} item{count > 1 ? "s" : ""}</small></b>
        <small className={left > 0 ? "" : "is-free"}>{left > 0 ? `₹${left.toLocaleString("en-IN")} more for free delivery` : "Free delivery unlocked"}</small>
        <span className="mcart__bar"><i style={{ width: `${Math.min(100, (subtotal / STORE.freeDeliveryAbove) * 100)}%` }} /></span>
      </span>
      <span className="mcart__btn">View cart <ArrowIcon size={15} /></span>
    </Link>
  );
}

/** Desktop mega menu: a click on any link inside a Dog/Cat panel closes it. The panel opens on :hover /
 *  :focus-within, so after a click it would stay open (cursor still over it, focus still on the link).
 *  We blur the link and mark the item closed until the pointer leaves it. */
export function MegaNavCloser() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".mnav");
    if (!nav) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      const item = a?.closest<HTMLElement>(".mnav__item");
      if (!a || !item || !item.querySelector(".mnav__panel")) return;
      item.dataset.closed = "1";
      a.blur();
      const reopen = () => { delete item.dataset.closed; item.removeEventListener("mouseleave", reopen); };
      item.addEventListener("mouseleave", reopen);
    };
    nav.addEventListener("click", onClick);
    return () => nav.removeEventListener("click", onClick);
  }, []);
  return null;
}
