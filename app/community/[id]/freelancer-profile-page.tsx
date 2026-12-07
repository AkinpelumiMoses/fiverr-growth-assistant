"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, ExternalLink, Globe2, MessageCircle, ShieldCheck, Shield, Clock3, Sprout, TrendingUp, BadgeCheck, Crown, Award } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id:string; display_name:string|null; fiverr_username:string|null; seller_level:string|null; primary_niche:string|null;
  avatar_url:string|null; cover_image_url:string|null; bio:string|null; fiverr_profile_url:string|null; skills:string|null; experience_years:number|null;
  website_url:string|null; work_platforms:string[]|null; upwork_profile_url:string|null; linkedin_url:string|null; other_work_url:string|null; availability_status?:"open"|"limited"|"unavailable"|null; services_offered?:string|null; looking_for?:string|null; collaboration_interests?:string[]|null; preferred_project_types?:string[]|null; verification_status?: "verified"|"pending"|"unverified"; freelancer_rank?: "New Freelancer"|"Rising Freelancer"|"Established Freelancer"|"Trusted Freelancer"|"Elite Freelancer"; credibility_badges?:string[]; reputation_score?:number;
};

export default function FreelancerProfilePage() {
  const params=useParams<{id:string}>();
  const supabase=useMemo(()=>createClient(),[]);
  const [profile,setProfile]=useState<Profile|null>(null);
  const [online,setOnline]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    (async()=>{
      const {data:{user}}=await supabase.auth.getUser();
      let data: Profile | null = null;
      let queryError: { message: string } | null = null;
      const result = await supabase.rpc("search_public_freelancers", {
        p_search: null, p_niche: null, p_profile_id: params.id, p_limit: 1
      }).maybeSingle();
      queryError = result.error;
      data = result.data as Profile | null;
      if (data && !queryError) {
        const reputationResult = await supabase
          .from("public_freelancer_directory")
          .select("reputation_score")
          .eq("id", params.id)
          .maybeSingle();
        if (reputationResult.data) {
          data.reputation_score = reputationResult.data.reputation_score;
        }
      }
      if(!active)return;
      if(queryError)setError(queryError.message);else if(!data)setError("This profile is unavailable or is not publicly discoverable.");else setProfile(data);
      setLoading(false);
    })();
    return()=>{active=false;};
  },[params.id,supabase]);
  useEffect(()=>{
    let alive=true;let channel:ReturnType<typeof supabase.channel>|null=null;
    async function watch(){
      const {data:{user}}=await supabase.auth.getUser();
      if(!user||!alive)return;
      channel=supabase.channel("mile-online-members",{config:{presence:{key:user.id}}});
      const refresh=()=>{if(!alive||!channel)return;setOnline(Object.prototype.hasOwnProperty.call(channel.presenceState(),params.id));};
      channel.on("presence",{event:"sync"},refresh).on("presence",{event:"join"},refresh).on("presence",{event:"leave"},refresh).subscribe(async status=>{
        if(status==="SUBSCRIBED"){await channel?.track({user_id:user.id,online_at:new Date().toISOString()});refresh();}
      });
    }
    void watch();return()=>{alive=false;if(channel)void supabase.removeChannel(channel);};
  },[params.id,supabase]);
  const links=profile?[
    {label:"Portfolio / website",url:profile.website_url,icon:BriefcaseBusiness},
    {label:"Fiverr",url:profile.fiverr_profile_url||(profile.fiverr_username?`https://www.fiverr.com/${encodeURIComponent(profile.fiverr_username)}`:null),icon:ExternalLink},
    {label:"Upwork",url:profile.upwork_profile_url,icon:ExternalLink},
    {label:"LinkedIn",url:profile.linkedin_url,icon:Globe2},
    {label:"Other work",url:profile.other_work_url,icon:ExternalLink}
  ].filter(item=>item.url?.startsWith("https://")): [];
  const initials=(profile?.display_name||profile?.fiverr_username||"M").split(/[\s._-]+/).filter(Boolean).slice(0,2).map(part=>part[0]?.toUpperCase()).join("");
  const verification = profile?.verification_status === "verified"
    ? { label: "Verified", Icon: ShieldCheck, className: "border-[#bfe7c9] bg-[#effaf2] text-[#167542]" }
    : profile?.verification_status === "pending"
      ? { label: "Pending", Icon: Clock3, className: "border-[#ead9a8] bg-[#fff9e8] text-[#866b1e]" }
      : { label: "Unverified", Icon: Shield, className: "border-[#dfe4e0] bg-[#f6f8f6] text-[#69736c]" };
  const RankIcon = profile?.freelancer_rank === "Elite Freelancer"
    ? Crown
    : profile?.freelancer_rank === "Trusted Freelancer"
      ? ShieldCheck
      : profile?.freelancer_rank === "Established Freelancer"
        ? BadgeCheck
        : profile?.freelancer_rank === "Rising Freelancer"
          ? TrendingUp
          : Sprout;
  return <main className="freelancer-profile-page min-h-screen bg-[#f3f5f1] px-4 py-7 text-[#17231b] md:px-8 md:py-10"><div className="mx-auto max-w-5xl">
    <Link href="/community" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#69736c] hover:text-[#168B56]"><ArrowLeft size={15}/> Back to community</Link>
    {loading?<div className="h-96 animate-pulse rounded-3xl border border-[#e5eae6] bg-white"/>:error?<div role="alert" className="rounded-2xl border border-[#e5eae6] bg-white p-8 text-sm text-[#69736c]">{error}</div>:profile&&<div className="profile-surface overflow-hidden rounded-3xl border border-[#e1e7e0] bg-white shadow-[0_12px_40px_rgba(27,42,32,.04)]">
      <div className="relative aspect-[4/1] min-h-[112px] sm:min-h-0 overflow-hidden bg-[#111318]">{profile.cover_image_url?<img src={profile.cover_image_url} alt="" className="h-full w-full object-cover"/>:<div className="relative flex h-full items-center justify-end px-6 sm:px-10"><div className="relative z-10 max-w-[68%] text-right"><p className="text-[9px] font-bold tracking-[.2em] text-[#D7F36A]">MILE MEMBER PROFILE</p><p className="mt-3 text-sm font-extrabold tracking-[.12em] text-white sm:text-base">EVERY STEP HAS A PURPOSE</p></div><div className="absolute -right-8 -top-20 h-64 w-64 rounded-full border-[28px] border-white/[.06]"/></div>}</div>
      <div className="px-4 pb-7 pt-0 sm:px-8 md:px-10">
        <div className="relative z-10 flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-[#eaf8ef] text-3xl font-extrabold text-[#168B56] shadow-lg">{profile.avatar_url?<img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/>:<div className="flex h-full w-full items-center justify-center">{initials}</div>}</div>
            <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-[3px] border-white ${online?"bg-[#18a957]":"bg-[#b9c0bb]"}`}/>
          </div>
          <div className="min-w-0 flex-1 pb-1"><p className="text-[11px] font-bold tracking-[.16em] text-[#168B56]">MILE FREELANCER PROFILE</p><h1 className="mt-2 break-words text-xl font-extrabold tracking-tight sm:text-2xl md:text-3xl">{profile.display_name||profile.fiverr_username||"Freelancer"}</h1><p className="mt-2 text-sm text-[#68736b]">{profile.primary_niche||"Independent freelancer"}{profile.experience_years!=null? ` · ${profile.experience_years} years experience`:""}</p><div className="mt-3 flex flex-wrap gap-1.5"><span className={"mile-credential mile-credential-verification is-" + (profile.verification_status || "unverified")}><verification.Icon size={14} strokeWidth={2.2}/>{verification.label}</span><span className="mile-credential mile-credential-rank"><RankIcon size={14} strokeWidth={2.2}/>{profile.freelancer_rank || "New Freelancer"}</span>{(profile.credibility_badges??[]).slice(0,3).map((badge)=><span key={badge} className="mile-credential mile-credential-earned"><Award size={14} strokeWidth={2.2}/>{badge}</span>)}</div><p className={`mt-3 inline-flex items-center gap-2 text-xs font-semibold ${online?"text-[#168B56]":"text-[#929992]"}`}><span className={`h-2 w-2 rounded-full ${online?"bg-[#18a957]":"bg-[#b9c0bb]"}`}/>{online?"Online now":"Currently offline"}</p></div>
          <Link href={`/messages?user=${profile.id}`} className="mb-1 inline-flex w-full items-center justify-center gap-2 self-start rounded-xl sm:w-auto bg-[#D7F36A] px-5 py-3 text-sm font-bold text-[#111512] hover:bg-[#c7e75d] sm:self-auto"><MessageCircle size={16}/> Message freelancer</Link>
        </div>
        <section className="mb-7 rounded-2xl border border-[#dfe8d7] bg-[#f7faef] p-5 sm:p-6" aria-label="MILE reputation"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#405d25]">MILE reputation</p><h2 className="mt-2 text-lg font-extrabold text-[#202722]">{profile?.freelancer_rank || "New Freelancer"}</h2><p className="mt-1 max-w-xl text-xs leading-5 text-[#68756b]">Your rank reflects measurable activity on MILE. It is separate from identity verification and external marketplace seller levels.</p></div><div className="shrink-0 rounded-xl border border-[#dfe8d7] bg-white px-4 py-3 text-center"><strong className="text-xl font-extrabold tabular-nums text-[#405d25]">{profile?.reputation_score ?? 0}</strong><p className="text-[9px] font-bold uppercase tracking-wide text-[#929992]">reputation score</p></div></div><div className="mt-5"><div className="flex items-center justify-between gap-3 text-[10px] font-semibold text-[#68756b]"><span>Progress</span><span>{Math.max(0,Math.min(100,profile?.reputation_score??0))}/100</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e1e8dc]"><div className="h-full rounded-full bg-[#7ca33c] transition-all" style={{width:Math.max(0,Math.min(100,profile?.reputation_score??0))+"%"}}/></div></div>{(profile?.credibility_badges??[]).length?<div className="mt-5 border-t border-[#e1e8dc] pt-4"><p className="text-[10px] font-extrabold uppercase tracking-wide text-[#68756b]">Earned badges</p><div className="mt-3 flex flex-wrap gap-2">{(profile?.credibility_badges??[]).map((badge)=><span key={badge} className="mile-credential mile-credential-earned"><Award size={13}/>{badge}</span>)}</div></div>:<p className="mt-4 text-[11px] text-[#929992]">No earned badges yet. Your MILE activity can unlock recognition over time.</p>}<Link href="/guide" className="mt-5 inline-flex items-center gap-2 border-t border-[#e1e8dc] pt-4 text-xs font-bold text-[#45652d] hover:text-[#168B56]">How MILE ranks and badges work <ArrowUpRight size={14}/></Link></section><div className="mt-7 grid min-w-0 gap-8 md:mt-9 md:grid-cols-[minmax(0,1.4fr)_minmax(0,.8fr)]">
          <section><h2 className="text-xs font-bold uppercase tracking-[.14em] text-[#929992]">About</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#515b53]">{profile.bio||"This freelancer has not added an introduction yet."}</p>
            <div className="mt-8"><h2 className="text-xs font-bold uppercase tracking-[.14em] text-[#929992]">Skills & expertise</h2>{profile.skills?<div className="mt-3 flex flex-wrap gap-2">{profile.skills.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).map((skill,i)=><span key={i} className="rounded-full border border-[#e3e9e4] bg-[#fafcf9] px-3 py-2 text-xs font-medium text-[#465248]">{skill}</span>)}</div>:<p className="mt-3 text-sm text-[#929992]">No skills added yet.</p>}</div>
            <div className="mt-8"><h2 className="text-xs font-bold uppercase tracking-[.14em] text-[#929992]">Work platforms</h2><div className="mt-3 flex flex-wrap gap-2">{(profile.work_platforms??[]).length?(profile.work_platforms??[]).map(p=><span key={p} className="rounded-full bg-[#eaf8ef] px-3 py-2 text-xs font-semibold text-[#168B56]">{p}</span>):<span className="text-sm text-[#929992]">Not specified</span>}{profile.seller_level&&<span className="rounded-full border border-[#e3e9e4] px-3 py-2 text-xs text-[#68736b]">{profile.seller_level}</span>}</div></div>
            <div className="mt-8 rounded-2xl border border-[#e5ece6] bg-[#f8fbf8] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xs font-bold uppercase tracking-[.14em] text-[#929992]">Collaboration & availability</h2><span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${profile.availability_status==="open"?"bg-[#e7f7eb] text-[#168B56]":profile.availability_status==="limited"?"bg-[#fff4d8] text-[#8a6414]":"bg-[#edf0ed] text-[#69736c]"}`}>{profile.availability_status==="open"?"Open to opportunities":profile.availability_status==="limited"?"Limited availability":profile.availability_status==="unavailable"?"Not available":"Availability not set"}</span></div>{profile.services_offered&&<div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wide text-[#929992]">Can contribute</p><p className="mt-1 text-sm leading-6 text-[#515b53]">{profile.services_offered}</p></div>}{profile.looking_for&&<div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wide text-[#929992]">Looking for</p><p className="mt-1 text-sm leading-6 text-[#515b53]">{profile.looking_for}</p></div>}{(profile.collaboration_interests??[]).length>0&&<div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wide text-[#929992]">Collaboration interests</p><div className="mt-2 flex flex-wrap gap-2">{profile.collaboration_interests!.map(item=><span key={item} className="rounded-full border border-[#dfe8df] bg-white px-3 py-2 text-xs font-medium text-[#465248]">{item}</span>)}</div></div>}{(profile.preferred_project_types??[]).length>0&&<div className="mt-4"><p className="text-[10px] font-bold uppercase tracking-wide text-[#929992]">Interested in</p><div className="mt-2 flex flex-wrap gap-2">{profile.preferred_project_types!.map(item=><span key={item} className="rounded-full border border-[#dfe8df] bg-white px-3 py-2 text-xs font-medium text-[#465248]">{item}</span>)}</div></div>}</div>
          </section>
          <aside className="rounded-2xl bg-[#f7faf7] p-5"><h2 className="text-xs font-bold uppercase tracking-[.14em] text-[#929992]">Across the web</h2>{links.length?<div className="mt-4 space-y-2">{links.map(({label,url,icon:Icon})=><a key={label} href={url!} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-[#e6ece7] bg-white px-3 py-3 text-xs font-semibold text-[#465248] hover:border-[#168B56]"><span className="flex items-center gap-2"><Icon size={14}/>{label}</span><ExternalLink size={13} className="text-[#929992]"/></a>)}</div>:<p className="mt-3 text-xs leading-5 text-[#929992]">No external work links have been added yet.</p>}
            <div className="mt-6 border-t border-[#e5ece6] pt-5"><p className="text-[10px] font-bold uppercase tracking-wide text-[#929992]">Experience</p><p className="mt-2 text-2xl font-extrabold text-[#222325]">{profile.experience_years!=null?profile.experience_years:"—"}<span className="ml-2 text-xs font-medium text-[#929992]">years</span></p></div>
          </aside>
        </div>
      </div>
    </div>}
    <p className="mt-5 text-center text-[10px] leading-5 text-[#929992]">MILE displays only information the freelancer has chosen to share with the community.</p>
  </div></main>;
}
