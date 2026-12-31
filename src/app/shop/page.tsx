import type { Metadata } from "next";
import Link from "next/link";
import { CUTOFF_LABEL } from "@/lib/shared";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { SortSelect } from "./SortSelect";
import { CloseIcon, FilterIcon, PawIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop pet food, treats & litter" };

type ShopQuery = { q?: string; pet?: string; category?: string; brand?: string; max?: string; sort?: string; page?: string };

const KEYS = ["q", "pet", "category", "brand", "max", "sort"] as const;

function href(sp: ShopQuery, patch: Partial<ShopQuery>) {
  const next = new URLSearchParams();
  for (const k of KEYS) {
    const v = k in patch ? patch[k] : sp[k];
    if (v) next.set(k, v);
  }
  const s = next.toString();
  return s ? `/shop?${s}` : "/shop";
}

export default async function Shop({ searchParams }: { searchParams: Promise<ShopQuery> }) {
  const sp = await searchParams;
  const res = await api.shop({ q: sp.q?.trim(), pet: sp.pet, category: sp.category, brand: sp.brand, max: sp.max, sort: sp.sort, page: sp.page });
  const { categories: cats, brands, budgets: BUDGETS, sorts: SORTS } = res;
  const cat = cats.find((c) => c.slug === sp.category);
  const title = sp.q ? `Results for “${sp.q}”` : cat?.name ?? (sp.brand ? sp.brand : sp.pet === "dog" ? "For dogs" : sp.pet === "cat" ? "For cats" : "All products");

  const chips: { label: string; href: string }[] = [];
  // labels render with a close icon
  if (sp.q) chips.push({ label: `“${sp.q}”`, href: href(sp, { q: undefined }) });
  if (sp.pet) chips.push({ label: sp.pet === "dog" ? "Dogs" : "Cats", href: href(sp, { pet: undefined }) });
  if (cat) chips.push({ label: cat.name, href: href(sp, { category: undefined }) });
  if (sp.brand) chips.push({ label: sp.brand, href: href(sp, { brand: undefined }) });
  if (sp.max) chips.push({ label: `Under ₹${sp.max}`, href: href(sp, { max: undefined }) });

  // Long brand list: show the biggest few (plus the selected one), the rest behind "Show all".
  const TOP_BRANDS = 8;
  const topBrands = brands.filter((b, i) => i < TOP_BRANDS || b.brand === sp.brand);
  const moreBrands = brands.filter((b) => !topBrands.includes(b));
  const brandLink = (b: (typeof brands)[number]) => (
    <Link key={b.brand} href={href(sp, { brand: b.brand })} className={sp.brand === b.brand ? "is-on" : ""}>
      <span>{b.brand}</span><small>{b.count}</small>
    </Link>
  );

  const filters = (
    <aside className="filters" aria-label="Filters">
      <div>
        <h3>Pet</h3>
        <div className="filters__list">
          <Link href={href(sp, { pet: undefined, page: undefined })} className={!sp.pet ? "is-on" : ""}>All pets</Link>
          <Link href={href(sp, { pet: "dog" })} className={sp.pet === "dog" ? "is-on" : ""}>Dogs</Link>
          <Link href={href(sp, { pet: "cat" })} className={sp.pet === "cat" ? "is-on" : ""}>Cats</Link>
        </div>
      </div>
      <div>
        <h3>Category</h3>
        <div className="filters__list">
          <Link href={href(sp, { category: undefined })} className={!sp.category ? "is-on" : ""}>All categories</Link>
          {cats.map((c) => (
            <Link key={c.slug} href={href(sp, { category: c.slug })} className={sp.category === c.slug ? "is-on" : ""}>
              <span>{c.name}</span><small>{c._count.products}</small>
            </Link>
          ))}
        </div>
      </div>
      <div>
        <h3>Budget</h3>
        <div className="filters__list">
          <Link href={href(sp, { max: undefined })} className={!sp.max ? "is-on" : ""}>Any price</Link>
          {BUDGETS.map((b) => (
            <Link key={b.key} href={href(sp, { max: String(b.max) })} className={sp.max === String(b.max) ? "is-on" : ""}>{b.label}</Link>
          ))}
        </div>
      </div>
      <div>
        <h3>Brand</h3>
        <div className="filters__list">
          <Link href={href(sp, { brand: undefined })} className={!sp.brand ? "is-on" : ""}>All brands</Link>
          {topBrands.map(brandLink)}
        </div>
        {moreBrands.length > 0 && (
          <details className="filters__more">
            <summary>Show all {brands.length} brands</summary>
            <div className="filters__list">{moreBrands.map(brandLink)}</div>
          </details>
        )}
      </div>
    </aside>
  );

  return (
    <>
      <div className="phead phead--band">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/shop">Shop</Link>{cat && <> / <span>{cat.name}</span></>}</nav>
          <h1>{title}</h1>
          <p>{cat?.description || `Packed at our Vasai West store and delivered the same day when you order before ${CUTOFF_LABEL}.`}</p>
        </div>
      </div>
      <div className="wrap shop">
        <div className="hide-md-down">{filters}</div>
        <div>
          {/* keyed by the query so it remounts (closed) after picking a filter */}
          <details className="filters__mob" key={href(sp, {}) + (sp.page ?? "")}>
            <summary className="btn btn--outline btn--sm"><FilterIcon size={16} /> Filters {chips.length ? `(${chips.length})` : ""}</summary>
            {filters}
          </details>
          <div className="shopbar">
            <div className="shopbar__count">
              <b>{res.total}</b> products
              {chips.length > 0 && (
                <div className="active-filters" style={{ marginTop: 8 }}>
                  {chips.map((c) => <Link key={c.label} href={c.href}>{c.label} <CloseIcon size={13} /></Link>)}
                  <Link href="/shop">Clear all</Link>
                </div>
              )}
            </div>
            <SortSelect value={sp.sort ?? "popular"} options={SORTS} />
          </div>
          {res.items.length ? (
            <div className="grid">
              {res.items.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="empty">
              <span className="empty__ico"><PawIcon size={28} /></span>
              <b>No products match these filters.</b>
              <p>Try removing a filter, or browse the full catalogue.</p>
              <Link href="/shop" className="btn btn--primary">See all products</Link>
            </div>
          )}
          {res.pages > 1 && (
            <nav className="pager" aria-label="Pages">
              {res.page > 1 && <Link href={href(sp, {}) + (href(sp, {}).includes("?") ? "&" : "?") + `page=${res.page - 1}`}>Prev</Link>}
              {Array.from({ length: res.pages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === res.pages || Math.abs(n - res.page) <= 2)
                .map((n, i, arr) => (
                  <span key={n} style={{ display: "contents" }}>
                    {i > 0 && n - arr[i - 1] > 1 && <span>…</span>}
                    <Link href={href(sp, {}) + (href(sp, {}).includes("?") ? "&" : "?") + `page=${n}`} className={n === res.page ? "is-on" : ""} aria-current={n === res.page ? "page" : undefined}>{n}</Link>
                  </span>
                ))}
              {res.page < res.pages && <Link href={href(sp, {}) + (href(sp, {}).includes("?") ? "&" : "?") + `page=${res.page + 1}`}>Next</Link>}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
