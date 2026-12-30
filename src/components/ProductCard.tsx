"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { CardProduct } from "@/lib/types";
import { useCart } from "@/lib/cart";
import { CartIcon, PawIcon } from "./Icons";
import { Stars } from "./Stars";

const off = (price: number, mrp: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
const MAX_PILLS = 3;

export function ProductCard({ p, tag }: { p: CardProduct; tag?: string }) {
  const { add } = useCart();
  const [vi, setVi] = useState(0);
  const v = p.variants[vi] ?? p.variants[0];
  if (!v) return null;
  const pct = off(v.price, v.mrp);
  const out = v.stock <= 0;
  return (
    <article className="pcard">
      <div className="pcard__flags">
        {tag && <span className="flag flag--tag">{tag}</span>}
        {pct > 0 && <span className="flag flag--off">{pct}% off</span>}
        {!out && v.stock <= 5 && <span className="flag flag--low">Only {v.stock} left</span>}
      </div>
      <Link href={`/product/${p.slug}`} className="pcard__img" aria-label={p.name}>
        {p.imageUrl ? <Image src={p.imageUrl} alt="" fill sizes="(max-width: 640px) 50vw, 260px" /> : <span className="pcard__noimg"><PawIcon size={48} /></span>}
      </Link>
      <div className="pcard__body">
        <small className="pcard__brand">{p.brand}</small>
        <Link href={`/product/${p.slug}`} className="pcard__name">{p.name}</Link>
        {p.rating && p.rating.count > 0 && (
          <span className="pcard__rating"><Stars value={p.rating.avg} size={13} /> <b>{p.rating.avg.toFixed(1)}</b> <small>({p.rating.count})</small></span>
        )}
        <div className="pcard__packs" role="group" aria-label="Pack size">
          {p.variants.slice(0, MAX_PILLS).map((x, i) => (
            <button key={x.id} type="button" className="packpill" aria-pressed={i === vi} onClick={() => setVi(i)}>{x.pack}</button>
          ))}
          {p.variants.length > MAX_PILLS && <Link href={`/product/${p.slug}`} className="pcard__more">+{p.variants.length - MAX_PILLS} more</Link>}
        </div>
        <div className="pcard__foot">
          <div className="price">
            <b>₹{v.price.toLocaleString("en-IN")}</b>
            {v.mrp > v.price ? <s>₹{v.mrp.toLocaleString("en-IN")}</s> : <s style={{ visibility: "hidden" }}>-</s>}
          </div>
          <button
            className="addbtn"
            disabled={out}
            onClick={() => add({ variantId: v.id, slug: p.slug, name: p.name, brand: p.brand, pack: v.pack, price: v.price, mrp: v.mrp, imageUrl: p.imageUrl })}
          >
            {out ? "Sold out" : <><CartIcon size={15} /> Add</>}
          </button>
        </div>
      </div>
    </article>
  );
}
