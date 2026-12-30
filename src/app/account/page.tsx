import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { fmtDate, fmtTime } from "@/lib/shared";
import type { BookingRow } from "@/lib/types";
import { AddressForm, LogoutButton, ProfileForm, RateVisit, Stars } from "@/components/account/AccountForms";
import "./account.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My account", robots: { index: false } };

const ORDER_TONE: Record<string, string> = { DELIVERED: "ok", CANCELLED: "bad" };
const BOOKING_TONE: Record<string, string> = { COMPLETED: "ok", CANCELLED: "bad", NO_SHOW: "bad", CONFIRMED: "info" };
const fmtStamp = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function Account() {
  const data = await api.account();
  if (!data) redirect("/login?next=/account");
  const { customer: c, orders, upcomingBookings: upcoming, pastBookings: past } = data;
  const hasBookings = upcoming.length + past.length > 0;

  const visit = (b: BookingRow) => (
    <li key={b.id} className="acct__row">
      <div className="acct__main">
        <b>{b.packageName || b.packageKey}{b.petName ? ` for ${b.petName}` : ""}</b>
        <small>{fmtDate(b.date)} · {fmtTime(b.slot)} – {fmtTime(b.slotEnd)} · {b.code}</small>
        {b.review && <span className="acct__rated"><Stars value={b.review.rating} size={14} /> Your rating</span>}
        {b.canReview && <RateVisit bookingId={b.id} />}
      </div>
      <div className="acct__side">
        <span className={`spill spill--${BOOKING_TONE[b.status] ?? "wait"}`}>{b.statusLabel || b.status}</span>
        <b>₹{b.total.toLocaleString("en-IN")}</b>
      </div>
    </li>
  );

  return (
    <div className="wrap acct">
      <header className="acct__head">
        <div>
          <h1>Hi, {c.name.split(" ")[0]}</h1>
          <p>+91 {c.phone}</p>
        </div>
        <LogoutButton />
      </header>

      <div className="acct__grid">
        <div className="acct__col">
          <section className="card">
            <h2>My orders</h2>
            {orders.length ? (
              <ul className="acct__list">
                {orders.map((o) => (
                  <li key={o.id} className="acct__row">
                    <div className="acct__main">
                      <Link href={`/order/${o.code}`}><b>{o.code}</b></Link>
                      <small>{fmtStamp(o.createdAt)} · {o.itemCount} item{o.itemCount === 1 ? "" : "s"}</small>
                      <Link className="acct__track" href={`/track?code=${o.code}`}>Track order</Link>
                    </div>
                    <div className="acct__side">
                      <span className={`spill spill--${ORDER_TONE[o.status] ?? "wait"}`}>{o.statusLabel || o.status}</span>
                      <b>₹{o.total.toLocaleString("en-IN")}</b>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="acct__empty">No orders yet. <Link href="/shop">Start shopping</Link></p>
            )}
          </section>

          <section className="card">
            <h2>My grooming visits</h2>
            {hasBookings ? (
              <>
                {upcoming.length > 0 && (<><h3 className="acct__sub">Upcoming</h3><ul className="acct__list">{upcoming.map(visit)}</ul></>)}
                {past.length > 0 && (<><h3 className="acct__sub">Past</h3><ul className="acct__list">{past.map(visit)}</ul></>)}
              </>
            ) : (
              <p className="acct__empty">No grooming visits yet. <Link href="/grooming">Book a slot</Link></p>
            )}
          </section>
        </div>

        <div className="acct__col">
          <section className="card">
            <h2>Profile</h2>
            <ProfileForm name={c.name} phone={c.phone} email={c.email} />
          </section>
          <section className="card">
            <h2>Delivery address</h2>
            <AddressForm address={c.address} landmark={c.landmark} pincode={c.pincode} lat={c.lat} lng={c.lng} />
          </section>
        </div>
      </div>
    </div>
  );
}
