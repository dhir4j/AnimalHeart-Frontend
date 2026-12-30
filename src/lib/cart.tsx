"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  variantId: string;
  slug: string;
  name: string;
  brand: string;
  pack: string;
  price: number;
  mrp: number;
  imageUrl: string | null;
  qty: number;
};

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  pincode: string;
  setPincode: (p: string) => void;
  toast: string | null;
};

const KEY = "ah:cart";
const PIN_KEY = "ah:pincode";
const MAX_QTY = 20;
const CartCtx = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [pincode, setPin] = useState("");
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLines(JSON.parse(localStorage.getItem(KEY) || "[]"));
      setPin(localStorage.getItem(PIN_KEY) || "");
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => l.variantId === line.variantId);
      if (i < 0) return [...ls, { ...line, qty: Math.min(qty, MAX_QTY) }];
      const next = [...ls];
      next[i] = { ...next[i], ...line, qty: Math.min(next[i].qty + qty, MAX_QTY) };
      return next;
    });
    setToast(`${line.name} added to cart`);
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.variantId !== variantId) : ls.map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(qty, MAX_QTY) } : l))));
  }, []);

  const remove = useCallback((variantId: string) => setLines((ls) => ls.filter((l) => l.variantId !== variantId)), []);
  const clear = useCallback(() => setLines([]), []);
  const setPincode = useCallback((p: string) => {
    setPin(p);
    try {
      localStorage.setItem(PIN_KEY, p);
    } catch {}
  }, []);

  const value = useMemo<Cart>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
      ready,
      add,
      setQty,
      remove,
      clear,
      pincode,
      setPincode,
      toast,
    }),
    [lines, ready, add, setQty, remove, clear, pincode, setPincode, toast],
  );

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
