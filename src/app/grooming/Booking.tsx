"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SIZES, STORE, dayParts, fmtDate, fmtTime, istDate, istMinutes, toMinutes, addDays, packagePrice, quote, slotEnd, type GroomingCatalog, type PackageKey, type PetType, type SizeKey } from "@/lib/shared";
import Link from "next/link";
import { CatIcon, CheckIcon, ClockIcon, DogIcon } from "@/components/Icons";
import { payOnline } from "@/lib/razorpay";

type Day = { date: string; closed?: boolean; slots: { slot: string; available: boolean; blocked?: boolean }[] };
type Me = { name: string; phone: string } | null;

// Choices made before logging in survive the trip to /login or /signup and back.
const DRAFT_KEY = "ah:groom-draft";
type Draft = { pet: PetType; size: SizeKey; pkg: string; addons: string[]; date?: string; slot: string | null; petName: string; notes: string };

export function Booking({ initialDays, catalog, me, online }: { initialDays: Day[]; catalog: GroomingCatalog; me: Me; online: boolean }) {
  const router = useRouter();
  const [days, setDays] = useState<Day[]>(initialDays);
  const [pet, setPet] = useState<PetType>("dog");
  const [size, setSize] = useState<SizeKey>("M");
  const [pkg, setPkg] = useState<PackageKey>(() => (catalog.packages.find((p) => p.popular) ?? catalog.packages[0]).key);
  const [addons, setAddons] = useState<string[]>([]);
  const [date, setDate] = useState(() => initialDays.find((d) => !d.closed && d.slots.some((s) => s.available))?.date ?? initialDays[0]?.date);
  const [slot, setSlot] = useState<string | null>(null);
  const [form, setForm] = useState({ customerName: me?.name ?? "", petName: "", notes: "" });
  const [err, setErr] = useState("");
  // Phones show one step at a time (CSS hides the rest); desktop shows them all.
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [pay, setPay] = useState<"STORE" | "ONLINE">("STORE");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/grooming/slots", { cache: "no-store" });
      const data = await res.json();
      setDays(data.days);
    } catch {}
  }, []);

  // Keep availability fresh while the page is open.
  useEffect(() => {
    const t = setInterval(refresh, 60_000);
    return () => clearInterval(t);
  }, [refresh]);

  const day = days.find((d) => d.date === date);
  // Keep the chosen day chip in view in the swipeable strip on phones.
  const daysRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = daysRef.current;
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (box && el && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - box.offsetLeft - 8, behavior: "smooth" });
  }, [date]);
  useEffect(() => {
    if (slot && !day?.slots.find((s) => s.slot === slot)?.available) setSlot(null);
  }, [day, slot]);
  // If the chosen day closes (leave) or fills up, jump to the first day that still has a free slot.
  useEffect(() => {
    if (day && !day.closed && day.slots.some((s) => s.available)) return;
    const next = days.find((d) => !d.closed && d.slots.some((s) => s.available));
    if (next && next.date !== date) setDate(next.date);
  }, [days, day, date]);

  // Restore a draft saved before login; ignore anything the catalogue or calendar no longer offers.
  useEffect(() => {
    let d: Draft | null = null;
    try {
      d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
    if (!d) return;
    if (d.pet === "dog" || d.pet === "cat") setPet(d.pet);
    if (["S", "M", "L"].includes(d.size)) setSize(d.size);
    if (catalog.packages.some((p) => p.key === d.pkg)) setPkg(d.pkg);
    setAddons((d.addons ?? []).filter((k) => catalog.addons.some((a) => a.key === k)));
    const dd = initialDays.find((x) => x.date === d.date && !x.closed);
    if (dd) {
      setDate(dd.date);
      if (d.slot && dd.slots.find((s) => s.slot === d.slot)?.available) {
        setSlot(d.slot);
        setStep(5);
      } else setStep(4);
    }
    setForm((f) => ({ ...f, petName: d.petName ?? "", notes: d.notes ?? "" }));
  }, [catalog, initialDays]);

  function saveDraft() {
    const d: Draft = { pet, size, pkg, addons, date, slot, petName: form.petName, notes: form.notes };
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch {}
  }
  const authHref = (to: "login" | "signup") => `/${to}?next=${encodeURIComponent("/grooming#book")}`;

  const q = useMemo(() => quote(catalog, pet, size, pkg, addons), [catalog, pet, size, pkg, addons]);
  const today = istDate();
  const label = (d: string) => (d === today ? "Today" : d === addDays(today, 1) ? "Tomorrow" : dayParts(d).weekday);
  const sizeName = SIZES[pet].find((s) => s.key === size)?.name;
  const nowMin = istMinutes();
  const slotState = (d: string, s: Day["slots"][number]) =>
    s.available ? "Available" : s.blocked ? "Unavailable" : d === today && toMinutes(s.slot) <= nowMin ? "Time passed" : "Booked";

  const STEPS = ["Your pet", "Package", "Extras", "Date & time", "Your details"];
  const canLeave = (n: number) => (n === 4 ? !!slot : true);
  const formRef = useRef<HTMLFormElement>(null);
  function goTo(n: number) {
    setStep(n);
    // Bring the new step into view under the sticky header.
    requestAnimationFrame(() => {
      const top = formRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > 200) window.scrollTo({ top: window.scrollY + top - 140, behavior: "smooth" });
    });
  }
  const sec = (n: number) => "gstep" + (step === n ? " is-current" : "");

  async function book(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!me) {
      saveDraft();
      router.push(authHref("login"));
      return;
    }
    if (!slot) {
      setErr("Please choose a time slot.");
      return;
    }
    setBusy(true);
    if (pay === "ONLINE") {
      // The slot is held while Razorpay Checkout is open; the booking is written once payment is verified.
      const r = await payOnline({ kind: "booking", petType: pet, size, packageKey: pkg, addons, date, slot, ...form });
      if (r.ok) return router.push(r.url);
      if (r.login) {
        saveDraft();
        return router.push(authHref("login"));
      }
      setErr(r.message);
      setBusy(false);
      await refresh();
      return;
    }
    const res = await fetch("/api/grooming/book", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ petType: pet, size, packageKey: pkg, addons, date, slot, ...form }),
    });
    const data = await res.json();
    if (res.status === 401) {
      // Session expired mid-booking: keep the choices and send them to log in again.
      saveDraft();
      router.push(authHref("login"));
      return;
    }
    if (!res.ok) {
      setErr(data.error);
      setBusy(false);
      await refresh();
      if (res.status === 409) goTo(4);
      return;
    }
    router.push(`/grooming/booked/${data.code}`);
  }

  return (
    <form className="gbook" id="book" onSubmit={book} data-step={step} ref={formRef}>
      <div>
        <div className="wiz" aria-label="Booking progress">
          <div className="wiz__top"><b>Step {step} of {STEPS.length}</b><span>{STEPS[step - 1]}</span></div>
          <ol className="wiz__bar">
            {STEPS.map((label, k) => (
              <li key={label} className={k + 1 < step ? "is-done" : k + 1 === step ? "is-on" : ""}>
                <button type="button" aria-label={`Step ${k + 1}: ${label}`} aria-current={k + 1 === step ? "step" : undefined} disabled={k + 1 > step} onClick={() => goTo(k + 1)} />
              </li>
            ))}
          </ol>
          {err && <p className="err" role="alert">{err}</p>}
        </div>
        <section className={sec(1)}>
          <div className="gstep__head"><span className="gstep__n">1</span><div><h2>Who is being groomed?</h2><p>Prices change with size: a bigger coat needs a longer session.</p></div></div>
          <div className="seg" role="group" aria-label="Pet type">
            <button type="button" aria-pressed={pet === "dog"} onClick={() => setPet("dog")} className="row"><DogIcon size={18} /> Dog</button>
            <button type="button" aria-pressed={pet === "cat"} onClick={() => setPet("cat")} className="row"><CatIcon size={18} /> Cat</button>
          </div>
          <div className="opts">
            {SIZES[pet].map((s) => (
              <button type="button" key={s.key} className="opt" aria-pressed={size === s.key} onClick={() => setSize(s.key)}>
                <b>{s.name}</b><small>{s.detail}</small>
              </button>
            ))}
          </div>
        </section>

        <section className={sec(2)}>
          <div className="gstep__head"><span className="gstep__n">2</span><div><h2>Pick a package</h2><p>Each package builds on the one before it.</p></div></div>
          <div className="pkgs">
            {catalog.packages.map((p) => {
              const price = packagePrice(p, pet, size);
              const base = p.prices[pet][size];
              return (
                <button type="button" key={p.key} className="pkg" aria-pressed={pkg === p.key} onClick={() => setPkg(p.key)}>
                  <div className="pkg__flags">
                    {p.popular && <span className="flag flag--tag">Most booked</span>}
                    {p.offerLabel && <span className="flag flag--off">{p.offerLabel}</span>}
                    {!p.offerLabel && (p.discountPct ?? 0) > 0 && <span className="flag flag--off">{p.discountPct}% off</span>}
                  </div>
                  <div className="pkg__top"><b>{p.name}</b>{p.duration && <span><ClockIcon size={13} /> {p.duration}</span>}</div>
                  {p.blurb && <p>{p.blurb}</p>}
                  {p.includes.length > 0 && <ul>{p.includes.map((i) => <li key={i}><CheckIcon size={14} />{i}</li>)}</ul>}
                  <div className="pkg__price">
                    <b>₹{price.toLocaleString("en-IN")}</b>
                    {price < base && <s>₹{base.toLocaleString("en-IN")}</s>}
                    <small>for {sizeName?.toLowerCase()}</small>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className={sec(3)}>
          <div className="gstep__head"><span className="gstep__n">3</span><div><h2>Add anything extra</h2><p>Optional. Leave these unchecked if you&apos;re not sure.</p></div></div>
          <div className="addons">
            {catalog.addons.map((a) => {
              const on = addons.includes(a.key);
              return (
                <label key={a.key} className={"addon" + (on ? " is-on" : "")}>
                  <input type="checkbox" checked={on} onChange={() => setAddons((x) => (on ? x.filter((k) => k !== a.key) : [...x, a.key]))} />
                  <span><b>{a.name}</b><small>{a.detail}</small></span>
                  <b>+ ₹{a.price}</b>
                </label>
              );
            })}
          </div>
        </section>

        <section className={sec(4)}>
          <div className="gstep__head"><span className="gstep__n">4</span><div><h2>Choose a date & time</h2><p>90-minute slots from 12:00 pm to 7:30 pm.<span className="hide-sm"> Times that have passed, are booked, or when our groomer is away can&apos;t be picked.</span></p></div></div>
          <div className="days" role="group" aria-label="Date" ref={daysRef}>
            {days.map((d) => {
              const free = d.closed ? 0 : d.slots.filter((s) => s.available).length;
              const p = dayParts(d.date);
              return (
                <button type="button" key={d.date} className={d.closed ? "day is-closed" : "day"} aria-pressed={date === d.date} disabled={!free} onClick={() => { setDate(d.date); setSlot(null); }}>
                  <small>{label(d.date)}</small>
                  <b>{p.day}</b>
                  <small>{p.month}</small>
                  <em className={free ? "" : "is-full"}>{d.closed ? "Closed" : free ? `${free} free` : "Full"}</em>
                </button>
              );
            })}
          </div>
          <div className="slots" role="group" aria-label="Time slot">
            {day?.slots.map((s) => (
              <button type="button" key={s.slot} className={s.blocked ? "slot is-blocked" : "slot"} disabled={!s.available} aria-pressed={slot === s.slot} onClick={() => setSlot(s.slot)}>
                <span className="slot__time"><b>{fmtTime(s.slot)}</b> <span>– {fmtTime(slotEnd(s.slot))}</span></span>
                <small className={`slot__state slot__state--${slotState(date, s).split(" ")[0].toLowerCase()}`}>{slot === s.slot ? <><CheckIcon size={13} /> Selected</> : slotState(date, s)}</small>
              </button>
            ))}
          </div>
        </section>

        <section className={sec(5)}>
          <div className="gstep__head"><span className="gstep__n">5</span><div><h2>Your details</h2><p>{me ? "We'll call this number to confirm your appointment." : "Log in or create a free account to book. Your choices are kept."}</p></div></div>
          {me ? (
            <>
              <div className="fields2">
                <div className="field"><label htmlFor="gn">Full name</label><input id="gn" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} autoComplete="name" /></div>
                <div className="field"><label htmlFor="gp">Mobile number</label><input id="gp" value={`+91 ${me.phone}`} readOnly aria-readonly="true" /><small className="hint">From your account</small></div>
              </div>
              <div className="field"><label htmlFor="gpn">Pet&apos;s name <small>(optional)</small></label><input id="gpn" value={form.petName} onChange={(e) => setForm({ ...form, petName: e.target.value })} /></div>
              <div className="field"><label htmlFor="gno">Anything we should know? <small>(optional)</small></label><textarea id="gno" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Sensitivities, matting, temperament…" /></div>
            </>
          ) : (
            <div className="authgate">
              <p><b>Booking needs an account.</b> It takes a minute with your mobile number and a one-time code, and lets you see, track and rate your visits.</p>
              <div className="authgate__btns">
                <Link href={authHref("login")} className="btn btn--primary btn--lg" onClick={saveDraft}>Log in to book</Link>
                <Link href={authHref("signup")} className="btn btn--outline btn--lg" onClick={saveDraft}>Create an account</Link>
              </div>
            </div>
          )}
        </section>
      </div>

      <aside className="card summary">
        <small className="eyebrow">Your visit</small>
        <h2 style={{ marginTop: 4 }}>Booking summary</h2>
        <div className="gsum__meta">
          <span>{pet === "dog" ? "Dog" : "Cat"} · {sizeName}</span>
          <b>{date ? fmtDate(date) : "Choose a date"} · {slot ? `${fmtTime(slot)} – ${fmtTime(slotEnd(slot))}` : "Choose a time"}</b>
        </div>
        <div className="gsum__line"><span>{q.pkg.name}</span><span>{q.packagePrice < q.basePrice && <s>₹{q.basePrice.toLocaleString("en-IN")}</s>}₹{q.packagePrice.toLocaleString("en-IN")}</span></div>
        {q.addons.map((a) => <div key={a.key} className="gsum__line"><span>+ {a.name}</span><span>₹{a.price}</span></div>)}
        <div className="sumrow sumrow--total"><span>{pay === "ONLINE" ? "Pay now" : "Pay at the store"}</span><span>₹{q.total.toLocaleString("en-IN")}</span></div>
        <div className="paym" style={{ marginTop: 12 }}>
          <label className={pay === "STORE" ? "is-on" : ""}><input type="radio" name="gpay" checked={pay === "STORE"} onChange={() => setPay("STORE")} /><span><b>Pay at store</b><small>Cash or UPI after the groom</small></span></label>
          {online ? (
            <label className={pay === "ONLINE" ? "is-on" : ""}><input type="radio" name="gpay" checked={pay === "ONLINE"} onChange={() => setPay("ONLINE")} /><span><b>Pay online</b><small>Prepay to skip the counter · UPI, cards</small></span></label>
          ) : (
            <label className="is-off" aria-disabled="true"><input type="radio" name="gpay" disabled /><span><b>Pay online</b><small>Prepay to skip the counter</small></span><span className="soon">Coming soon</span></label>
          )}
        </div>
        {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}
        <button className="btn btn--primary btn--block btn--lg" style={{ marginTop: 14 }} disabled={busy}>{!me ? "Log in to book" : busy ? (pay === "ONLINE" ? "Opening payment…" : "Booking…") : !slot ? "Choose a time to book" : pay === "ONLINE" ? `Pay ₹${q.total.toLocaleString("en-IN")} & book` : "Book this slot"}</button>
        <p className="note">At our store: {STORE.shortAddress}. {me ? "We'll call you on your account number to confirm." : "You'll log in with a one-time code, then come straight back here."}</p>
      </aside>

      <div className="wizbar">
        <div className="wizbar__sum"><small>{step < 5 ? q.pkg.name : pay === "ONLINE" ? "Pay now" : "Pay at the store"}</small><b>₹{q.total.toLocaleString("en-IN")}</b></div>
        {step > 1 && <button type="button" className="btn btn--outline" onClick={() => goTo(step - 1)}>Back</button>}
        {step < 5 ? (
          // Distinct keys: reusing one DOM node would turn the "Next" tap into a form submit as it re-renders.
          <button key="next" type="button" className="btn btn--primary" disabled={!canLeave(step)} onClick={() => goTo(step + 1)}>
            {step === 4 && !slot ? "Pick a time" : `Next: ${STEPS[step]}`}
          </button>
        ) : (
          <button key="submit" type="submit" className="btn btn--primary" disabled={busy}>{!me ? "Log in to book" : busy ? (pay === "ONLINE" ? "Opening payment…" : "Booking…") : pay === "ONLINE" ? "Pay & book" : "Book this slot"}</button>
        )}
      </div>
    </form>
  );
}
