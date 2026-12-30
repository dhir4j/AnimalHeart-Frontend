"use client";

import { useId, useState } from "react";
import { ChevronDownIcon } from "./Icons";

/** Link group: always open on desktop, an accordion on mobile (CSS decides which header shows). */
export function FooterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={"fgroup" + (open ? " is-open" : "")}>
      <h4 className="fgroup__title">{title}</h4>
      <button type="button" className="fgroup__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {title}
        <ChevronDownIcon size={18} />
      </button>
      <div className="fgroup__links" id={id}>
        {children}
      </div>
    </div>
  );
}
