"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CardProduct } from "@/lib/types";
import { useCart } from "@/lib/cart";

export function BuyBox({ p }: { p: CardProduct }) {
  const { add } = useCart();
  const router = useRouter();
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const v = p.variants[vi];
  const pct = v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;
  const line = { variantId: v.id, slug: p.slug, name: p.name, brand: p.brand, pack: v.pack, price: v.price, mrp: v.mrp, imageUrl: p.imageUrl };
  const max = Math.min(v.stock, 20);
  return (
    <>
      <div className="pdp__price">
        <b>₹{v.price.toLocaleString("en-IN")}</b>
        {v.mrp > v.price && <><s>MRP ₹{v.mrp.toLocaleString("en-IN")}</s><span className="pdp__off">{pct}% off</span></>}
      </div>
      <small className="pdp__tax">Inclusive of all taxes</small>
      <div>
        <span className="pdp__label">Pack size</span>
        <div className="packs">
          {p.variants.map((x, i) => {
            const off = x.mrp > x.price ? Math.round(((x.mrp - x.price) / x.mrp) * 100) : 0;
            return (
              <button key={x.id} aria-pressed={i === vi} onClick={() => { setVi(i); setQty(1); }}>
                {off > 0 && <span className="packs__off">{off}% off</span>}
                <b>{x.pack}</b>
                <span className="packs__price">₹{x.price.toLocaleString("en-IN")}</span>
                {off > 0 && <s>MRP ₹{x.mrp.toLocaleString("en-IN")}</s>}
              </button>
            );
          })}
        </div>
      </div>
      <p className={"stockline" + (v.stock <= 0 ? " is-out" : v.stock <= 5 ? " is-low" : "")}>
        {v.stock <= 0 ? "Out of stock" : v.stock <= 5 ? `Only ${v.stock} left` : "In stock · ready to pack"}
      </p>
      <div className="pdp__buy">
        <div className="qty" aria-label="Quantity">
          <button aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <span>{qty}</span>
          <button aria-label="Increase" onClick={() => setQty((q) => Math.min(max || 1, q + 1))}>+</button>
        </div>
        <button className="btn btn--primary" disabled={v.stock <= 0} onClick={() => add(line, qty)}>Add to cart</button>
        <button className="btn btn--accent" disabled={v.stock <= 0} onClick={() => { add(line, qty); router.push("/cart"); }}>Buy now</button>
      </div>
    </>
  );
}
