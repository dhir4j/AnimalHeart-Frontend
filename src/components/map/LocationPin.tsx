"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { STORE_LOCATION } from "@/lib/shared";
import { useLocatePincode } from "@/lib/useLocatePincode";
import type { LatLng } from "./MapCanvas";
import "./map.css";

const MapCanvas = dynamic(() => import("./MapCanvas"), { ssr: false, loading: () => <div className="mappick__map mappick__map--loading">Loading map…</div> });

export type PinAddress = { pincode: string | null; area: string | null };
type Props = { value: LatLng | null; onChange: (v: LatLng | null) => void; onAddress?: (a: PinAddress) => void };

/**
 * Optional exact-location pin used by checkout and the account address card.
 * Always open: tapping, dragging or "use my location" sets the pin directly, and the
 * pincode for that spot is reported through onAddress so the form can fill it in.
 */
export function LocationPin({ value, onChange, onAddress }: Props) {
  const { locate, status, error } = useLocatePincode();
  const [area, setArea] = useState<string | null>(null);
  const lookup = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addr = useRef(onAddress);
  addr.current = onAddress;

  // Look up the pincode for a dragged/tapped pin, after the user stops moving it.
  function pick(p: LatLng) {
    onChange(p);
    if (lookup.current) clearTimeout(lookup.current);
    lookup.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geo/reverse?lat=${p.lat}&lng=${p.lng}`);
        const d = await res.json();
        if (!res.ok) return;
        setArea([d.area, d.pincode].filter(Boolean).join(" · ") || null);
        addr.current?.({ pincode: d.pincode, area: d.area });
      } catch {}
    }, 700);
  }
  useEffect(() => () => { if (lookup.current) clearTimeout(lookup.current); }, []);

  return (
    <div className="mappick">
      <div className="mappick__head">
        <div>
          <b>Pin your exact location</b> <small>(optional)</small>
          <p>Helps our rider find your door. Tap the map or drag the pin.</p>
        </div>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          disabled={status === "busy"}
          onClick={async () => {
            const r = await locate();
            if (!r) return;
            onChange({ lat: r.lat, lng: r.lng });
            setArea([r.area, r.pincode].filter(Boolean).join(" · ") || null);
            addr.current?.({ pincode: r.pincode, area: r.area });
          }}
        >
          <LocateIcon /> {status === "busy" ? "Finding you…" : "Use my current location"}
        </button>
      </div>
      {status === "error" && <p className="field__hint" style={{ color: "var(--bad)" }}>{error}</p>}
      <MapCanvas center={value ?? STORE_LOCATION} value={value} onPick={pick} />
      <div className="mappick__foot">
        {value ? (
          <>
            <span className="mappick__ok"><PinIcon /> Location pinned{area ? ` · ${area}` : ""}</span>
            <button type="button" className="mappick__clear" onClick={() => { onChange(null); setArea(null); }}>Clear pin</button>
          </>
        ) : (
          <span className="mappick__none">No pin yet. You can skip this.</span>
        )}
      </div>
    </div>
  );
}

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const LocateIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </svg>
);
