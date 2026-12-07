"use client";

import { useState } from "react";
import { Activity, BrainCircuit, LoaderCircle, Sparkles } from "lucide-react";

type Gig = { id: string; title: string };

export default function PerformanceDoctor({ gigs }: { gigs: Gig[] }) {
  const [gigId,setGigId]=useState("");
  const [periodDays,setPeriodDays]=useState("30");
  const [context,setContext]=useState("");
  const [answer,setAnswer]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  const [summary,setSummary]=useState<{snapshots:number;impressions:number;clicks:number;orders:number;ctr:number|null;conversion:number|null;revenue:Record<string,number>}|null>(null);

  async function diagnose(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setLoading(true);setError("");setAnswer("");setSummary(null);
    try{
      const response=await fetch("/api/performance-doctor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({gigId:gigId||undefined,periodDays:Number(periodDays),context})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Could not analyse your snapshots.");
      setAnswer(result.answer);setSummary(result.summary);
    }catch(e){setError(e instanceof Error?e.message:"Something went wrong.");}
    finally{setLoading(false);}
  }

  return <section className="mb-6 overflow-hidden rounded-2xl border border-[#35412b] bg-[#111610] text-white shadow-sm">
    <div className="border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,rgba(190,220,95,.14),transparent_55%)] p-5 md:p-6">
      <div className="flex items-center gap-2 text-[#d8f36b]"><BrainCircuit size={17}/><span className="text-[10px] font-extrabold tracking-[.18em]">MILE PERFORMANCE DOCTOR</span></div>
      <h3 className="mt-3 text-xl font-extrabold tracking-tight md:text-2xl">Find the leak in your gig funnel.</h3>
      <p className="mt-2 max-w-2xl text-xs leading-6 text-[#b7c0b1]">Get a practical diagnosis of your impressions, clicks, orders and revenue, based on the performance snapshots you have entered in MILE.</p>
    </div>
    <form onSubmit={diagnose} className="grid gap-3 p-5 md:grid-cols-2 md:p-6">
      <label className="block text-xs font-semibold text-[#e6eadf]">Service to review
        <select value={gigId} onChange={e=>setGigId(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-[#1b2119] px-3 py-3 text-sm text-white"><option value="">All services</option>{gigs.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select>
      </label>
      <label className="block text-xs font-semibold text-[#e6eadf]">Review period
        <select value={periodDays} onChange={e=>setPeriodDays(e.target.value)} className="mt-2 w-full rounded-lg border border-white/15 bg-[#1b2119] px-3 py-3 text-sm text-white"><option value="30">Last 30 days</option><option value="60">Last 60 days</option><option value="90">Last 90 days</option></select>
      </label>
      <label className="block text-xs font-semibold text-[#e6eadf] md:col-span-2">Additional context (optional)
        <textarea value={context} onChange={e=>setContext(e.target.value)} maxLength={700} rows={2} placeholder="E.g. I changed my thumbnail recently, or this gig is newly published…" className="mt-2 w-full rounded-lg border border-white/15 bg-[#1b2119] px-3 py-3 text-sm text-white placeholder:text-[#899184]"/>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2"><p className="max-w-md text-[10px] leading-5 text-[#9ba695]">Uses your saved snapshots only. MILE cannot access Fiverr’s private ranking algorithm or automatically verify your analytics.</p><button disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-[#d8f36b] px-5 py-3 text-xs font-extrabold text-[#17200e] disabled:opacity-50">{loading?<LoaderCircle size={15} className="animate-spin"/>:<Sparkles size={15}/>} {loading?"Reviewing your data…":"Diagnose my performance"}</button></div>
    </form>
    {error&&<p role="alert" className="mx-5 mb-5 rounded-lg border border-red-400/30 bg-red-950/30 p-3 text-xs text-red-200 md:mx-6">{error}</p>}
    {summary&&<div className="grid grid-cols-2 gap-2 px-5 pb-4 md:grid-cols-4 md:px-6">{[{label:"Snapshots",value:summary.snapshots},{label:"Impressions",value:summary.impressions.toLocaleString()},{label:"Clicks",value:summary.clicks.toLocaleString()},{label:"Orders",value:summary.orders.toLocaleString()},{label:"CTR",value:summary.ctr===null?"—":summary.ctr+"%"},{label:"Click-to-order",value:summary.conversion===null?"—":summary.conversion+"%"}].map(item=><div key={item.label} className="rounded-lg border border-white/10 bg-white/[.04] p-3"><p className="text-[10px] text-[#aab4a2]">{item.label}</p><p className="mt-1 text-lg font-bold tabular-nums">{item.value}</p></div>)}</div>}
    {answer&&<div className="border-t border-white/10 p-5 md:p-6"><div className="mb-3 flex items-center gap-2 text-[#d8f36b]"><Activity size={15}/><span className="text-[10px] font-extrabold tracking-widest">YOUR PERFORMANCE REPORT</span></div><div className="whitespace-pre-wrap text-sm leading-7 text-[#e4e9df]">{answer}</div><p className="mt-5 border-t border-white/10 pt-3 text-[10px] leading-5 text-[#9ba695]">Recommendations are hypotheses to test, not guarantees of impressions, rankings or orders. Snapshot totals may include overlapping reporting periods.</p></div>}
  </section>;
}
