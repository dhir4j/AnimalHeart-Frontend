import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import { api } from "@/lib/api";
import { STORE } from "@/lib/shared";
import { CheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order placed", robots: { index: false } };

// Shows items and totals only — address/phone stay behind /track (code + phone).
export default async function OrderPlaced({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const o = await api.order(code); // 404 (unknown / someone else's) -> notFound()
  if (!o) redirect(`/login?next=${encodeURIComponent(`/order/${code}`)}`);
  const sameDay = o.sameDay;
  return (
    <div className="wrap" style={{ maxWidth: 820 }}>
      <div className="okbox">
        <span className="okbox__tick"><CheckIcon size={34} /></span>
        <h1>Thank you, {o.firstName}! Your order is placed.</h1>
        <p>Order number <code>{o.code}</code></p>
        <p>We&apos;re packing it at our store. It will reach you in {o.zone} {sameDay ? "today" : "tomorrow"}. Please keep ₹{o.total.toLocaleString("en-IN")} ready (cash or UPI).</p>
        {o.hasPin && <p className="okbox__pin">Location pinned: our rider will use your map pin to find your door.</p>}
        <div className="row" style={{ flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
          <Link href={`/track?code=${o.code}`} className="btn btn--primary">Track this order</Link>
          <Link href="/shop" className="btn btn--outline">Continue shopping</Link>
        </div>
      </div>
      <section className="card" style={{ marginBottom: 40 }}>
        <h2>Order summary · {o.statusLabel}</h2>
        {o.items.map((i) => (
          <div key={i.id} className="cline">
            <span className="cline__img">{i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="72px" />}</span>
            <div><span className="cline__name">{i.name}</span><small>{i.brand} · {i.pack} × {i.qty}</small></div>
            <b>₹{(i.price * i.qty).toLocaleString("en-IN")}</b>
          </div>
        ))}
        <div className="sumrow"><span>Subtotal</span><span>₹{o.subtotal.toLocaleString("en-IN")}</span></div>
        <div className="sumrow"><span>Delivery</span><span>{o.deliveryFee ? `₹${o.deliveryFee}` : "Free"}</span></div>
        <div className="sumrow sumrow--total"><span>{o.paymentMethod === "ONLINE" ? `Paid online${o.paymentStatus === "REFUNDED" ? " · refunded" : ""}` : "Cash on delivery"}</span><span>₹{o.total.toLocaleString("en-IN")}</span></div>
        <p className="note">Questions? Call {STORE.phone}.</p>
      </section>
    </div>
  );
}
