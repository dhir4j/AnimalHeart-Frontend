"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowIcon, PauseIcon, PlayIcon } from "./Icons";

export type HeroMessage = {
  key: string;
  tab: string;
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
};

const ROTATE_MS = 6000;

/** Full-bleed looping video with rotating messages about food, treats, litter, grooming and delivery. */
export function HeroVideo({ messages }: { messages: HeroMessage[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false); // hover / keyboard focus inside the hero
  const [stopped, setStopped] = useState(false); // pause button, or reduced motion
  const video = useRef<HTMLVideoElement>(null);
  const n = messages.length;

  // Respect reduced motion: show the poster frame and don't rotate.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStopped(true);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (stopped) v.pause();
    else v.play().catch(() => {});
  }, [stopped]);

  useEffect(() => {
    if (stopped || hold || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), ROTATE_MS);
    return () => clearTimeout(t);
  }, [i, stopped, hold, n]);

  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = tabs.current?.children[i] as HTMLElement | undefined;
    const box = tabs.current;
    if (el && box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - 8, behavior: "smooth" });
  }, [i]);

  const m = messages[i];
  return (
    <section
      className={"vhero" + (stopped || hold ? " is-held" : "")}
      aria-label="Animal Heart: pet food, treats, litter and grooming in Vasai Virar"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <video ref={video} className="vhero__video" autoPlay muted loop playsInline preload="metadata" poster="/video/hero-poster.webp" aria-hidden="true" tabIndex={-1}>
        <source src="/video/hero.webm" type="video/webm" />
        <source src="/video/hero.mp4" type="video/mp4" />
      </video>
      <div className="vhero__shade" />

      <div className="wrap vhero__in">
        <div className="vhero__copy" key={m.key}>
          <small className="eyebrow">{m.eyebrow}</small>
          {i === 0 ? <h1>{m.title}</h1> : <h2>{m.title}</h2>}
          <p>{m.body}</p>
          <div className="vhero__ctas">
            <Link href={m.primary.href} className="btn btn--cta btn--lg">{m.primary.label} <ArrowIcon size={16} /></Link>
            {m.secondary && <Link href={m.secondary.href} className="btn btn--outline-light btn--lg">{m.secondary.label}</Link>}
          </div>
        </div>

        <div className="vhero__bar">
          <div className="vhero__tabs" role="tablist" aria-label="What we offer" ref={tabs}>
            {messages.map((x, k) => (
              <button
                key={x.key}
                role="tab"
                aria-selected={k === i}
                className={k === i ? "is-on" : ""}
                onClick={() => setI(k)}
                style={{ "--dur": `${ROTATE_MS}ms` } as React.CSSProperties}
              >
                {x.tab}
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
          <button className="vhero__pause" onClick={() => setStopped((s) => !s)} aria-label={stopped ? "Play video and slides" : "Pause video and slides"}>
            {stopped ? <PlayIcon size={16} /> : <PauseIcon size={16} />}
          </button>
        </div>
      </div>
    </section>
  );
}
