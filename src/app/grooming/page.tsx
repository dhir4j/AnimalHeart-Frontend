import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { STORE } from "@/lib/shared";
import { api } from "@/lib/api";
import { IMG } from "@/lib/images";
import { CalendarIcon, CashIcon, PhoneIcon, ShieldIcon } from "@/components/Icons";
import { Booking } from "./Booking";
import { GroomingReviews } from "@/components/account/GroomingReviews";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Grooming & spa — book a slot",
  description: "Book a bath, full groom or spa day for your dog or cat at Animal Heart, Vasai West. 90-minute slots from 12 pm to 7:30 pm, any day this week.",
};

export default async function Grooming() {
  const { days, catalog, customer: me, onlinePayments, reviews } = await api.grooming();
  return (
    <>
      <section className="ghero">
        <div className="ghero__copy">
          <nav className="crumbs"><Link href="/">Home</Link> / <span>Grooming &amp; spa</span></nav>
          <div className="ghero__in">
            <small className="eyebrow eyebrow--light">Spa &amp; grooming · Vasai West</small>
            <h1>Book a wash, a full groom or a spa day.</h1>
            <p>Choose a care package, then pick a 90-minute slot between 12:00 pm and 7:30 pm, today or any day in the next week. We&apos;ll call to confirm.</p>
            <div className="ghero__badges">
              <span><ShieldIcon size={15} /> Pet-safe products</span>
              <span><CashIcon size={15} /> Pay at the store</span>
              <span><CalendarIcon size={15} /> Book up to 7 days ahead</span>
            </div>
          </div>
        </div>
        <div className="ghero__pic">{IMG.groomHero && <Image src={IMG.groomHero.src} alt={IMG.groomHero.alt} fill priority sizes="(max-width: 980px) 100vw, 45vw" />}</div>
      </section>

      <div className="wrap">
        {catalog.packages.length ? (
          <Booking initialDays={days} catalog={catalog} me={me ? { name: me.name, phone: me.phone } : null} online={onlinePayments.enabled} />
        ) : (
          <div className="empty" style={{ margin: "48px 0" }}>
            <b>Online booking is paused.</b>
            <p>Please call us on {STORE.phone} to book a grooming visit.</p>
          </div>
        )}
      </div>

      <GroomingReviews summary={reviews.summary} reviews={reviews.items} />

      <section className="section section--flush-top">
        <div className="wrap">
          <div className="shead"><div><small className="eyebrow">Before your visit</small><h2>A calm start makes a better groom.</h2></div></div>
          <div className="steps3">
            <div><span>01</span><b>Arrive with your pet</b><p>Appointments take place at our store: {STORE.shortAddress}.</p></div>
            <div><span>02</span><b>We confirm by phone</b><p>Your slot is held as soon as you book; our team calls to confirm the details.</p></div>
            <div><span>03</span><b>Pay at the shop</b><p>Pay by cash or UPI after the groom. Online payment is coming soon.</p></div>
          </div>
          <p className="note center" style={{ marginTop: 22 }}><PhoneIcon size={14} /> Need to change a booking? Call <a href={STORE.phoneHref}>{STORE.phone}</a> as early as possible.</p>
        </div>
      </section>
    </>
  );
}
