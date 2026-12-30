"use client";

import { useState } from "react";

export type Located = { pincode: string | null; area: string | null; zone: string | null; delivers: boolean; lat: number; lng: number };
type State = { status: "idle" | "busy" | "error"; error?: string };

/** Browser location -> /api/geo/reverse -> pincode. */
export function useLocatePincode() {
  const [state, setState] = useState<State>({ status: "idle" });

  function locate(): Promise<Located | null> {
    return new Promise((resolve) => {
      if (!("geolocation" in navigator)) {
        setState({ status: "error", error: "This browser can't share your location. Please type your pincode." });
        return resolve(null);
      }
      setState({ status: "busy" });
      navigator.geolocation.getCurrentPosition(
        async (p) => {
          const lat = p.coords.latitude, lng = p.coords.longitude;
          try {
            const res = await fetch(`/api/geo/reverse?lat=${lat}&lng=${lng}`);
            const d = await res.json();
            if (!res.ok) throw new Error(d.error);
            if (!d.pincode) throw new Error("We couldn't find a pincode for your location. Please type it in.");
            setState({ status: "idle" });
            resolve({ ...d, lat, lng });
          } catch (e) {
            setState({ status: "error", error: (e as Error).message || "Couldn't find your pincode. Please type it in." });
            resolve(null);
          }
        },
        (err) => {
          setState({ status: "error", error: err.code === err.PERMISSION_DENIED ? "Location access is blocked. Allow it in your browser, or type your pincode." : "Couldn't get your location. Please type your pincode." });
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 },
      );
    });
  }

  return { locate, ...state };
}
