"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zoneFor } from "@/lib/shared";
import { LocationPin } from "@/components/map/LocationPin";
import type { LatLng } from "@/components/map/MapCanvas";

async function save(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not save. Please try again.");
}

function useSaver() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function run(url: string, body: unknown, ok = "Saved") {
    setBusy(true);
    setMsg(null);
    try {
      await save(url, body);
      setMsg({ ok: true, text: ok });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }
  return { busy, msg, run };
}

const Msg = ({ m }: { m: { ok: boolean; text: string } | null }) =>
  m ? <p className={m.ok ? "acct__ok" : "err"} role="status">{m.text}</p> : null;

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string | null }) {
  const [f, setF] = useState({ name, email: email ?? "" });
  const s = useSaver();
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run("/api/account/profile", f, "Profile saved"); }}>
      <div className="field"><label htmlFor="pn">Name</label><input id="pn" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div>
      <div className="field"><label htmlFor="pp">Mobile number</label><input id="pp" value={`+91 ${phone}`} readOnly disabled /></div>
      <div className="field"><label htmlFor="pe">Email <small>(optional)</small></label><input id="pe" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
      <Msg m={s.msg} />
      <button className="btn btn--primary btn--sm" disabled={s.busy}>{s.busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

export function AddressForm({ address, landmark, pincode, lat, lng }: { address: string | null; landmark: string | null; pincode: string | null; lat?: number | null; lng?: number | null }) {
  const [f, setF] = useState({ address: address ?? "", landmark: landmark ?? "", pincode: pincode ?? "" });
  const [pin, setPin] = useState<LatLng | null>(lat != null && lng != null ? { lat, lng } : null);
  const s = useSaver();
  const zone = f.pincode.length === 6 ? zoneFor(f.pincode) : undefined;
  return (
    <form onSubmit={(e) => { e.preventDefault(); s.run("/api/account/profile", { ...f, lat: pin?.lat ?? null, lng: pin?.lng ?? null }, "Address saved"); }}>
      <div className="field"><label htmlFor="aa">Address</label><textarea id="aa" rows={2} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} autoComplete="street-address" placeholder="Flat / house no., building, street, area" /></div>
      <div className="fields2">
        <div className="field"><label htmlFor="al">Landmark <small>(optional)</small></label><input id="al" value={f.landmark} onChange={(e) => setF({ ...f, landmark: e.target.value })} /></div>
        <div className="field">
          <label htmlFor="ap">Pincode</label>
          <input id="ap" inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, "") })} autoComplete="postal-code" />
          {f.pincode.length === 6 && (
            <span className="field__hint" style={{ color: zone ? "var(--ok)" : "var(--bad)" }}>
              {zone ? `We deliver to ${zone.name}, same day` : "We don't deliver here yet"}
            </span>
          )}
        </div>
      </div>
      <LocationPin value={pin} onChange={setPin} onAddress={(a) => a.pincode && setF((x) => (x.pincode ? x : { ...x, pincode: a.pincode! }))} />
      <Msg m={s.msg} />
      <button className="btn btn--primary btn--sm" disabled={s.busy}>{s.busy ? "Saving…" : "Save address"}</button>
    </form>
  );
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${value} out of 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={i <= Math.round(value) ? "is-on" : ""}>
          <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
        </svg>
      ))}
    </span>
  );
}

export function RateVisit({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const s = useSaver();
  if (!open) return <button type="button" className="btn btn--outline btn--sm" onClick={() => setOpen(true)}>Rate your visit</button>;
  return (
    <form className="rate" onSubmit={(e) => { e.preventDefault(); if (rating) s.run("/api/reviews/grooming", { bookingId, rating, body }, "Thanks for your review"); }}>
      <div className="rate__stars" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} className={i <= (hover || rating) ? "is-on" : ""}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" /></svg>
          </button>
        ))}
      </div>
      <textarea rows={2} value={body} onChange={(e) => setBody(e.target.value)} placeholder="How did it go? (optional)" maxLength={2000} aria-label="Comment" />
      <Msg m={s.msg} />
      <div className="rate__row">
        <button className="btn btn--primary btn--sm" disabled={!rating || s.busy}>{s.busy ? "Sending…" : "Submit review"}</button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

export function LogoutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn btn--outline btn--sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.assign("/");
      }}
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
