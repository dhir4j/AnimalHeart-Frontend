"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/Icons";

export type TabDef = { key: string; label: string; content: React.ReactNode };

/** Tabs on desktop, accordion on mobile (same panels; CSS shows one header style or the other). */
export function ProductTabs({ tabs, initial }: { tabs: TabDef[]; initial?: string }) {
  const [active, setActive] = useState<string | null>(initial ?? tabs[0]?.key ?? null);
  const select = (k: string) => setActive(k);
  return (
    <div className="ptabs" id="details">
      <div className="ptabs__list" role="tablist" aria-label="Product details">
        {tabs.map((t, idx) => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            role="tab"
            type="button"
            aria-selected={active === t.key}
            aria-controls={`panel-${t.key}`}
            tabIndex={active === t.key ? 0 : -1}
            onClick={() => select(t.key)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!d) return;
              const next = tabs[(idx + d + tabs.length) % tabs.length];
              select(next.key);
              document.getElementById(`tab-${next.key}`)?.focus();
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <section key={t.key} className={"ptabs__item" + (active === t.key ? " is-open" : "")}>
          <button type="button" className="ptabs__acc" aria-expanded={active === t.key} aria-controls={`panel-${t.key}`} onClick={() => setActive(active === t.key ? null : t.key)}>
            {t.label}
            <ChevronDownIcon size={18} />
          </button>
          <div className="ptabs__panel" id={`panel-${t.key}`} role="tabpanel" aria-labelledby={`tab-${t.key}`}>
            {t.content}
          </div>
        </section>
      ))}
    </div>
  );
}
