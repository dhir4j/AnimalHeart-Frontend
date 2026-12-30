import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order" };

export default function Track() {
  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <div className="phead"><h1>Track your order</h1><p>Enter your order number (e.g. AH-100001) and the mobile number you ordered with.</p></div>
      <Suspense><TrackForm /></Suspense>
    </div>
  );
}
