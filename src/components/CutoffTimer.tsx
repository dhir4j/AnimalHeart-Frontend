"use client";

import { useEffect, useState } from "react";
import { SAME_DAY_CUTOFF, istMinutes, toMinutes } from "@/lib/shared";
import { ClockIcon } from "./Icons";

/** "Order in 2 h 14 min for delivery today" — rendered after mount so server and client clocks can't disagree. */
export function CutoffTimer() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(istMinutes());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  if (now == null) return <p className="cutoff" aria-hidden="true">&nbsp;</p>;
  const left = toMinutes(SAME_DAY_CUTOFF) - now;
  const h = Math.floor(left / 60), m = left % 60;
  return (
    <p className={"cutoff" + (left > 0 ? "" : " is-late")} role="status">
      <span className="cutoff__dot" aria-hidden="true" />
      <ClockIcon size={16} />
      {left > 0 ? (
        <span>Order in <b>{h > 0 ? `${h} h ` : ""}{m} min</b> for delivery <b>today</b></span>
      ) : (
        <span>Order now for delivery <b>tomorrow</b></span>
      )}
    </p>
  );
}
