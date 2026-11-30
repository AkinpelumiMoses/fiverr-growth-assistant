"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, Search, Users, X } from "lucide-react";

type Member = {
  id: string; display_name: string | null; primary_niche: string | null;
  avatar_url: string | null; bio: string | null; skills: string | null;
  services_offered: string | null; experience_years: number | null;
  availability_status: string | null;
};

const popularNiches = ["Branding & Graphic Design", "Web Development", "UI/UX Design", "Video Editing", "Writing & Copywriting", "Digital Marketing"];

export default function PublicFreelancerDiscovery() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [niche, setNiche] = useState(params.get("niche") ?? "");
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true); setError("");
      const { data, error: queryError } = await supabase.rpc("search_public_freelancers", {
        p_search: search.trim() || null,
        p_niche: niche.trim() || null,
        p_profile_id: null,
        p_limit: 6,
      });
      if (!active) return;
      if (queryError) { setError("Freelancer discovery is temporarily unavailable."); setMembers([]); }
      else setMembers((data ?? []) as Member[]);
      setLoading(false);
      const next = new URLSearchParams();
      if (search.trim()) next.set("q", search.trim());
      if (niche.trim()) next.set("niche", niche.trim());
      const query = next.toString();
      router.replace(query ? `/?${query}#discover-freelancers` : "/#discover-freelancers", { scroll: false });
    }, 220);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search, niche, router, supabase]);

  const heading = search.trim() || niche.trim() ? "People worth meeting." : "Meet the people behind the work.";
  const hasFilter = Boolean(search.trim() || niche.trim());

  return (
    <section id="discover-freelancers" className="mile-discovery-section">
      <div className="mile-discovery-heading">
        <div>
          <p className="mile-eyebrow"><span /> THE MILE NETWORK</p>
          <h2>{heading}</h2>
          <p>Explore freelancers by skill, specialty or service. Find people whose work could complement your next move.</p>
        </div>
        <span className="mile-discovery-label"><Users size={15}/> Public member discovery</span>
      </div>
      <div className="mile-discovery-search">
        <Search size={19}/>
        <input value={search} onChange={event => { setSearch(event.target.value); setNiche(""); }} placeholder="Search freelancers, skills or services…" aria-label="Search freelancers, skills or services"/>
        {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={17}/></button>}
        <span>⌘ K</span>
      </div>
      <div className="mile-discovery-tags" aria-label="Popular niches">
        <span>EXPLORE BY NICHE</span>
        {popularNiches.map(item => <button key={item} type="button" className={niche === item ? "is-active" : ""} onClick={() => { setNiche(current => current === item ? "" : item); setSearch(""); }}>{item}</button>)}
      </div>
      <div className="mile-discovery-results-head">
        <p>{hasFilter ? "MATCHING FREELANCERS" : "A FEW PEOPLE TO GET YOU STARTED"}</p>
        <Link href="/community">Explore the community <ArrowRight size={14}/></Link>
      </div>
      {loading ? <div className="mile-discovery-grid">{[1,2,3].map(item => <div className="mile-discovery-skeleton" key={item}/>)}</div>
        : error ? <p className="mile-discovery-empty" role="status">{error}</p>
        : members.length ? <div className="mile-discovery-grid">{members.map(member => {
          const initials = (member.display_name || "M").split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
          return <article className="mile-discovery-card" key={member.id}>
            <div className="mile-discovery-card-top">
              <div className="mile-discovery-avatar">{member.avatar_url ? <img src={member.avatar_url} alt=""/> : initials}</div>
              <span className={member.availability_status === "open" ? "is-open" : "is-neutral"}>{member.availability_status === "open" ? "Open to opportunities" : member.availability_status === "limited" ? "Limited availability" : "MILE member"}</span>
            </div>
            <h3>{member.display_name || "MILE freelancer"}</h3>
            <p className="mile-discovery-niche">{member.primary_niche || "Independent freelancer"}</p>
            <p className="mile-discovery-bio">{member.skills || member.services_offered || member.bio || "Explore this member’s profile to learn more about their work."}</p>
            <Link href={`/community/${member.id}`}>View profile <ArrowRight size={14}/></Link>
          </article>;
        })}</div>
        : <div className="mile-discovery-empty"><strong>{hasFilter ? "No matching members just yet." : "The network is growing."}</strong><p>{hasFilter ? "Try a broader skill or another niche. New members may be a good fit too." : "As freelancers choose to make their profiles discoverable, they will appear here."}</p>{hasFilter && <button type="button" onClick={() => { setSearch(""); setNiche(""); }}>Clear search</button>}</div>}
      <p className="mile-discovery-privacy">Only members who have chosen to make their profile discoverable appear in public search.</p>
    </section>
  );
}
