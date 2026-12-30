"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronIcon, PawIcon } from "@/components/Icons";

/** Main image + thumbnails. On mobile the main area is a swipeable scroll-snap strip. */
export function Gallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const n = images.length;

  // Keep the strip and the selected thumbnail in sync (thumb click -> scroll; swipe -> index).
  const go = (k: number) => {
    const next = (k + n) % n;
    setI(next);
    const el = track.current;
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(() => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))), 80);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  if (!n) {
    return (
      <div className="gallery">
        <div className="gallery__main"><span className="pcard__noimg"><PawIcon size={64} /></span></div>
      </div>
    );
  }

  return (
    <div className="gallery" onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <div className="gallery__main">
        <div className="gallery__track" ref={track} tabIndex={0} aria-label={`${name} images, ${i + 1} of ${n}`} aria-roledescription="carousel">
          {images.map((im, k) => (
            <div className="gallery__slide" key={im.url + k} aria-hidden={k !== i}>
              <Image src={im.url} alt={im.alt || name} fill priority={k === 0} sizes="(max-width: 980px) 100vw, 600px" />
            </div>
          ))}
        </div>
        {n > 1 && (
          <>
            <button type="button" className="gallery__nav gallery__nav--prev" aria-label="Previous image" onClick={() => go(i - 1)}><ChevronIcon size={18} /></button>
            <button type="button" className="gallery__nav gallery__nav--next" aria-label="Next image" onClick={() => go(i + 1)}><ChevronIcon size={18} /></button>
            <span className="gallery__count">{i + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="gallery__thumbs" role="tablist" aria-label="Choose image">
          {images.map((im, k) => (
            <button key={im.url + k} type="button" role="tab" aria-selected={k === i} aria-label={`Image ${k + 1}`} onClick={() => go(k)}>
              <Image src={im.url} alt="" fill sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
