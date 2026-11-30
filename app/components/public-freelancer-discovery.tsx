"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, ArrowUpRight, Search, Users, X, BriefcaseBusiness } from "lucide-react";

type Member = {
  id: string;
  display_name: string | null;
  primary_niche: string | null;
  avatar_url: string | null;
  cover_image_url: string | null;
  bio: string | null;
  skills: string | null;
  services_offered: string | null;
  experience_years: number | null;
  availability_status: string | null;
  total_count: number;
};

const nicheGroups = [
  { label: "Design & Creative", items: ["Branding & Graphic Design", "UI/UX Design", "Product Design", "Illustration & Digital Art", "Motion Graphics", "3D Design & Animation", "Video Editing", "Photography"] },
  { label: "Development & Engineering", items: ["Web Development", "Software Development", "Mobile App Development", "Frontend Development", "Backend Development", "Product Management", "Architecture & Engineering", "Game Development", "Blockchain Development", "WordPress Development", "No-Code Development"] },
  { label: "Data, AI & Technology", items: ["AI & Machine Learning", "Data Science & Analytics", "Cybersecurity", "Cloud Computing & DevOps", "IT Support & Networking", "Database Administration", "Embedded Systems & IoT", "Robotics & Hardware", "QA & Software Testing", "Automation & Integrations"] },
  { label: "Marketing & Business", items: ["Digital Marketing", "SEO & SEM", "Social Media Management", "Content Marketing", "Writing & Copywriting", "Technical Writing", "Translation & Localization", "Sales & Lead Generation", "E-commerce Management", "Business Consulting"] },
  { label: "Professional Support", items: ["Virtual Assistance", "Administrative Support", "Project Management", "Finance & Accounting", "Human Resources", "Customer Support", "Legal & Compliance", "Voiceover & Audio", "Music & Sound Design", "Research & Education"] },
];

export default function PublicFreelancerDiscovery() {
  const supabase = useMemo(() => createClient(), []);
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const { data, error: queryError } = await supabase.rpc("search_public_freelancers", {
        p_search: search.trim() || null,
        p_niche: niche || null,
        p_profile_id: null,
        p_limit: 6,
      });
      if (!active) return;
      if (queryError) {
        setError("Freelancer discovery is temporarily unavailable. Please try again shortly.");
        setMembers([]);
      } else {
        setMembers((data ?? []) as Member[]);
      }
      setLoading(false);
    }, 220);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, niche, supabase]);

  const hasFilter = Boolean(search.trim() || niche);
  const heading = hasFilter ? "People worth meeting." : "Find the right people for the work ahead.";

  return (
    <section id="discover-freelancers" className="mile-discovery-section">
      <div className="mile-discovery-shell">
        <div className="mile-discovery-heading">
          <div>
            <p className="mile-eyebrow"><span /> THE MILE NETWORK</p>
            <h2>{heading}</h2>
            <p>Meet real freelancers across creative, technical and professional fields. Search by skill or explore a specialty to find people who could move your next project forward.</p>
          </div>
          <div className="mile-discovery-count" aria-live="polite">
            <span className="mile-discovery-count-icon"><Users size={17}/></span>
            <span><strong>{loading ? "—" : Number(members[0]?.total_count ?? 0).toLocaleString()}</strong><small>{hasFilter ? "matching members" : "public members"}</small></span>
          </div>
        </div>

        <div className="mile-discovery-controls">
          <label className="mile-discovery-search">
            <Search size={20} aria-hidden="true"/>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name, skill or service…" aria-label="Search freelancers by name, skill or service"/>
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={17}/></button>}
          </label>
          <label className="mile-discovery-select-wrap">
            <span>Explore a specialty</span>
            <select value={niche} onChange={event => setNiche(event.target.value)} aria-label="Filter freelancers by specialty">
              <option value="">All specialties</option>
              {nicheGroups.map(group => <optgroup key={group.label} label={group.label}>
                {group.items.map(item => <option key={item} value={item}>{item}</option>)}
              </optgroup>)}
            </select>
          </label>
        </div>

        <div className="mile-discovery-explore-row">
          <span>POPULAR SPECIALTIES</span>
          <div className="mile-discovery-tags">
            {["Web Development", "Branding & Graphic Design", "AI & Machine Learning", "UI/UX Design", "Digital Marketing"].map(item =>
              <button key={item} type="button" className={niche === item ? "is-active" : ""} onClick={() => setNiche(current => current === item ? "" : item)}>{item}</button>
            )}
          </div>
        </div>

        <div className="mile-discovery-results-head">
          <div><span className="mile-discovery-overline">{hasFilter ? "YOUR SEARCH" : "THE COMMUNITY"}</span><p>{hasFilter ? "Freelancers matching your search" : "A few people to get you started"}</p></div>
          <Link href="/community">Explore the full community <ArrowUpRight size={15}/></Link>
        </div>

        {loading ? <div className="mile-discovery-grid">{[1,2,3].map(item => <div className="mile-discovery-skeleton" key={item}/>)}</div>
          : error ? <p className="mile-discovery-empty" role="status">{error}</p>
          : members.length ? <div className="mile-discovery-grid">{members.map(member => {
            const initials = (member.display_name || "M").split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
            const skillTags = (member.skills || member.services_offered || "").split(/[,|•\n]/).map(value => value.trim()).filter(Boolean).slice(0,3);
            return <article className="mile-discovery-card" key={member.id}>
              <Link href={\`/community/\${member.id}\`} className="mile-discovery-card-cover" aria-label={\`View \${member.display_name || "freelancer"}'s profile\`}>
                {member.cover_image_url ? <img src={member.cover_image_url} alt="" loading="lazy"/> : <span className="mile-discovery-cover-mark">MILE <i>MEMBER</i></span>}
                <span className="mile-discovery-cover-arrow"><ArrowUpRight size={17}/></span>
              </Link>
              <div className="mile-discovery-card-body">
                <div className="mile-discovery-card-identity">
                  <div className="mile-discovery-avatar">{member.avatar_url ? <img src={member.avatar_url} alt={\`\${member.display_name || "Freelancer"} profile\`} loading="lazy"/> : initials}</div>
                  <span className={member.availability_status === "open" ? "mile-member-status is-open" : "mile-member-status"}><i/>{member.availability_status === "open" ? "Open to work" : member.availability_status === "limited" ? "Limited availability" : "MILE member"}</span>
                </div>
                <h3>{member.display_name || "MILE freelancer"}</h3>
                <p className="mile-discovery-niche">{member.primary_niche || "Independent freelancer"}</p>
                <p className="mile-discovery-bio">{member.bio || member.services_offered || member.skills || "Visit this profile to learn more about their work and experience."}</p>
                {skillTags.length > 0 && <div className="mile-discovery-skill-tags">{skillTags.map((tag,index)=><span key={\`\${tag}-\${index}\`}>{tag}</span>)}</div>}
                <div className="mile-discovery-card-footer">
                  {typeof member.experience_years === "number" && member.experience_years > 0 ? <span>{member.experience_years}+ years experience</span> : <span>Independent professional</span>}
                  <Link href={\`/community/\${member.id}\`}>View profile <ArrowRight size={14}/></Link>
                </div>
              </div>
            </article>;
          })}</div>
          : <div className="mile-discovery-empty"><BriefcaseBusiness size={25}/><strong>{hasFilter ? "No matching members just yet." : "The network is growing."}</strong><p>{hasFilter ? "Try another specialty or a broader search. More professionals join MILE as the network grows." : "Freelancers who choose to make their profiles discoverable will appear here."}</p>{hasFilter && <button type="button" onClick={() => {setSearch("");setNiche("");}}>Clear filters</button>}</div>}

        <div className="mile-discovery-bottom"><span>01 / DISCOVER</span><p>Only members who choose to make their profiles public appear in this directory.</p><Link href="/signup">Join the network <ArrowRight size={14}/></Link></div>
      </div>
    </section>
  );
}
