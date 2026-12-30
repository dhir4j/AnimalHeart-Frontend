"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CUTOFF_LABEL, STORE, deliveryFee, deliveryPromise, zoneFor } from "@/lib/shared";
import { CardIcon, CartIcon, CashIcon, CheckIcon, CloseIcon, TruckIcon } from "@/components/Icons";
import { useCart } from "@/lib/cart";
import { payOnline } from "@/lib/razorpay";
import { LocationPin } from "@/components/map/LocationPin";
import type { LatLng } from "@/components/map/MapCanvas";

/** Only rendered for signed-in customers (see page.tsx); the phone is the account's. online = Razorpay keys are set. */
export function CheckoutForm({ phone, online }: { phone: string; online: boolean }) {
  const { lines, subtotal, ready, clear, pincode: savedPin, setPincode } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ customerName: "", phone, email: "", address: "", landmark: "", pincode: "", notes: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [saveAddr, setSaveAddr] = useState(true);
  const [pin, setPin] = useState<LatLng | null>(null);
  const [pay, setPay] = useState<"COD" | "ONLINE">("COD");

  useEffect(() => {
    if (savedPin) setF((x) => (x.pincode ? x : { ...x, pincode: savedPin }));
  }, [savedPin]);

  // Signed-in customers get their saved details prefilled (still editable).
  useEffect(() => {
    let off = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then(({ customer: c }) => {
        if (off || !c) return;
        setF((x) => ({
          ...x,
          customerName: x.customerName || c.name || "",
          email: x.email || c.email || "",
          address: x.address || c.address || "",
          landmark: x.landmark || c.landmark || "",
          pincode: c.pincode || x.pincode,
        }));
        if (c.lat != null && c.lng != null) setPin((p) => p ?? { lat: c.lat, lng: c.lng });
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  if (!ready) return <div className="wrap" style={{ minHeight: 400 }} />;
  if (!lines.length && !placed)
    return (
      <div className="wrap">
        <div className="empty" style={{ margin: "40px 0" }}><span className="empty__ico"><CartIcon size={28} /></span><b>Your cart is empty.</b><Link href="/shop" className="btn btn--primary">Start shopping</Link></div>
      </div>
    );

  const zone = f.pincode.length === 6 ? zoneFor(f.pincode) : undefined;
  const fee = deliveryFee(subtotal, zone);
  const promise = deliveryPromise();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const body = { ...f, lat: pin?.lat ?? null, lng: pin?.lng ?? null, items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })) };
    try {
      let code: string;
      if (pay === "ONLINE") {
        // Razorpay Checkout opens over the page; the order is created once the payment is verified.
        const r = await payOnline({ kind: "order", ...body });
        if (!r.ok) {
          if (r.login) return window.location.assign("/login?next=/checkout");
          throw new Error(r.message);
        }
        code = r.code;
      } else {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...body, paymentMethod: "COD" }),
        });
        const data = await res.json();
        if (res.status === 401) {
          window.location.assign("/login?next=/checkout");
          return;
        }
        if (!res.ok) throw new Error(data.error || "Could not place the order.");
        code = data.code;
      }
      if (saveAddr) {
        await fetch("/api/account/profile", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ address: f.address, landmark: f.landmark, pincode: f.pincode, lat: pin?.lat ?? null, lng: pin?.lng ?? null }),
        }).catch(() => {});
      }
      setPlaced(true);
      setPincode(f.pincode);
      clear();
      router.push(`/order/${code}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <nav className="crumbs"><Link href="/cart">Cart</Link> / <span>Checkout</span></nav>
      <div className="phead"><h1>Checkout</h1></div>
      <form className="cartpage" onSubmit={submit}>
        <div>
          <section className="card">
            <h2>Delivery details</h2>
            <div className="fields2">
              <div className="field"><label htmlFor="n">Full name</label><input id="n" required value={f.customerName} onChange={set("customerName")} autoComplete="name" /></div>
              <div className="field"><label htmlFor="p">Mobile number</label><input id="p" value={`+91 ${f.phone}`} readOnly aria-readonly="true" /><span className="field__hint" style={{ color: "var(--muted)" }}>From your account</span></div>
            </div>
            <div className="field"><label htmlFor="a">Address</label><textarea id="a" required rows={2} value={f.address} onChange={set("address")} autoComplete="street-address" placeholder="Flat / house no., building, street, area" /></div>
            <div className="fields2">
              <div className="field"><label htmlFor="l">Landmark <small>(optional)</small></label><input id="l" value={f.landmark} onChange={set("landmark")} /></div>
              <div className="field">
                <label htmlFor="pin">Pincode</label>
                <input id="pin" required inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, "") })} autoComplete="postal-code" />
                {f.pincode.length === 6 && (
                  <span className="field__hint" style={{ color: zone ? "var(--ok)" : "var(--bad)" }}>
                    {zone ? <><CheckIcon size={14} /> {zone.name} · {promise.label.toLowerCase()}</> : <><CloseIcon size={14} /> We don&apos;t deliver here yet (Vasai, Virar, Nallasopara, Naigaon only).</>}
                  </span>
                )}
              </div>
            </div>
            <LocationPin value={pin} onChange={setPin} onAddress={(a) => a.pincode && setF((x) => (x.pincode ? x : { ...x, pincode: a.pincode! }))} />
            <div className="fields2">
              <div className="field"><label htmlFor="em">Email <small>(optional)</small></label><input id="em" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
              <div className="field"><label htmlFor="no">Delivery note <small>(optional)</small></label><input id="no" value={f.notes} onChange={set("notes")} placeholder="e.g. call before arriving" /></div>
            </div>
            <label className="field__hint" style={{ gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} /> Save this address to my account
            </label>
          </section>
          <section className="card">
            <h2>Payment</h2>
            <div className="paym" role="radiogroup" aria-label="Payment method">
              <label className={pay === "COD" ? "is-on" : ""}>
                <input type="radio" name="pay" checked={pay === "COD"} onChange={() => setPay("COD")} />
                <span><b>Cash on delivery</b><small>Pay by cash or UPI when your order arrives</small></span>
                <CashIcon size={22} />
              </label>
              {online ? (
                <label className={pay === "ONLINE" ? "is-on" : ""}>
                  <input type="radio" name="pay" checked={pay === "ONLINE"} onChange={() => setPay("ONLINE")} />
                  <span><b>Pay online</b><small>UPI, cards, netbanking & wallets · secured by Razorpay</small></span>
                  <CardIcon size={22} />
                </label>
              ) : (
                <label className="is-off" aria-disabled="true">
                  <input type="radio" name="pay" disabled />
                  <span><b>Pay online</b><small>UPI, cards & netbanking</small></span>
                  <span className="soon">Coming soon</span>
                </label>
              )}
            </div>
          </section>
        </div>
        <aside className="card summary">
          <h2>Your order</h2>
          {lines.map((l) => (
            <div key={l.variantId} className="cline" style={{ gridTemplateColumns: "48px 1fr auto", padding: "8px 0" }}>
              <span className="cline__img" style={{ width: 48, height: 48 }}>{l.imageUrl && <Image src={l.imageUrl} alt="" fill sizes="48px" />}</span>
              <div><span className="cline__name" style={{ fontSize: 13.5 }}>{l.name}</span><small>{l.pack} × {l.qty}</small></div>
              <b style={{ fontSize: 14 }}>₹{(l.qty * l.price).toLocaleString("en-IN")}</b>
            </div>
          ))}
          <div className="sumrow" style={{ marginTop: 8 }}><span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
          <div className="sumrow"><span>Delivery</span><span>{fee === 0 ? "Free" : `₹${fee}`}</span></div>
          {fee > 0 && <div className="freebar">Add ₹{(STORE.freeDeliveryAbove - subtotal).toLocaleString("en-IN")} more for free delivery</div>}
          <div className="sumrow sumrow--total"><span>{pay === "ONLINE" ? "To pay now" : "To pay on delivery"}</span><span>₹{(subtotal + fee).toLocaleString("en-IN")}</span></div>
          {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}
          <button className="btn btn--primary btn--block btn--lg" style={{ marginTop: 14 }} disabled={busy || !zone}>{busy ? (pay === "ONLINE" ? "Opening payment…" : "Placing order…") : pay === "ONLINE" ? `Pay ₹${(subtotal + fee).toLocaleString("en-IN")} securely` : "Place order · Cash on delivery"}</button>
          <p className="deliv-note"><TruckIcon size={16} /> {promise.sameDay ? "Order now and it arrives today." : `Orders after ${CUTOFF_LABEL} arrive tomorrow.`}</p>
          <p className="note">By placing this order you agree to our <Link href="/return-refund-policy">returns policy</Link>.</p>
        </aside>
      </form>
    </div>
  );
}
