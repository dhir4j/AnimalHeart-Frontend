"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { ArrowIcon, ChevronIcon } from "./Icons";

export type RailTab = { key: string; label: string; href: string; items: CardProduct[] };

export function Rail({ items, tag }: { items: CardProduct[]; tag?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const sync = () => {
    const el = ref.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = 0;
    sync();
  }, [items]);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="railwrap">
      <button className="rail__nav rail__nav--prev" aria-label="Scroll back" disabled={edge.start} onClick={() => go(-1)}><ChevronIcon size={18} /></button>
      <div className="rail" ref={ref} onScroll={sync}>
        {items.map((p) => <ProductCard key={p.id} p={p} tag={tag} />)}
      </div>
      <button className="rail__nav rail__nav--next" aria-label="Scroll forward" disabled={edge.end} onClick={() => go(1)}><ChevronIcon size={18} /></button>
    </div>
  );
}

export function RailTabs({ title, eyebrow, tabs, tone, tag }: { title: string; eyebrow?: string; tabs: RailTab[]; tone?: string; tag?: string }) {
  const [k, setK] = useState(tabs[0]?.key);
  const tab = tabs.find((t) => t.key === k) ?? tabs[0];
  if (!tab) return null;
  return (
    <section className={"band" + (tone ? ` band--${tone}` : "")}>
      <div className="wrap">
        <div className="shead">
          <div>
            {eyebrow && <small className="eyebrow">{eyebrow}</small>}
            <h2>{title}</h2>
          </div>
          <Link href={tab.href} className="link-arrow">Shop all <ArrowIcon size={15} /></Link>
        </div>
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t.key} role="tab" aria-selected={t.key === tab.key} className={"tab" + (t.key === tab.key ? " is-on" : "")} onClick={() => setK(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div role="tabpanel"><Rail items={tab.items} tag={tag} /></div>
      </div>
    </section>
  );
}
