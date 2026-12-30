"use client";

import { useState } from "react";
import { useLocatePincode } from "@/lib/useLocatePincode";
import { PinIcon } from "./Icons";

/** Pill input with a built-in Check button and "Use my current location" (pincode looked up from GPS). */
export function PincodeField({ id, initial = "", autoFocus, onCheck }: { id: string; initial?: string; autoFocus?: boolean; onCheck: (pincode: string) => void }) {
  const [val, setVal] = useState(initial);
  const { locate, status, error } = useLocatePincode();
  const ok = /^\d{6}$/.test(val);
  return (
    <div className="pinfield">
      <div className="pinfield__box">
        <PinIcon size={18} />
        <input
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={val}
          onChange={(e) => setVal(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (ok) onCheck(val); } }}
          placeholder="6-digit pincode"
          aria-label="Delivery pincode"
          autoFocus={autoFocus}
        />
        <button type="button" className="pinfield__go" disabled={!ok} onClick={() => onCheck(val)}>Check</button>
      </div>
      <button
        type="button"
        className="pinfield__locate"
        disabled={status === "busy"}
        onClick={async () => {
          const r = await locate();
          if (r?.pincode) {
            setVal(r.pincode);
            onCheck(r.pincode);
          }
        }}
      >
        <LocateIcon /> {status === "busy" ? "Finding your pincode…" : "Use my current location"}
      </button>
      {status === "error" && <p className="pinfield__err" role="alert">{error}</p>}
    </div>
  );
}

const LocateIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </svg>
);
