import Link from "next/link";
import Image from "next/image";
import { CUTOFF_LABEL, STORE, ZONES } from "@/lib/shared";
import { api } from "@/lib/api";
import { IMG } from "@/lib/images";
import { HeroVideo, type HeroMessage } from "@/components/HeroVideo";
import { RailTabs } from "@/components/RailTabs";
import { PincodeChecker } from "@/components/PincodeChecker";
import { CutoffTimer } from "@/components/CutoffTimer";
import { ArrowIcon, CashIcon, CheckIcon, ClockIcon, HeartIcon, LeafIcon, PinIcon, ScissorsIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

const PETS = [
  { href: "/shop?pet=dog", label: "Dogs", sub: "Food, treats & daily care", img: IMG.petDog },
  { href: "/shop?pet=cat", label: "Cats", sub: "Food, litter & little joys", img: IMG.petCat },
  { href: "/shop?pet=dog&q=puppy", label: "Puppies", sub: "Good starts for growing paws", img: IMG.petPuppy },
  { href: "/shop?pet=cat&q=kitten", label: "Kittens", sub: "Gentle care for tiny cats", img: IMG.petKitten },
];

export default async function Home() {
  const home = await api.home();
  const { categories: cats, categoryShowcase: catPics, brands, grooming, brandShowcase: showcase, budgets, brandTabs, categoryTabs: catTabs, deals } = home;

  const fromPrice = home.groomingFromPrice;
  const offer = home.groomingOffer;
  const fromPriceLabel = fromPrice != null ? `Book a slot · from ₹${fromPrice.toLocaleString("en-IN")}` : "Book a slot";

  // Bento: the two biggest categories lead, the remainder fills whole rows of four.
  const petTag = (pet: string) => (pet === "dog" ? "For dogs" : pet === "cat" ? "For cats" : "Dogs & cats");
  const tiles = [
    ...cats.map((c) => ({ key: c.slug, href: `/shop?category=${c.slug}`, name: c.name, img: null as string | null, pics: catPics[c.slug] ?? [], tone: c.pet === "dog" || c.pet === "cat" ? c.pet : "both", tag: petTag(c.pet), meta: `${c._count.products} products`, count: c._count.products })),
    { key: "grooming", href: "/grooming", name: "Grooming & spa", img: IMG.groomFeature?.src ?? null, pics: [] as string[], tone: "spa", tag: "At our store", meta: fromPriceLabel, count: 0 },
  ];
  // Food leads (dog-food, cat-food); otherwise the two biggest categories.
  const food = tiles.filter((t) => t.key.endsWith("-food")).map((t) => t.key);
  const lead = (food.length >= 2 ? food : tiles.filter((t) => t.key !== "grooming").sort((x, y) => y.count - x.count).map((t) => t.key)).slice(0, 2);
  const rest = tiles.filter((t) => !lead.includes(t.key));
  const rem = rest.length % 4;
  const catTiles = [
    ...tiles.filter((t) => lead.includes(t.key)).map((t) => ({ ...t, size: "lead" })),
    ...rest.map((t, k) => {
      const fromEnd = rest.length - k;
      const wide = (rem === 2 && fromEnd <= 2) || (rem === 3 && fromEnd === 1) || (rem === 1 && fromEnd === 1);
      return { ...t, size: wide ? (rem === 1 ? "full" : "wide") : "" };
    }),
  ];

  const count = (...slugs: string[]) => cats.filter((c) => slugs.includes(c.slug)).reduce((n, c) => n + c._count.products, 0);
  const heroMessages: HeroMessage[] = [
    {
      key: "food", tab: "Food", eyebrow: "Dog & cat food",
      title: <>Good food, <em>happy tails.</em></>,
      body: `${count("dog-food", "cat-food")} dry and wet foods from Royal Canin, Drools, Pedigree, Whiskas and ${Math.max(brands.length - 4, 0)} more brands, packed at our Vasai West store.`,
      primary: { href: "/shop?category=dog-food", label: "Shop dog food" },
      secondary: { href: "/shop?category=cat-food", label: "Shop cat food" },
    },
    {
      key: "treats", tab: "Treats & chews", eyebrow: "Treats, chews & lickables",
      title: <>Treats worth <em>sitting</em> for.</>,
      body: `${count("dog-treats", "cat-treats")} biscuits, jerky, dental chews and creamy lickables for training days and good-boy moments.`,
      primary: { href: "/shop?category=dog-treats", label: "Shop dog treats" },
      secondary: { href: "/shop?category=cat-treats", label: "Shop cat treats" },
    },
    {
      key: "care", tab: "Litter & care", eyebrow: "Litter, health & toys",
      title: <>Clean litter, <em>calm cats.</em></>,
      body: "Clumping and odour-control litter, plus supplements, calcium and toys to keep every pet healthy and busy.",
      primary: { href: "/shop?category=litter", label: "Shop cat litter" },
      secondary: { href: "/shop?category=health", label: "Health & supplements" },
    },
    {
      key: "grooming", tab: "Grooming", eyebrow: "Spa & grooming · Vasai West",
      title: <>A bath, a trim, a little <em>pampering.</em></>,
      body: `${grooming.packages.length} grooming packages for dogs and cats${fromPrice != null ? ` from ₹${fromPrice.toLocaleString("en-IN")}` : ""}. Pick a 90-minute slot this week and pay at the store.`,
      primary: { href: "/grooming", label: "Book a grooming slot" },
      secondary: { href: "/grooming#book", label: "See packages" },
    },
    {
      key: "delivery", tab: "Same-day delivery", eyebrow: "Delivered today",
      title: <>Order by {CUTOFF_LABEL}, <em>fed tonight.</em></>,
      body: `Same-day delivery across ${ZONES.map((z) => z.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. Free over ₹${STORE.freeDeliveryAbove.toLocaleString("en-IN")}, cash or UPI at your door.`,
      primary: { href: "/shop", label: "Start shopping" },
      secondary: { href: "#delivery-areas", label: "Check my pincode" },
    },
  ];

  return (
    <>
      <HeroVideo messages={heroMessages} />

      <div className="wrap">
        <ul className="props" aria-label="Why shop with us">
          <li className="prop prop--amber"><span className="prop__ico"><TruckIcon size={22} /></span><div><b>Same-day delivery</b><small>Order before {CUTOFF_LABEL}</small></div></li>
          <li className="prop prop--green"><span className="prop__ico"><ShieldIcon size={22} /></span><div><b>Free above ₹{STORE.freeDeliveryAbove.toLocaleString("en-IN")}</b><small>Otherwise a flat ₹50</small></div></li>
          <li className="prop prop--maroon"><span className="prop__ico"><CashIcon size={22} /></span><div><b>Cash on delivery</b><small>Cash or UPI at your door</small></div></li>
          <li className="prop prop--yellow"><span className="prop__ico"><LeafIcon size={22} /></span><div><b>Always fresh stock</b><small>Never past its expiry date</small></div></li>
        </ul>
      </div>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div><small className="eyebrow">Shop by pet</small><h2>Who are we shopping for?</h2></div>
            <Link href="/shop" className="link-arrow">Browse everything <ArrowIcon size={15} /></Link>
          </div>
          <div className="pets">
            {PETS.map((p) => (
              <Link key={p.label} href={p.href} className="pet">
                {p.img && <Image src={p.img.src} alt={p.img.alt} fill sizes="(max-width: 980px) 50vw, 25vw" />}
                <span className="pet__cap">
                  <span><b>{p.label}</b><small>{p.sub}</small></span>
                  <span className="pet__go"><ArrowIcon size={16} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="wrap">
          <div className="shead">
            <div><small className="eyebrow">Categories</small><h2>Everything for the bowl, and beyond.</h2></div>
          </div>
          <div className="cats">
            {catTiles.map((t) => (
              <Link key={t.key} href={t.href} className={`cat cat--${t.tone}${t.size ? ` cat--${t.size}` : ""}`}>
                {t.pics.length > 0 ? (
                  // Product collage: four photos on the big tiles, three on the small ones.
                  <span className="cat__pic cat__fan" data-n={Math.min(t.pics.length, t.size ? 4 : 3)} aria-hidden="true">
                    {t.pics.slice(0, t.size ? 4 : 3).map((src) => (
                      <span key={src} className="cat__card"><Image src={src} alt="" fill sizes="(max-width: 640px) 30vw, 180px" /></span>
                    ))}
                  </span>
                ) : (
                  <span className="cat__pic">{t.img && <Image src={t.img} alt="" fill sizes={t.size ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"} />}</span>
                )}
                <span className="cat__body">
                  <small className="cat__tag">{t.tag}</small>
                  <b>{t.name}</b>
                  <small className="cat__meta">{t.meta}</small>
                  <span className="cat__go" aria-hidden="true"><ArrowIcon size={16} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--forest">
        <div className="wrap">
          <div className="shead">
            <div><small className="eyebrow eyebrow--light">Shop by budget</small><h2>Treats for every pocket.</h2><p>Real prices from our shelves, with the MRP crossed out where you save.</p></div>
            <Link href="/shop?sort=discount" className="link-arrow">Best offers <ArrowIcon size={15} /></Link>
          </div>
          <div className="deals">
            {budgets.map((b, i) => (
              <Link key={b.key} href={`/shop?max=${b.max}&sort=price-desc`} className={`deal deal--${i}`}>
                <span className="deal__top">
                  <small>Under</small>
                  <b><span>₹</span>{b.max}</b>
                </span>
                <span className="deal__pics" aria-hidden="true">
                  {b.images.map((src) => <span key={src}><Image src={src} alt="" fill sizes="80px" /></span>)}
                </span>
                <span className="deal__text">
                  <em>{b.count.toLocaleString("en-IN")} products</em>
                  <p>{b.blurb}</p>
                </span>
                <span className="deal__go">Shop under ₹{b.max} <ArrowIcon size={15} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <RailTabs eyebrow="Bestsellers" title="The brands our regulars reorder." tabs={brandTabs} tone="white" />

      <section className="section">
        <div className="wrap split">
          <Link href="/shop?pet=dog" className="splitcard">
            {IMG.forDog && <Image src={IMG.forDog.src} alt={IMG.forDog.alt} fill sizes="(max-width: 980px) 100vw, 50vw" />}
            <div><small className="eyebrow eyebrow--light">For dogs</small><h3>Built for walks,<br />wags &amp; dinner time.</h3><span className="btn btn--light">Shop dogs <ArrowIcon size={15} /></span></div>
          </Link>
          <Link href="/shop?pet=cat" className="splitcard">
            {IMG.forCat && <Image src={IMG.forCat.src} alt={IMG.forCat.alt} fill sizes="(max-width: 980px) 100vw, 50vw" />}
            <div><small className="eyebrow eyebrow--light">For cats</small><h3>Curious, fussy,<br />always fed well.</h3><span className="btn btn--light">Shop cats <ArrowIcon size={15} /></span></div>
          </Link>
        </div>
      </section>

      <RailTabs eyebrow="Shop by category" title="Stocked, packed and ready today." tabs={catTabs} tone="sand" />

      {deals.length > 0 && (
        <RailTabs eyebrow="Little luxuries" title="Under ₹299." tabs={[{ key: "deals", label: "Treats, chews & pouches", href: "/shop?max=299&sort=price-desc", items: deals }]} tag="Under ₹299" />
      )}

      <section className="section section--flush-top">
        <div className="wrap">
          <div className="shead">
            <div><small className="eyebrow">Brands</small><h2>Trusted names on our shelves.</h2><p className="shead__sub">Genuine stock from {brands.length}+ brands, sourced from authorised distributors.</p></div>
            <Link href="/shop" className="link-arrow">All brands <ArrowIcon size={15} /></Link>
          </div>
          <div className="brandwall">
            {showcase.map((b, i) => (
              <Link key={b.brand} href={`/shop?brand=${encodeURIComponent(b.brand)}`} className={`bcard bcard--t${i % 4}`}>
                <div className="bcard__img">
                  {b.image ? <Image src={b.image} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1180px) 24vw, 16vw" /> : <span className="bcard__mono">{b.brand.slice(0, 1)}</span>}
                  <span className="bcard__pets">{b.pets.map((p) => <i key={p}>{p === "dog" ? "Dog" : "Cat"}</i>)}</span>
                </div>
                <div className="bcard__body">
                  <b>{b.brand}</b>
                  <small>{b.count} products</small>
                  <span className="bcard__from">From ₹{b.from.toLocaleString("en-IN")} <ArrowIcon size={14} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="wrap">
          <div className="feature">
            <div className="feature__img">
              {IMG.groomFeature && <Image src={IMG.groomFeature.src} alt={IMG.groomFeature.alt} fill sizes="(max-width: 980px) 100vw, 55vw" />}
              {fromPrice != null && <span className="feature__chip">From ₹{fromPrice.toLocaleString("en-IN")}</span>}
            </div>
            <div className="feature__text">
              <small className="eyebrow eyebrow--light"><ScissorsIcon size={14} /> Spa &amp; grooming</small>
              <h2>A calmer, cleaner, happier pet.</h2>
              <p>Pick a bath, full groom or spa package for your dog or cat, choose a 90-minute slot this week, and pay at the store after the groom.</p>
              {offer?.offerLabel && <span className="flag flag--off" style={{ alignSelf: "flex-start" }}>{offer.offerLabel}{offer.discountPct ? ` · ${offer.discountPct}% off ${offer.name}` : ""}</span>}
              <ul className="feature__list">
                <li><CheckIcon size={18} /> Pet-safe shampoos and gentle handling</li>
                <li><CheckIcon size={18} /> Dogs and cats of every size</li>
                <li><CheckIcon size={18} /> We call to confirm every booking</li>
              </ul>
              <div className="feature__prices">
                <div><small>Packages</small><b>{grooming.packages.length}</b></div>
                {fromPrice != null && <div><small>Starting at</small><b>₹{fromPrice.toLocaleString("en-IN")}</b></div>}
                <div><small>Slots</small><b>12 – 7:30<span className="feature__pm"> pm</span></b></div>
              </div>
              <div className="row feature__cta" style={{ flexWrap: "wrap" }}>
                <Link href="/grooming" className="btn btn--light btn--lg">Book a grooming slot <ArrowIcon size={16} /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band band--sage" id="delivery-areas">
        <div className="wrap delivery">
          <div>
            <small className="eyebrow"><PinIcon size={14} /> Same-day delivery</small>
            <h2>Order by {CUTOFF_LABEL}. Feed them tonight.</h2>
            <CutoffTimer />
            <p>We deliver across {ZONES.map((z) => z.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. Orders placed before {CUTOFF_LABEL} arrive the same day; later orders arrive the next day.</p>
            <ol className="dsteps">
              <li><span className="dsteps__ico"><ClockIcon size={18} /></span><div><b>Order before {CUTOFF_LABEL}</b><small>Online, any time of day</small></div></li>
              <li><span className="dsteps__ico"><StoreIcon size={18} /></span><div><b>Packed at our store</b><small>Fresh stock from Vasai West</small></div></li>
              <li><span className="dsteps__ico"><TruckIcon size={18} /></span><div><b>At your door tonight</b><small>Pay by cash or UPI</small></div></li>
            </ol>
            <div className="delivery__rules">
              <div><span className="delivery__ico delivery__ico--free"><ShieldIcon size={18} /></span><b>Free</b><small>on orders of ₹{STORE.freeDeliveryAbove.toLocaleString("en-IN")} or more</small></div>
              <div><span className="delivery__ico"><TruckIcon size={18} /></span><b>₹50</b><small>flat delivery fee below that</small></div>
            </div>
            <small className="delivery__label">Check if we deliver to you</small>
            <PincodeChecker />
          </div>
          <div className="delivery__img">
            {IMG.delivery && <Image src={IMG.delivery.src} alt={IMG.delivery.alt} fill sizes="(max-width: 980px) 100vw, 50vw" />}
            <div className="delivery__zones">
              {ZONES.map((z) => <div key={z.name}><b>{z.name}</b><small>{z.pincodes.join(" · ")}</small></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap story">
          <div className="story__img">
            {IMG.story && <Image src={IMG.story.src} alt={IMG.story.alt} fill sizes="(max-width: 980px) 100vw, 45vw" />}
            <div className="story__stamp"><b>{STORE.yearsServing}+</b><small>years in<br />Vasai Virar</small></div>
          </div>
          <div>
            <small className="eyebrow">Our story</small>
            <h2>Good food, delivered with heart.</h2>
            <p>For over {STORE.yearsServing} years, Animal Heart has been part of the Vasai Virar community, feeding the pets we love. We&apos;ve served over {STORE.customersServed} customers, from first-time puppy parents to families who&apos;ve shared their homes with dogs and cats for years.</p>
            <div className="values">
              <div><span className="values__ico"><ShieldIcon size={18} /></span><div><b>Quality you can trust</b><p>Carefully chosen food, always within its expiry date.</p></div></div>
              <div><span className="values__ico"><TruckIcon size={18} /></span><div><b>Same-day speed</b><p>So your pet&apos;s bowl is never empty.</p></div></div>
              <div><span className="values__ico"><StoreIcon size={18} /></span><div><b>Local roots</b><p>We know Vasai Virar, and we know its pets.</p></div></div>
              <div><span className="values__ico"><HeartIcon size={18} /></span><div><b>Care</b><p>Every order packed as if it were for our own.</p></div></div>
            </div>
            <div className="stats">
              <div><b>{STORE.customersServed}</b><small>pet parents served</small></div>
              <div><b>{brands.length}+</b><small>brands in store</small></div>
              <div><b>{cats.reduce((s, c) => s + c._count.products, 0)}</b><small>products online</small></div>
            </div>
            <p style={{ marginTop: 28 }}><Link href="/about" className="btn btn--outline">Read our story</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
