import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/lib/shared";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <>
      <div className="phead phead--band">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link> / <span>Privacy policy</span></nav>
          <small className="eyebrow">Your information</small>
          <h1>Privacy policy</h1>
          <p>How Animal Heart uses information to serve your orders and bookings. Last updated 29 November 2026.</p>
        </div>
      </div>
      <div className="wrap prose">
        <p>We use customer information to take care of orders, appointments and support.</p>
        <h2>What we collect</h2>
        <p>Your name, phone number, delivery address, email address when you provide it, order and grooming booking details, and information you share with support. If a refund claim needs it, we may also collect the details needed to arrange that refund.</p>
        <h2>How we use it</h2>
        <p>We use this information to take and deliver orders, manage grooming bookings, keep your order history, provide customer support and meet record-keeping requirements.</p>
        <h2>How we share it</h2>
        <p>We do not sell, rent or trade your personal information. We share only what is needed with delivery partners and the service providers that host the website and store its records. These details are not shared for third-party marketing.</p>
        <h2>How we protect it</h2>
        <p>Information is sent over HTTPS on this website. Access to customer records is limited to people who need it to fulfil orders, appointments or support requests.</p>
        <h2>Your choices and requests</h2>
        <p>You can ask to view, correct or delete your personal information by calling <a href={STORE.phoneHref}>{STORE.phone}</a>. We may need to keep some order records for service, safety or legal reasons.</p>
        <h2>Cookies and browser storage</h2>
        <p>Essential browser storage keeps your basket and selected delivery pincode available. We do not use these for third-party advertising.</p>
        <h2>Changes to this policy</h2>
        <p>If this policy changes, the updated version and date will appear on this page.</p>
        <h2>Questions or complaints</h2>
        <p>Contact Animal Heart Customer Support at <a href={STORE.phoneHref}>{STORE.phone}</a>. We will acknowledge complaints within 48 hours and work to resolve them within one month.</p>
      </div>
    </>
  );
}
