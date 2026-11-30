"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function VerifyPhonePage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function sendCode() {
    const normalized = phone.replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      setNotice("Enter your phone number in international format, including the country code (for example, +234…).");
      return;
    }
    setBusy(true); setNotice("");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ phone: normalized });
    if (error) setNotice(error.message);
    else { setPhone(normalized); setSent(true); setNotice("We sent a verification code to your phone."); }
    setBusy(false);
  }

  async function verifyCode() {
    if (!/^\d{6}$/.test(code)) { setNotice("Enter the 6-digit code sent to your phone."); return; }
    setBusy(true); setNotice("");
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: "phone_change" });
    if (error) setNotice("That code could not be verified. Check it and try again.");
    else window.location.href = "/dashboard";
    setBusy(false);
  }

  return (
    <main className="mile-auth-page">
      <section className="mile-auth-aside">
        <Link href="/" className="mile-auth-logo"><img src="/mile-logo.png" alt="MILE" /></Link>
        <div className="mile-auth-story">
          <span className="mile-auth-kicker">A MORE TRUSTED NETWORK</span>
          <h1>Keep your<br /><em>account yours.</em></h1>
          <p>Verify your phone number to confirm a reliable way to reach you and unlock the MILE community.</p>
          <div className="mile-auth-manifesto"><span>04</span><div><strong>Real connections.</strong><br /><strong>More confidence in every step.</strong></div></div>
        </div>
        <span className="mile-auth-footer">EVERY STEP HAS A PURPOSE <i /> MILE COMMUNITY</span>
      </section>
      <section className="mile-auth-main">
        <Link href="/dashboard" className="mile-auth-back"><ArrowLeft size={15}/> Back to workspace</Link>
        <div className="mile-auth-form-wrap">
          <span className="mile-auth-mobile-logo"><img src="/mile-logo.png" alt="MILE" /></span>
          <p className="mile-auth-eyebrow">PHONE VERIFICATION</p>
          <h2>{sent ? "Enter your code." : "One more step."}</h2>
          <p className="mile-auth-subtitle">Phone verification is required for every MILE member. Your number is used for account security and is not displayed on your public profile.</p>
          {notice && <p role="status" className="mile-auth-alert">{notice}</p>}
          {!sent ? <div className="mile-auth-form">
            <label htmlFor="phone">Phone number</label>
            <input className="mile-auth-input" id="phone" type="tel" autoComplete="tel" placeholder="+234 801 234 5678" value={phone} onChange={e => setPhone(e.target.value)} />
            <button className="mile-auth-submit" type="button" onClick={sendCode} disabled={busy}>{busy ? "Sending…" : "Send verification code"} <ArrowRight size={17}/></button>
          </div> : <div className="mile-auth-form">
            <label htmlFor="phone-code">6-digit verification code</label>
            <input className="mile-auth-input" id="phone-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter code" />
            <button className="mile-auth-submit" type="button" onClick={verifyCode} disabled={busy}>{busy ? "Verifying…" : "Verify phone"} <ShieldCheck size={17}/></button>
            <button type="button" className="text-sm font-semibold text-[#59665D] underline" onClick={() => { setSent(false); setCode(""); setNotice(""); }}>Change phone number</button>
          </div>}
          <p className="mile-auth-legal">Your phone badge confirms control of a phone number. It is separate from identity verification, which you can complete during onboarding or later.</p>
        </div>
      </section>
    </main>
  );
}
