"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Existing = { rating: number; title: string | null; body: string } | null;

export function ReviewForm({ productId, existing }: { productId: string; existing: Existing }) {
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
  const shown = hover || rating;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setMsg({ ok: false, text: "Please choose a star rating." });
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/reviews/product", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not save your review.");
      setMsg({ ok: true, text: existing ? "Your review is updated." : "Thanks! Your review is live." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="rform" onSubmit={submit}>
      <b className="rform__title">{existing ? "Edit your review" : "Write a review"}</b>
      <div className="rform__stars" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={n <= shown ? "is-on" : ""}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
          >
            <svg width="28" height="28" viewBox="0 0 24 24"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" /></svg>
          </button>
        ))}
        <span className="rform__hint">{labels[shown]}</span>
      </div>
      <label className="field">
        <span>Title <small>(optional)</small></span>
        <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Sum it up in a few words" />
      </label>
      <label className="field">
        <span>Your review</span>
        <textarea className="input" rows={4} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} placeholder="How did your pet like it? Pack size, freshness, value…" />
      </label>
      {msg && <p className={msg.ok ? "rform__ok" : "rform__err"} role="status">{msg.text}</p>}
      <button className="btn btn--primary" disabled={busy}>{busy ? "Saving…" : existing ? "Update review" : "Post review"}</button>
    </form>
  );
}
