import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { STORE } from "@/lib/shared";
import { IMG } from "@/lib/images";
import { HeartIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "Our story" };

export default function About() {
  return (
    <>
      <div className="phead phead--band">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link> / <span>Our story</span></nav>
          <h1>Good food, delivered with heart.</h1>
          <p>Local care for the pets who make it home.</p>
        </div>
      </div>
      <section className="section">
        <div className="wrap story">
          <div className="story__img">
            {IMG.story && <Image src={IMG.story.src} alt={IMG.story.alt} fill sizes="(max-width: 980px) 100vw, 45vw" />}
            <div className="story__stamp"><b>{STORE.yearsServing}+</b><small>years in<br />Vasai Virar</small></div>
          </div>
          <div>
            <small className="eyebrow">A little about us</small>
            <h2>Part of the neighbourhood for over a decade.</h2>
            <p>For over {STORE.yearsServing} years, Animal Heart has been part of the Vasai Virar community, feeding the pets we love. In that time we&apos;ve served over {STORE.customersServed} customers, from first-time puppy parents to families who&apos;ve shared their homes with dogs and cats for years.</p>
            <p>We started with a simple belief: good food shouldn&apos;t be hard to find, and it shouldn&apos;t be slow to arrive. So we&apos;re taking everything we&apos;ve learnt over the last decade and bringing it to your doorstep, with same-day delivery across Vasai Virar.</p>
            <div className="values">
              <div><span className="values__ico"><ShieldIcon size={18} /></span><div><b>Quality you can trust</b><p>Carefully chosen pet food, always within its expiry date.</p></div></div>
              <div><span className="values__ico"><TruckIcon size={18} /></span><div><b>Speed</b><p>Same-day delivery, so your pet&apos;s bowl is never empty.</p></div></div>
              <div><span className="values__ico"><StoreIcon size={18} /></span><div><b>Local roots</b><p>We know Vasai Virar, and we know its pets.</p></div></div>
              <div><span className="values__ico"><HeartIcon size={18} /></span><div><b>Care</b><p>Every order is packed as if it were for our own pets.</p></div></div>
            </div>
            <p>Thank you for trusting us with your best friend&apos;s meals for over a decade. We&apos;re just getting started.</p>
            <p className="note">Visit us at {STORE.address}, or call <a href={STORE.phoneHref}>{STORE.phone}</a>.</p>
            <div className="row" style={{ flexWrap: "wrap", marginTop: 22 }}>
              <Link href="/shop" className="btn btn--primary">Start shopping</Link>
              <Link href="/grooming" className="btn btn--outline">Explore spa &amp; grooming</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
