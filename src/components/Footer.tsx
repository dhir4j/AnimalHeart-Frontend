import Link from "next/link";
import Image from "next/image";
import { CUTOFF_LABEL, STORE, ZONES } from "@/lib/shared";
import { ArrowIcon, ClockIcon, InstagramIcon, PhoneIcon, PinIcon, ScissorsIcon } from "./Icons";
import { FooterGroup } from "./FooterGroup";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__news">
        <div className="wrap footer__news-in">
          <div>
            <h3>Fresh bowls, every day.</h3>
            <p>Order before {CUTOFF_LABEL} for same-day delivery across {ZONES.map((z) => z.name).join(", ")}. Pay when it arrives.</p>
          </div>
          <div className="footer__news-ctas">
            <Link href="/shop" className="btn btn--light btn--lg">Shop the store <ArrowIcon size={16} /></Link>
            <Link href="/grooming" className="btn btn--outline-light btn--lg"><ScissorsIcon size={16} /> Book grooming</Link>
          </div>
        </div>
      </div>
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Link href="/" className="brand brand--light">
            <Image src="/brand/logo-128.png" alt="" width={46} height={46} />
            <span className="brand__text"><b>Animal Heart</b><small>{STORE.tagline}</small></span>
          </Link>
          <p>{STORE.blurb} Serving Vasai Virar for over {STORE.yearsServing} years.</p>
          <a className="footer__line" href={STORE.instagram} target="_blank" rel="noreferrer"><InstagramIcon size={16} /> @animalheartindia.pvt.ltd</a>
        </div>
        <FooterGroup title="Shop">
          <Link href="/shop?pet=dog">For dogs</Link>
          <Link href="/shop?pet=cat">For cats</Link>
          <Link href="/shop?category=dog-food">Dog food</Link>
          <Link href="/shop?category=cat-food">Cat food</Link>
          <Link href="/shop?category=litter">Cat litter</Link>
          <Link href="/shop?sort=discount">Offers</Link>
        </FooterGroup>
        <FooterGroup title="Help">
          <Link href="/account">My account</Link>
          <Link href="/track">Track your order</Link>
          <Link href="/grooming">Grooming &amp; spa</Link>
          <Link href="/about">Our story</Link>
          <Link href="/return-refund-policy">Returns &amp; refunds</Link>
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/credits">Photo credits</Link>
        </FooterGroup>
        <div className="footer__visit">
          <h4>Visit the store</h4>
          <p className="footer__line"><PinIcon size={16} /> {STORE.address}</p>
          <a href={STORE.phoneHref} className="footer__line"><PhoneIcon size={16} /> {STORE.phone}</a>
          <p className="footer__line"><ClockIcon size={16} /> Open daily, 9:00 am – 9:30 pm</p>
        </div>
      </div>
      <div className="footer__base">
        <div className="wrap footer__base-in">
          <span>© {new Date().getFullYear()} {STORE.legalName}. All rights reserved.</span>
          <span>Designed by <a href="https://bizunix.com" target="_blank" rel="noopener">BizUnix.com</a></span>
        </div>
      </div>
    </footer>
  );
}
