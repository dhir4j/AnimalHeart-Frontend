import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { CashIcon } from "@/components/Icons";
import { CheckoutForm } from "./CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

// Orders (cash on delivery or online) need a customer account. The cart lives in the browser,
// so it is still there after the customer logs in and comes back.
export default async function Checkout() {
  const me = await api.checkout();
  if (me.loggedIn && me.phone) return <CheckoutForm phone={me.phone} online={me.onlinePayments.enabled} />;
  const next = encodeURIComponent("/checkout");
  return (
    <div className="wrap" style={{ maxWidth: 640 }}>
      <nav className="crumbs"><Link href="/cart">Cart</Link> / <span>Checkout</span></nav>
      <section className="card authgate authgate--page">
        <span className="authgate__ico"><CashIcon size={26} /></span>
        <h1>Log in to place your order</h1>
        <p>Orders need an account, so we can confirm your order and you can track it. It takes a minute with your mobile number and a one-time code. Your cart is saved.</p>
        <div className="authgate__btns">
          <Link href={`/login?next=${next}`} className="btn btn--primary btn--lg">Log in</Link>
          <Link href={`/signup?next=${next}`} className="btn btn--outline btn--lg">Create an account</Link>
        </div>
        <Link href="/cart" className="link-arrow" style={{ justifySelf: "start" }}>Back to cart</Link>
      </section>
    </div>
  );
}
