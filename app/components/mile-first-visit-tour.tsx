"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, ArrowRight, Compass, Handshake, MessageCircle, Users, BriefcaseBusiness, TrendingUp, X } from "lucide-react";

const tourSteps = [
  { label: "WELCOME TO MILE", title: "Every step has a purpose.", body: "MILE is a network for freelancers to meet people, share opportunities, learn from one another and keep good work moving. Here is a quick guide to finding your place.", icon: Compass, chapter: "Start here" },
  { label: "YOUR PROFESSIONAL IDENTITY", title: "Make your work easy to understand.", body: "Build a profile that shows what you do, the skills you bring and the kind of work you want to take on. You decide whether your profile appears in public discovery.", icon: Users, chapter: "Your profile" },
  { label: "FIND YOUR PEOPLE", title: "Discover skills beyond your own.", body: "Search freelancers by niche, skills and services. Find people whose experience complements yours and could help move a project forward.", icon: Compass, chapter: "Discover" },
  { label: "BE PART OF THE CONVERSATION", title: "Community is where ideas move.", body: "Share useful lessons, ask questions, discuss challenges and learn from other people building independent careers.", icon: Users, chapter: "Community" },
  { label: "KEEP THE CONVERSATION GOING", title: "Turn an introduction into a conversation.", body: "Use private messages to discuss an idea, a project or a possible way to work together. Be clear, respectful and thoughtful with every conversation.", icon: MessageCircle, chapter: "Messaging" },
  { label: "FIND OPPORTUNITIES", title: "See where your skills can go.", body: "Explore projects and collaboration opportunities shared by the community. Read the brief, understand what is needed and decide whether it is right for you.", icon: BriefcaseBusiness, chapter: "Opportunities" },
  { label: "YOUR NEXT MOVE", title: "Build progress one step at a time.", body: "Use your services workspace, performance tracking, Growth Plan, Gig Analyzer, research tools and AI Growth Coach to organise your work and decide what to improve next.", icon: TrendingUp, chapter: "Growth tools" },
];

export default function MileFirstVisitTour({ userId, onComplete }: { userId: string; onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const supabase = useMemo(() => createClient(), []);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("button:not([disabled])")?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")).filter(element => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", trapFocus);
    };
  }, []);
  const current = tourSteps[step];
  const Icon = current.icon;

  async function finish() {
    if (saving) return;
    setSaving(true);
    setSaveError("");
    const { error } = await supabase.from("profiles").update({ platform_tour_completed: true }).eq("id", userId);
    setSaving(false);
    if (error) {
      setSaveError("We couldn't save your progress. Please try again.");
      return;
    }
    onComplete();
  }

  return <div className="mile-tour-backdrop" role="presentation">
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="mile-tour-title" aria-describedby="mile-tour-description" className="mile-tour-card">
      <aside className="mile-tour-rail">
        <div className="mile-tour-brand"><span className="mile-tour-brand-mark">M</span><span>MILE<small>EVERY STEP HAS A PURPOSE</small></span></div>
        <div className="mile-tour-rail-copy"><span>YOUR FIRST STEPS</span><h2>A clearer way to move forward.</h2><p>Get familiar with the people, spaces and tools that make up MILE.</p></div>
        <div className="mile-tour-rail-steps">
          {tourSteps.map((item,index)=><div key={item.chapter} className={index===step?"is-current":index<step?"is-done":""}><span>{String(index+1).padStart(2,"0")}</span><p>{item.chapter}</p><i/></div>)}
        </div>
        <span className="mile-tour-rail-footer">PEOPLE · OPPORTUNITY · PROGRESS</span>
      </aside>
      <div className="mile-tour-main">
        <div className="mile-tour-topline"><span>GETTING STARTED <i/> {String(step+1).padStart(2,"0")} / {String(tourSteps.length).padStart(2,"0")}</span><button type="button" onClick={finish} disabled={saving} aria-label="Close walkthrough"><X size={18}/></button></div>
        <div className="mile-tour-content">
          <div className="mile-tour-icon"><Icon size={25}/></div>
          <p className="mile-tour-eyebrow">{current.label}</p>
          <h2 id="mile-tour-title">{current.title}</h2>
          <p id="mile-tour-description">{current.body}</p>
        </div>
        <div className="mile-tour-bottom">
          <div className="mile-tour-mobile-progress"><span style={{width:`${((step+1)/tourSteps.length)*100}%`}}/></div>
          <div className="mile-tour-controls">
            <button type="button" className="mile-tour-back" onClick={()=>setStep(value=>value-1)} disabled={step===0}> <ArrowLeft size={15}/> Back</button>
            <button type="button" className="mile-tour-next" onClick={step===tourSteps.length-1?finish:()=>setStep(value=>value+1)} disabled={saving}>{saving?"Saving…":step===tourSteps.length-1?"Enter MILE":"Next step"} <ArrowRight size={15}/></button>
          </div>
          {saveError && <p role="alert" className="mile-tour-error">{saveError}</p>}
          <button type="button" className="mile-tour-skip" onClick={finish} disabled={saving}>Skip walkthrough</button>
        </div>
      </div>
    </section>
  </div>;
}
