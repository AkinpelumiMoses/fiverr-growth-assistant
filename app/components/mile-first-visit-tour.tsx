"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, ArrowRight, Compass, Handshake, MessageCircle, Sparkles, Users, X } from "lucide-react";

const tourSteps = [
  { label: "WELCOME TO MILE", title: "Every step has a purpose.", body: "MILE is a network for freelancers to meet people, share opportunities, learn from one another and keep good work moving. This short tour will show you where to begin.", icon: Sparkles },
  { label: "YOUR PROFESSIONAL IDENTITY", title: "Start with your profile.", body: "Introduce your work, add your skills and services, and tell people what kind of opportunities or collaboration you are open to. You control whether your profile appears in public discovery.", icon: Users, action: "Open profile", section: "Profile" },
  { label: "FIND YOUR PEOPLE", title: "Discover the network.", body: "Explore freelancers by niche, skills and services. Look for people whose experience complements yours, not only people who do exactly what you do.", icon: Compass, action: "Explore Community", section: "Community" },
  { label: "BE PART OF THE CONVERSATION", title: "Community is where ideas move.", body: "Share useful lessons, ask questions, discuss challenges and learn from other people building independent careers.", icon: Users, action: "Visit Community", section: "Community" },
  { label: "KEEP THE CONVERSATION GOING", title: "Make room for collaboration.", body: "Use private messages to discuss an introduction, a project or a possible way to work together. Be clear, respectful and thoughtful with every connection.", icon: MessageCircle, action: "Open messages", href: "/messages" },
  { label: "YOUR NEXT MOVE", title: "Build progress one step at a time.", body: "Use your workspace, Growth Plan and AI Growth Coach to organise your services, review what is happening and decide what to improve next. You do not have to do everything today.", icon: Handshake, action: "Explore the MILE guide", href: "/explore" },
];

export default function MileFirstVisitTour({ userId, onComplete }: { userId: string; onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const current = tourSteps[step];
  const Icon = current.icon;

  async function finish() {
    if (saving) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ platform_tour_completed: true }).eq("id", userId);
    setSaving(false);
    if (error) return;
    onComplete();
  }

  function followAction() {
    if (current.href) router.push(current.href);
    else if (current.section) {
      window.dispatchEvent(new CustomEvent("mile:navigate", { detail: current.section }));
    }
    void finish();
  }

  return <div className="fixed inset-0 z-[160] flex items-center justify-center bg-[#071009]/75 p-4 backdrop-blur-md" role="presentation">
    <section role="dialog" aria-modal="true" aria-labelledby="mile-tour-title" className="mile-tour-card relative w-full max-w-[560px] overflow-hidden rounded-[26px] border border-[#dfe8d5] bg-[#fbfcf8] shadow-2xl">
      <div className="mile-tour-progress"><span style={{width:`${((step+1)/tourSteps.length)*100}%`}}/></div>
      <button type="button" onClick={finish} disabled={saving} aria-label="Skip tour" className="absolute right-5 top-5 rounded-full p-2 text-[#7b8676] hover:bg-[#edf2e7]"><X size={18}/></button>
      <div className="p-7 pt-10 sm:p-10 sm:pt-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf2dc] text-[#405d25]"><Icon size={25}/></div>
        <p className="mt-8 text-[9px] font-extrabold tracking-[.19em] text-[#66813d]">{current.label}</p>
        <h2 id="mile-tour-title" className="mt-3 max-w-[430px] text-3xl font-extrabold leading-tight tracking-[-.055em] text-[#182218] sm:text-[40px]">{current.title}</h2>
        <p className="mt-4 max-w-[440px] text-sm leading-7 text-[#65705f]">{current.body}</p>
        <div className="mt-9 flex items-center justify-between gap-4 border-t border-[#e6ebdf] pt-6">
          <div className="flex items-center gap-2"><span className="text-xs font-extrabold text-[#253323]">{String(step+1).padStart(2,"0")}</span><span className="text-[10px] text-[#929b8a]">of {String(tourSteps.length).padStart(2,"0")}</span><div className="ml-2 flex gap-1">{tourSteps.map((item,index)=><span key={item.label} className={index===step?"h-1.5 w-5 rounded-full bg-[#668b32]":"h-1.5 w-1.5 rounded-full bg-[#d8dfd0]"}/>)}</div></div>
          <div className="flex items-center gap-2">
            {step>0 && <button type="button" onClick={()=>setStep(value=>value-1)} className="inline-flex items-center gap-1 rounded-xl px-3 py-3 text-xs font-bold text-[#687462] hover:bg-[#edf2e7]"><ArrowLeft size={14}/> Back</button>}
            {current.action ? <button type="button" onClick={followAction} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#17231a] px-4 py-3 text-xs font-extrabold text-[#d7f36a] hover:bg-[#263b25]">{current.action} <ArrowRight size={14}/></button>
              : <button type="button" onClick={step===tourSteps.length-1?finish:()=>setStep(value=>value+1)} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#17231a] px-5 py-3 text-xs font-extrabold text-[#d7f36a] hover:bg-[#263b25]">{step===tourSteps.length-1?"Start exploring": "Next"} <ArrowRight size={14}/></button>}
          </div>
        </div>
        <button type="button" onClick={finish} disabled={saving} className="mt-5 text-[10px] font-semibold text-[#929b8a] hover:text-[#354a2b]">{saving?"Saving…":"Skip tour for now"}</button>
      </div>
    </section>
  </div>;
}
