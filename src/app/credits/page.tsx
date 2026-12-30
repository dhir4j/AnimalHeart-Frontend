import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { IMG } from "@/lib/images";

export const metadata: Metadata = { title: "Photo credits" };

export default function Credits() {
  const list = Object.values(IMG);
  return (
    <>
      <div className="phead phead--band">
        <div className="wrap">
          <nav className="crumbs"><Link href="/">Home</Link> / <span>Photo credits</span></nav>
          <h1>Photo credits</h1>
          <p>The photographs on this site are used under open licences. Thank you to the photographers who shared them.</p>
        </div>
      </div>
      <div className="wrap" style={{ paddingTop: 40 }}>
        <div className="credits">
          {list.map((c) => (
            <div key={c.src} className="credit">
              <div className="credit__img"><Image src={c.src} alt={c.alt} fill sizes="320px" /></div>
              <div>
                <p><b>{c.title || c.alt}</b></p>
                <p>By {c.creator || "unknown author"} · {c.license_url ? <a href={c.license_url} target="_blank" rel="noreferrer">{c.license}</a> : c.license}</p>
                <p><a href={c.source} target="_blank" rel="noreferrer">Source</a>{c.modified ? " · cropped / resized" : " · resized"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
