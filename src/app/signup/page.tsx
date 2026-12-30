import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { api, safeNext } from "@/lib/api";
import { OtpForm } from "@/components/account/OtpForm";
import "../account/account.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  const [me, config] = await Promise.all([api.me(), api.config()]);
  if (me) redirect(next);
  return (
    <div className="wrap auth">
      <div className="auth__card">
        <h1>Create your account</h1>
        <p className="auth__lede">Track orders, save your address and manage grooming visits. No password needed.</p>
        <OtpForm purpose="signup" next={next} demo={config.demoLogin} />
      </div>
    </div>
  );
}
