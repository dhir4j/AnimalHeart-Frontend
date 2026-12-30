import Link from "next/link";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { STORE, fmtDate, fmtTime } from "@/lib/shared";
import { CheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Grooming booked", robots: { index: false } };

export default async function Booked({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  // 404 -> notFound() inside api.booking. Add-ons and prices are snapshots taken at booking time.
  const b = await api.booking(code);
  if (!b) redirect(`/login?next=${encodeURIComponent(`/grooming/booked/${code}`)}`); // only the customer who booked it
  const addons = b.addons;
  return (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <div className="okbox">
        <span className="okbox__tick"><CheckIcon size={34} /></span>
        <h1>{b.petName ? `${b.petName}'s` : "Your"} grooming slot is booked.</h1>
        <p>Booking number <code>{b.code}</code></p>
        <p style={{ fontSize: 18 }}><b>{fmtDate(b.date)} · {fmtTime(b.slot)} – {fmtTime(b.slotEnd)}</b></p>
        <p>Status: {b.statusLabel}. Our team will call you to confirm.</p>
      </div>
      <section className="card" style={{ marginBottom: 40 }}>
        <h2>Booking details</h2>
        <div className="gsum__line"><span>Pet</span><span>{b.petType === "dog" ? "Dog" : "Cat"} · {b.sizeName}</span></div>
        <div className="gsum__line"><span>{b.packageName || b.packageKey}</span><span>₹{b.packagePrice.toLocaleString("en-IN")}</span></div>
        {addons.map((a) => <div key={a.key} className="gsum__line"><span>+ {a.name}</span><span>₹{a.price}</span></div>)}
        <div className="sumrow sumrow--total"><span>{b.paymentMethod === "ONLINE" ? `Paid online${b.paymentStatus === "REFUNDED" ? " · refunded" : ""}` : "Pay at the store"}</span><span>₹{b.total.toLocaleString("en-IN")}</span></div>
        <p className="note">Where: {STORE.address}</p>
        <p className="note">Need to change it? Call <a href={STORE.phoneHref}>{STORE.phone}</a>.</p>
        <div className="row" style={{ marginTop: 16, flexWrap: "wrap" }}>
          <Link href="/shop?category=dog-treats" className="btn btn--primary">Shop treats for after</Link>
          <Link href="/" className="btn btn--outline">Back to home</Link>
        </div>
      </section>
    </div>
  );
}
