"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ORDER_FLOW, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, STORE, type HistoryEntry, type OrderStatus } from "@/lib/shared";
import { CheckIcon, CloseIcon } from "@/components/Icons";

type Tracked = {
  code: string;
  status: OrderStatus;
  history: HistoryEntry[];
  total: number;
  zone: string;
  paymentMethod: string;
  paymentStatus: string;
  items: { name: string; pack: string; qty: number; price: number; imageUrl: string | null }[];
};

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function TrackForm() {
  const sp = useSearchParams();
  const [code, setCode] = useState(sp.get("code") ?? "");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [o, setO] = useState<Tracked | null>(null);
  const [busy, setBusy] = useState(false);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const res = await fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, phone }) });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setO(null);
      setErr(data.error);
    } else setO(data);
  }

  const cancelled = o?.status === "CANCELLED";
  const reached = o ? ORDER_FLOW.indexOf(o.status as (typeof ORDER_FLOW)[number]) : -1;
  const at = (s: string) => o?.history.find((h) => h.status === s)?.at;

  return (
    <>
      <form className="card" onSubmit={go}>
        <div className="fields2">
          <div className="field"><label htmlFor="c">Order number</label><input id="c" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="AH-100001" /></div>
          <div className="field"><label htmlFor="ph">Mobile number</label><input id="ph" required inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn--primary" disabled={busy}>{busy ? "Looking…" : "Track order"}</button>
      </form>
      {o && (
        <section className="card" style={{ marginBottom: 40 }}>
          <h2>{o.code} · {ORDER_STATUS_LABEL[o.status]}</h2>
          <ol className="timeline">
            {cancelled ? (
              <>
                <li className="is-done"><span className="timeline__dot"><CheckIcon size={16} /></span><div><b>Placed</b><small>{at("PLACED") && when(at("PLACED")!)}</small></div></li>
                <li className="is-cancel"><span className="timeline__dot"><CloseIcon size={14} /></span><div><b>Cancelled</b><small>{at("CANCELLED") && when(at("CANCELLED")!)} · Call {STORE.phone} for help</small></div></li>
              </>
            ) : (
              ORDER_FLOW.map((s, i) => (
                <li key={s} className={i <= reached ? "is-done" : ""}>
                  <span className="timeline__dot">{i <= reached && <CheckIcon size={16} />}</span>
                  <div><b>{ORDER_STATUS_LABEL[s]}</b><small>{at(s) ? when(at(s)!) : i === reached + 1 ? "Up next" : ""}</small></div>
                </li>
              ))
            )}
          </ol>
          {o.items.map((i, k) => (
            <div key={k} className="cline">
              <span className="cline__img">{i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="72px" />}</span>
              <div><span className="cline__name">{i.name}</span><small>{i.pack} × {i.qty}</small></div>
              <b>₹{(i.price * i.qty).toLocaleString("en-IN")}</b>
            </div>
          ))}
          <div className="sumrow sumrow--total"><span>Total · {o.paymentMethod === "ONLINE" ? "Online" : "Cash on delivery"} ({PAYMENT_STATUS_LABEL[o.paymentStatus]})</span><span>₹{o.total.toLocaleString("en-IN")}</span></div>
        </section>
      )}
    </>
  );
}
