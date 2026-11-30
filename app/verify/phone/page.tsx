"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Phone, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function VerifyPhonePage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = phone.trim().replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      setError("Enter your number with its country code, for example +2348012345678.");
      return;
    }
    setLoading(true); setError(""); setNotice("");
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      window.location.href = "/login?next=%2Fverify%2Fphone";
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ phone: normalized });
    if (updateError) {
      setError(updateError.message.toLowerCase().includes("phone") && updateError.message.toLowerCase().includes("already")
        ? "That phone number is already linked to another account."
        : "We couldn't send a code to that number. Check the number and try again.");
      setLoading(false);
      return;
    }
    setSentTo(normalized);
    setNotice("We've sent a six-digit code by SMS. Enter it below to confirm your number.");
    setLoading(false);
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sentTo || !/^\d{6}$/.test(code)) {
      setError("Enter the six-digit code sent to your phone.");
      return;
    }
    setLoading(true); setError(""); setNotice("");
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone: sentTo,
      token: code,
      type: "phone_change",
    });
    if (verifyError) {
      setError("That code is invalid or expired. Request another code and try again.");
      setLoading(false);
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <main className="mile-auth-page">
      <section className="mile-auth-aside">
        <Link href="/" className="mile-auth-logo"><img src="/mile-logo.png" alt="MILE" /></Link>
        <div className="mile-auth-story">
          <span className="mile-auth-kicker">ONE MORE STEP</span>
          <h1>Keep your<br /><em>account yours.</em></h1>
          <p>Confirm your phone number to become a verified MILE member and unlock the community.</p>
          <div className="mile-auth-manifesto"><span>04</span><div><strong>Verify your number.</strong><br /><strong>Move forward with confidence.</strong></div></div>
        </div>
        <span className="mile-auth-footer">EVERY STEP HAS A PURPOSE <i /> MILE COMMUNITY</span>
        <div className="mile-auth-decoration" aria-hidden="true"><span /><span /><span /></div>
      </section>

      <section className="mile-auth-main">
        <Link href="/dashboard" className="mile-auth-back"><ArrowLeft size={15}/> Back to workspace</Link>
        <div className="mile-auth-form-wrap">
          <span className="mile-auth-mobile-logo"><img src="/mile-logo.png" alt="MILE" /></span>
          <p className="mile-auth-eyebrow">MILE MEMBER VERIFICATION</p>
          <h2>{sentTo ? "Enter your code." : "Verify your phone."}</h2>
          <p className="mile-auth-subtitle">Phone verification is required for every MILE member. Your number stays private and is not displayed on your public profile.</p>

          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E4EAE2] bg-[#F7FAF5] p-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#39834A]" />
            <div><p className="text-xs font-extrabold text-[#25372A]">Your number is kept private</p><p className="mt-1 text-[11px] leading-5 text-[#667367]">MILE uses this check to protect member accounts. Phone verification does not replace identity verification.</p></div>
          </div>

          {error && <p role="alert" className="mile-auth-alert error">{error}</p>}
          {notice && <p role="status" className="mile-auth-alert success">{notice}</p>}

          {!sentTo ? (
            <form onSubmit={sendCode} className="mile-auth-form">
              <label htmlFor="phone">Phone number</label>
              <div className="relative">
                <Phone size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7D897F]" />
                <input className="mile-auth-input pl-11" id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="+2348012345678" value={phone} onChange={event => setPhone(event.target.value)} />
              </div>
              <p className="text-[11px] leading-5 text-[#78847A]">Include your country code. We support international numbers.</p>
              <button className="mile-auth-submit" type="submit" disabled={loading}>{loading ? "Sending code..." : "Send verification code"} <ArrowRight size={17}/></button>
            </form>
          ) : (
            <form onSubmit={verifyCode} className="mile-auth-form">
              <label htmlFor="phone-code">Six-digit verification code</label>
              <input className="mile-auth-input tracking-[.3em]" id="phone-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required placeholder="000000" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />
              <button className="mile-auth-submit" type="submit" disabled={loading}>{loading ? "Verifying..." : "Verify phone number"} <BadgeCheck size={17}/></button>
              <button type="button" className="w-full py-2 text-xs font-bold text-[#59665D] hover:text-[#1C2A20]" onClick={() => { setSentTo(""); setCode(""); setNotice(""); setError(""); }}>Use a different number</button>
            </form>
          )}
          <p className="mile-auth-legal">Identity verification is a separate step in your MILE Verification Centre. You can complete it during onboarding or later.</p>
        </div>
      </section>
    </main>
  );
}
