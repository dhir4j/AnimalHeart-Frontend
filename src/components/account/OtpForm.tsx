"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Purpose = "login" | "signup";

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

type Demo = { phone: string; code: string } | null;

export function OtpForm({ purpose, next, demo = null }: { purpose: Purpose; next: string; demo?: Demo }) {
  const [step, setStep] = useState<"details" | "code">("details");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [wait, setWait] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await post<{ resendIn: number; devCode?: string }>("/api/auth/request-otp", { phone, purpose });
      setDevCode(r.devCode ?? "");
      setWait(r.resendIn);
      setCode("");
      setStep("code");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await post("/api/auth/verify", { phone, code, purpose, name, email });
      // Full navigation so the header picks up the new session.
      window.location.assign(next);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const other = purpose === "login" ? "/signup" : "/login";
  const nextQs = next !== "/account" ? `?next=${encodeURIComponent(next)}` : "";
  const errLink = /sign up/i.test(err) && purpose === "login" ? "/signup" : /log in/i.test(err) && purpose === "signup" ? "/login" : null;

  if (step === "code")
    return (
      <form className="auth__form" onSubmit={verify}>
        <p className="auth__sent">
          Enter the 6-digit code sent to <b>+91 {phone.replace(/\D/g, "").slice(-10)}</b>
          <button type="button" className="auth__link" onClick={() => { setStep("details"); setErr(""); }}>Change number</button>
        </p>
        <div className="field">
          <label htmlFor="otp">Verification code</label>
          <input
            ref={codeRef}
            id="otp"
            className="auth__otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="------"
          />
        </div>
        {devCode && <p className="auth__dev">Development mode: your code is <b>{devCode}</b> (SMS is not connected yet).</p>}
        {demo && phone === demo.phone && <p className="auth__dev">Demo number: the code is always <b>{demo.code}</b>.</p>}
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn btn--primary btn--block btn--lg" disabled={busy || code.length !== 6}>
          {busy ? "Checking…" : purpose === "login" ? "Log in" : "Create account"}
        </button>
        <p className="auth__resend">
          {wait > 0 ? <>Resend code in {wait}s</> : <button type="button" className="auth__link" onClick={() => send()} disabled={busy}>Resend code</button>}
        </p>
      </form>
    );

  return (
    <form className="auth__form" onSubmit={send}>
      {purpose === "signup" && (
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>
      )}
      <div className="field">
        <label htmlFor="phone">Mobile number</label>
        <div className="auth__phone">
          <span>+91</span>
          <input
            id="phone"
            required
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="10-digit mobile"
          />
        </div>
      </div>
      {purpose === "signup" && (
        <div className="field">
          <label htmlFor="email">Email <small>(optional)</small></label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
      )}
      {err && (
        <p className="err" role="alert">
          {err} {errLink && <Link href={errLink + nextQs}>{errLink === "/signup" ? "Sign up" : "Log in"}</Link>}
        </p>
      )}
      <button className="btn btn--primary btn--block btn--lg" disabled={busy || phone.length !== 10 || (purpose === "signup" && !name.trim())}>
        {busy ? "Sending code…" : "Send code"}
      </button>
      {demo && (
        <div className="auth__demo">
          <span>Testing? Use the demo number <b>{demo.phone}</b>, code <b>{demo.code}</b>.</span>
          <button type="button" className="auth__link" onClick={() => { setPhone(demo.phone); if (purpose === "signup" && !name.trim()) setName("Demo Customer"); setErr(""); }}>
            Use demo number
          </button>
        </div>
      )}
      <p className="auth__switch">
        {purpose === "login" ? "New here?" : "Already have an account?"}{" "}
        <Link href={other + nextQs}>{purpose === "login" ? "Sign up" : "Log in"}</Link>
      </p>
    </form>
  );
}
