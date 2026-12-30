import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { BuyBox } from "./BuyBox";
import { Gallery } from "./Gallery";
import { ProductTabs, type TabDef } from "./ProductTabs";
import { ReviewForm } from "./ReviewForm";
import { ProductText, plainSnippet } from "./ProductText";
import { Rail } from "@/components/RailTabs";
import { Stars } from "@/components/Stars";
import { ArrowIcon, CashIcon, CheckIcon, ShieldIcon, TagIcon, TruckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { product: p } = await api.product((await params).slug);
  return { title: `${p.brand} ${p.name}`, description: plainSnippet(p.description ?? "") };
}

const BADGE_ICON = { brand: TagIcon, safe: ShieldIcon, nonreturn: CashIcon, shipping: TruckIcon } as const;

function NonReturnIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 9" /><path d="M20 4v5h-5" /><path d="M5 5l14 14" />
    </svg>
  );
}

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  // 404 (missing, hidden or no active pack) -> notFound() inside api.product.
  const data = await api.product(slug);
  const { product: p, images, infoRows, rating: summary, reviews, related, viewer, policies } = data;
  const card = p;
  const mine = viewer.myReview;

  const tabs: TabDef[] = [
    {
      key: "description",
      label: "Description",
      content: <ProductText text={p.descriptionText} />,
    },
    {
      key: "info",
      label: "Additional information",
      content: (
        <table className="infotable">
          <tbody>
            {infoRows.map((r) => (
              <tr key={r.label}><th scope="row">{r.label}</th><td>{r.value}</td></tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      key: "reviews",
      label: `Reviews (${summary.count})`,
      content: (
        <div className="reviews">
          <div className="reviews__summary">
            <div className="reviews__avg">
              <b>{summary.count ? summary.avg.toFixed(1) : "–"}</b>
              <Stars value={summary.avg} size={18} />
              <small>{summary.count ? `${summary.count} review${summary.count > 1 ? "s" : ""}` : "No reviews yet"}</small>
            </div>
            <ul className="reviews__dist" aria-label="Rating distribution">
              {([5, 4, 3, 2, 1] as const).map((n) => {
                const c = summary.dist[n] ?? 0;
                return (
                  <li key={n}>
                    <span>{n} star</span>
                    <i><em style={{ width: `${summary.count ? (c / summary.count) * 100 : 0}%` }} /></i>
                    <small>{c}</small>
                  </li>
                );
              })}
            </ul>
            <div className="reviews__write">
              {viewer.loggedIn ? (
                <ReviewForm productId={p.id} existing={mine ? { rating: mine.rating, title: mine.title, body: mine.body } : null} />
              ) : (
                <div className="reviews__login">
                  <b>Bought this for your pet?</b>
                  <p>Share how it went to help other pet parents.</p>
                  <Link href={`/login?next=${encodeURIComponent(`/product/${slug}#details`)}`} className="btn btn--primary">Log in to write a review</Link>
                </div>
              )}
            </div>
          </div>
          {reviews.length > 0 ? (
            <ul className="reviews__list">
              {reviews.map((r) => (
                <li key={r.id} className="review">
                  <div className="review__head">
                    <Stars value={r.rating} size={15} />
                    {r.title && <b>{r.title}</b>}
                  </div>
                  {r.body && <p>{r.body}</p>}
                  <small className="review__by">
                    {r.author} · {fmtDay(r.createdAt)}
                    {r.verified && <span className="review__verified"><CheckIcon size={13} /> Verified purchase</span>}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="reviews__none">Be the first to review this product.</p>
          )}
        </div>
      ),
    },
    {
      key: "manufacturer",
      label: "Manufacturer details",
      content: <ProductText text={p.manufacturerText} />,
    },
    {
      key: "shipping",
      label: "Shipping policy",
      content: <div className="pdesc">{policies.shipping.map((t) => <p key={t}>{t}</p>)}</div>,
    },
    {
      key: "cancellation",
      label: "Cancellation policy",
      content: (
        <div className="pdesc">
          {policies.cancellation.map((t) => <p key={t}>{t}</p>)}
          <p><Link href="/return-refund-policy" className="link-arrow">Full returns &amp; refunds policy <ArrowIcon size={14} /></Link></p>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${p.categorySlug}`}>{p.category}</Link> / <span>{p.name}</span>
        </nav>
        <div className="pdp">
          <Gallery images={images.map((im) => ({ url: im.url, alt: im.alt ?? p.name }))} name={p.name} />
          <div className="pdp__info">
            <Link href={`/shop?brand=${encodeURIComponent(p.brand)}`} className="pdp__brand">{p.brand}</Link>
            <h1>{p.name}</h1>
            <a href="#details" className="pdp__rating">
              <Stars value={summary.avg} size={16} />
              {summary.count ? <><b>{summary.avg.toFixed(1)}</b> <span>({summary.count} review{summary.count > 1 ? "s" : ""})</span></> : <span>No reviews yet</span>}
            </a>
            <BuyBox p={card} />
            <ul className="trust" aria-label="Why shop with us">
              {policies.trustBadges.map((b) => {
                const Ico = b.key === "nonreturn" ? NonReturnIcon : BADGE_ICON[b.key as keyof typeof BADGE_ICON] ?? TagIcon;
                return (
                  <li key={b.key}>
                    <span className="trust__ico"><Ico size={22} /></span>
                    <b>{b.title}</b>
                    <small>{b.note}</small>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <ProductTabs tabs={tabs} />
      </div>
      {related.length > 0 && (
        <section className="band band--sand">
          <div className="wrap">
            <div className="shead"><div><small className="eyebrow">More in {p.category}</small><h2>You may also like</h2></div><Link href={`/shop?category=${p.categorySlug}`} className="link-arrow">View all <ArrowIcon size={15} /></Link></div>
            <Rail items={related} />
          </div>
        </section>
      )}
    </>
  );
}
