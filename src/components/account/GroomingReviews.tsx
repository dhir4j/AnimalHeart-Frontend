import type { GroomingReviewItem, RatingSummary } from "@/lib/types";
import { Stars } from "./AccountForms";
import "@/app/account/account.css";

/** "What pet parents say" on /grooming. Renders nothing until there are published reviews. */
export function GroomingReviews({ summary, reviews }: { summary: RatingSummary; reviews: GroomingReviewItem[] }) {
  if (!summary.count) return null;
  return (
    <section className="section section--flush-top">
      <div className="wrap">
        <div className="grev__head">
          <div><small className="eyebrow">Reviews</small><h2 className="grev__title">What pet parents say</h2></div>
          <div className="grev__score">
            <b>{summary.avg.toFixed(1)}</b>
            <div><Stars value={summary.avg} size={18} /><small>{summary.count} review{summary.count === 1 ? "" : "s"} from grooming visits</small></div>
          </div>
        </div>
        <div className="grev__grid">
          {reviews.map((r) => (
            <article key={r.id} className="grev__card">
              <Stars value={r.rating} />
              {r.body && <p>{r.body}</p>}
              <footer><b>{r.author}</b> · {r.packageName} · {r.petType === "cat" ? "Cat" : "Dog"}</footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
