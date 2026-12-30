"use client";

import Link from "next/link";
import Image from "next/image";
import { CUTOFF_LABEL, STORE, deliveryFee } from "@/lib/shared";
import { ArrowIcon, CartIcon, CheckIcon, TruckIcon } from "@/components/Icons";
import { useCart } from "@/lib/cart";

export default function CartPage() {
  const { lines, subtotal, setQty, remove, ready, count } = useCart();
  const left = STORE.freeDeliveryAbove - subtotal;
  const fee = deliveryFee(subtotal);
  if (!ready) return <div className="wrap" style={{ minHeight: 400 }} />;
  return (
    <div className="wrap">
      <div className="phead" style={{ paddingTop: 30 }}><h1>Your cart</h1>{count > 0 && <p>{count} item{count > 1 ? "s" : ""}</p>}</div>
      {!lines.length ? (
        <div className="empty" style={{ marginBottom: 40 }}>
          <span className="empty__ico"><CartIcon size={28} /></span>
          <b>Your cart is empty.</b>
          <p>Fill your pet&apos;s bowl. Order before {CUTOFF_LABEL} and it arrives today.</p>
          <Link href="/shop" className="btn btn--primary">Start shopping <ArrowIcon size={15} /></Link>
        </div>
      ) : (
        <div className="cartpage">
          <div className="card">
            {lines.map((l) => (
              <div className="cline" key={l.variantId}>
                <Link href={`/product/${l.slug}`} className="cline__img">{l.imageUrl && <Image src={l.imageUrl} alt="" fill sizes="72px" />}</Link>
                <div>
                  <small>{l.brand}</small>
                  <Link href={`/product/${l.slug}`} className="cline__name">{l.name}</Link>
                  <small>{l.pack} · ₹{l.price.toLocaleString("en-IN")} each</small>
                </div>
                <div className="cline__right">
                  <div className="qty qty--sm">
                    <button aria-label="Decrease" onClick={() => setQty(l.variantId, l.qty - 1)}>−</button>
                    <span>{l.qty}</span>
                    <button aria-label="Increase" onClick={() => setQty(l.variantId, l.qty + 1)}>+</button>
                  </div>
                  <b>₹{(l.qty * l.price).toLocaleString("en-IN")}</b>
                  <button className="linkbtn" onClick={() => remove(l.variantId)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
          <aside className="card summary">
            <h2>Order summary</h2>
            <div className="sumrow"><span>Subtotal</span><b>₹{subtotal.toLocaleString("en-IN")}</b></div>
            <div className="sumrow"><span>Delivery</span><span>{fee === 0 ? "Free" : `₹${fee}`}</span></div>
            {left > 0 ? (
              <div className="freebar">Add ₹{left.toLocaleString("en-IN")} more for free delivery<i><b style={{ width: `${Math.min(100, (subtotal / STORE.freeDeliveryAbove) * 100)}%` }} /></i></div>
            ) : (
              <div className="freebar row"><CheckIcon size={16} /> You&apos;ve unlocked free delivery</div>
            )}
            <div className="sumrow sumrow--total"><span>Total</span><span>₹{(subtotal + fee).toLocaleString("en-IN")}</span></div>
            <Link href="/checkout" className="btn btn--primary btn--block btn--lg" style={{ marginTop: 14 }}>Checkout <ArrowIcon size={16} /></Link>
            <p className="deliv-note"><TruckIcon size={16} /> Same-day delivery on orders placed before {CUTOFF_LABEL}. Cash on delivery; online payment coming soon.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
