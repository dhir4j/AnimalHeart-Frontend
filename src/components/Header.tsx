import Link from "next/link";
import Image from "next/image";
import { CUTOFF_LABEL, STORE } from "@/lib/shared";
import { IMG } from "@/lib/images";
import { api } from "@/lib/api";
import { HeaderActions, MegaNavCloser, MobileMenu, SearchBox } from "./HeaderClient";
import { ScrollFlag } from "./BottomNav";
import { CashIcon, ChevronDownIcon, ScissorsIcon, TruckIcon, ShieldIcon } from "./Icons";

export async function Header() {
  const { categories: cats, dogBrands, catBrands, customer: me } = await api.nav();
  const account = me ? { name: me.name.trim().split(/\s+/)[0] } : null;
  const dogCats = cats.filter((c) => c.pet !== "cat");
  const catCats = cats.filter((c) => c.pet !== "dog");
  const drawerNav = cats.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name, count: c._count.products }));

  const panel = (pet: "dog" | "cat") => {
    const list = pet === "dog" ? dogCats : catCats;
    const img = pet === "dog" ? IMG.megaDog : IMG.megaCat;
    // Ranked by this pet's products, so dog-only brands never show under Cat and vice versa.
    const topBrands = (pet === "dog" ? dogBrands : catBrands).slice(0, 7);
    return (
      <div className="mnav__panel">
        <div className="mega">
          <div>
            <h4>Shop by category</h4>
            <div className="mega__list">
              {list.map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}<small>{c._count.products}</small></Link>
              ))}
              <Link href={`/shop?pet=${pet}`}>Everything for {pet}s</Link>
            </div>
          </div>
          <div>
            <h4>Shop by budget</h4>
            <div className="mega__list">
              {[299, 499, 799, 999].map((m) => <Link key={m} href={`/shop?pet=${pet}&max=${m}`}>Under ₹{m}</Link>)}
              <Link href={`/shop?pet=${pet}&sort=discount`}>Best offers</Link>
            </div>
          </div>
          <div>
            <h4>Top {pet} brands</h4>
            <div className="mega__list">
              {topBrands.map((b) => <Link key={b.brand} href={`/shop?pet=${pet}&brand=${encodeURIComponent(b.brand)}`}>{b.brand}</Link>)}
            </div>
          </div>
          {img && (
            <Link href={`/shop?pet=${pet}`} className="mega__promo">
              <Image src={img.src} alt={img.alt} fill sizes="320px" />
              <div><b>{pet === "dog" ? "Good food for good dogs." : "Little joys for curious cats."}</b><span>Shop {pet}s</span></div>
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="announce">
        <div className="wrap announce__in">
          <span><TruckIcon size={15} /> <b>Same-day delivery</b> on orders before {CUTOFF_LABEL}</span>
          <span className="hide-sm"><ShieldIcon size={15} /> Free delivery above ₹{STORE.freeDeliveryAbove.toLocaleString("en-IN")}</span>
          <span className="hide-md hide-sm"><CashIcon size={15} /> Cash on delivery</span>
        </div>
      </div>
      <header className="header">
        <div className="wrap header__in">
          <MobileMenu nav={drawerNav} account={account} />
          <Link href="/" className="brand" aria-label="Animal Heart home">
            <Image src="/brand/logo-128.png" alt="" width={46} height={46} priority />
            <span className="brand__text">
              <b>Animal Heart</b>
              <small>{STORE.tagline}</small>
            </span>
          </Link>
          <SearchBox />
          <HeaderActions account={account} />
        </div>
        <div className="wrap header__search-sm">
          <SearchBox compact />
        </div>
        {/* Phones: quick category chips under the search (fold away on scroll) */}
        <nav className="qchips" aria-label="Quick categories">
          <div className="qchips__in">
            {cats.map((c) => (
              <Link key={c.slug} href={`/shop?category=${c.slug}`} className="qchip">{c.name}</Link>
            ))}
            <Link href="/shop?sort=discount" className="qchip qchip--hot">Offers</Link>
          </div>
        </nav>
        <ScrollFlag />
        <nav className="mnav" aria-label="Shop">
          <MegaNavCloser />
          <div className="wrap mnav__in">
            <div className="mnav__item">
              <Link href="/shop?pet=dog" className="mnav__a">Dog <ChevronDownIcon size={14} /></Link>
              {panel("dog")}
            </div>
            <div className="mnav__item">
              <Link href="/shop?pet=cat" className="mnav__a">Cat <ChevronDownIcon size={14} /></Link>
              {panel("cat")}
            </div>
            {cats.slice(0, 5).map((c) => (
              <div key={c.slug} className="mnav__item">
                <Link href={`/shop?category=${c.slug}`} className="mnav__a">{c.name}</Link>
              </div>
            ))}
            <div className="mnav__item"><Link href="/shop?sort=discount" className="mnav__a">Offers</Link></div>
            <span className="mnav__spacer" />
            <div className="mnav__item">
              <Link href="/grooming" className="mnav__a mnav__a--accent"><ScissorsIcon size={15} /> Book grooming</Link>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
