"use client";

// Loaded on demand by <LocationPin>. Google Maps when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set,
// otherwise Leaflet + OpenStreetMap tiles.
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type LatLng = { lat: number; lng: number };
type Props = { center: LatLng; value: LatLng | null; onPick: (p: LatLng) => void };

const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const PIN_SVG = `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 1C8.2 1 1 8 1 16.8 1 28.5 17 43 17 43s16-14.5 16-26.2C33 8 25.8 1 17 1Z" fill="#7E1F2E" stroke="#fff" stroke-width="2"/><circle cx="17" cy="17" r="6" fill="#fff"/></svg>`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type G = any;
let googleLoading: Promise<G> | null = null;
function loadGoogle(): Promise<G> {
  const w = window as unknown as { google?: G };
  if (w.google?.maps) return Promise.resolve(w.google);
  googleLoading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_KEY!)}`;
    s.async = true;
    s.onload = () => resolve((window as unknown as { google: G }).google);
    s.onerror = () => {
      googleLoading = null;
      reject(new Error("Google Maps failed to load"));
    };
    document.head.appendChild(s);
  });
  return googleLoading;
}

export default function MapCanvas({ center, value, onPick }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const move = useRef<(p: LatLng) => void>(() => {});
  const pick = useRef(onPick);
  pick.current = onPick;

  useEffect(() => {
    if (!el.current) return;
    let cleanup = () => {};
    let cancelled = false;
    const start = value ?? center;

    if (GOOGLE_KEY) {
      loadGoogle().then((google) => {
        if (cancelled || !el.current) return;
        const map = new google.maps.Map(el.current, { center: start, zoom: 17, streetViewControl: false, mapTypeControl: false, fullscreenControl: false });
        const marker = new google.maps.Marker({ position: start, map, draggable: true });
        const set = (p: LatLng) => pick.current({ lat: p.lat, lng: p.lng });
        marker.addListener("dragend", () => set(marker.getPosition().toJSON()));
        map.addListener("click", (e: G) => {
          marker.setPosition(e.latLng);
          set(e.latLng.toJSON());
        });
        move.current = (p) => {
          marker.setPosition(p);
          map.panTo(p);
        };
      });
    } else {
      import("leaflet").then((L) => {
        if (cancelled || !el.current) return;
        const map = L.map(el.current, { scrollWheelZoom: false }).setView([start.lat, start.lng], 17);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        const icon = L.divIcon({ html: PIN_SVG, className: "mappin", iconSize: [34, 44], iconAnchor: [17, 43] });
        const marker = L.marker([start.lat, start.lng], { draggable: true, icon, keyboard: true, title: "Drag to your door" }).addTo(map);
        const set = (p: { lat: number; lng: number }) => pick.current({ lat: p.lat, lng: p.lng });
        marker.on("dragend", () => set(marker.getLatLng()));
        map.on("click", (e) => {
          marker.setLatLng(e.latlng);
          set(e.latlng);
        });
        move.current = (p) => {
          marker.setLatLng([p.lat, p.lng]);
          map.setView([p.lat, p.lng], 17);
        };
        // The container may have just become visible.
        setTimeout(() => map.invalidateSize(), 50);
        cleanup = () => map.remove();
      });
    }
    return () => {
      cancelled = true;
      cleanup();
    };
    // The map is created once per open; later changes go through move.current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // External updates (e.g. "Use my current location").
  useEffect(() => {
    if (value) move.current(value);
  }, [value]);

  return <div ref={el} className="mappick__map" role="application" aria-label="Map. Drag the pin or tap the map to mark your door." />;
}
