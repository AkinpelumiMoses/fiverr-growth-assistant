"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, ArrowUpRight, Search, Users, X, BriefcaseBusiness, SlidersHorizontal } from "lucide-react";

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
  { label: "Creative, Design & Media", items: ["Branding & Graphic Design", "Logo Design", "Print Design", "Packaging Design", "UI/UX Design", "Product Design", "Web Design", "Illustration & Digital Art", "Motion Graphics", "3D Design & Animation", "Video Editing", "Photography", "Animation", "Audio Production"] },
  { label: "Software, Web & Product", items: ["Web Development", "Software Development", "Frontend Development", "Backend Development", "Full-Stack Development", "Mobile App Development", "iOS Development", "Android Development", "WordPress Development", "Shopify Development", "No-Code Development", "Game Development", "Product Management", "QA & Software Testing"] },
  { label: "Data, AI & Infrastructure", items: ["AI & Machine Learning", "Generative AI", "Data Science & Analytics", "Data Engineering", "Database Administration", "Cybersecurity", "Cloud Computing & DevOps", "IT Support & Networking", "Automation & Integrations", "Blockchain Development", "Embedded Systems & IoT", "Robotics & Hardware"] },
  { label: "Marketing, Content & Growth", items: ["Digital Marketing", "SEO & SEM", "Social Media Management", "Social Media Advertising", "Content Marketing", "Email Marketing", "Marketing Strategy", "E-commerce Management", "Sales & Lead Generation", "Public Relations", "Writing & Copywriting", "Technical Writing", "Translation & Localization"] },
  { label: "Business & Professional Services", items: ["Virtual Assistance", "Administrative Support", "Project Management", "Business Analysis", "Business Consulting", "Finance & Accounting", "Human Resources", "Customer Support", "Legal & Compliance", "Research & Education", "Voiceover & Audio", "Music & Sound Design"] },
];

const featuredSpecialties = ["Web Development", "Branding & Graphic Design", "AI & Machine Learning", "UI/UX Design", "Digital Marketing"];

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
    }, 260);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, niche, supabase]);

  const hasFilter = Boolean(search.trim() || niche);
  const resultCount = Number(members[0]?.total_count ?? 0);

  return (
    <section id="discover-freelancers" className="mile-discovery-section" aria-labelledby="mile-discovery-title">
      <div className="mile-discovery-shell">
        <div className="mile-discovery-heading">
          <div className="mile-discovery-heading-copy">
            <p className="mile-eyebrow"><span /> THE MILE NETWORK</p>
            <h2 id="mile-discovery-title">Find your next<br /><em>great collaborator.</em></h2>
            <p>Search the people already building on MILE. Explore by specialty, find complementary skills and get to know the person behind the work.</p>
          </div>
          <div className="mile-discovery-count" aria-live="polite">
            <span className="mile-discovery-count-icon"><Users size={19} /></span>
            <span><strong>{loading ? "—" : resultCount.toLocaleString()}</strong><small>{hasFilter ? "matching professionals" : "discoverable members"}</small></span>
          </div>
        </div>

        <div className="mile-discovery-search-panel">
          <label className="mile-discovery-search">
            <Search size={21} aria-hidden="true" />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="What kind of professional are you looking for?" aria-label="Search freelancers by name, skill or service" />
            {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={17} /></button>}
          </label>
          <label className="mile-discovery-select-wrap">
            <span><SlidersHorizontal size={13} /> SPECIALTY</span>
            <select value={niche} onChange={event => setNiche(event.target.value)} aria-label="Filter freelancers by specialty">
              <option value="">All fields</option>
              {nicheGroups.map(group => <optgroup key={group.label} label={group.label}>
                {group.items.map(item => <option key={item} value={item}>{item}</option>)}
              </optgroup>)}
            </select>
          </label>
        </div>

        <div className="mile-discovery-explore-row">
          <span>EXPLORE POPULAR FIELDS</span>
          <div className="mile-discovery-tags">
            {featuredSpecialties.map(item => <button key={item} type="button" aria-pressed={niche === item} className={niche === item ? "is-active" : ""} onClick={() => setNiche(current => current === item ? "" : item)}>{item}</button>)}
          </div>
        </div>

        <div className="mile-discovery-results-head">
          <div><span className="mile-discovery-overline">{hasFilter ? "SEARCH RESULTS" : "PEOPLE ON MILE"}</span><p>{hasFilter ? `${resultCount.toLocaleString()} professionals match your search` : "A first look at the people in our network"}</p></div>
          <Link href="/community">Browse the full network <ArrowUpRight size={16} /></Link>
        </div>

        {loading ? <div className="mile-discovery-grid" aria-label="Loading freelancers">{[1, 2, 3, 4].map(item => <div className="mile-discovery-skeleton" key={item} />)}</div>
          : error ? <p className="mile-discovery-empty" role="status">{error}</p>
          : members.length ? <div className="mile-discovery-grid">{members.map(member => {
            const initials = (member.display_name || "MILE").split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
            const skillTags = (member.skills || member.services_offered || "").split(/[,|•\n]/).map(value => value.trim()).filter(Boolean).slice(0, 3);
            const availability = member.availability_status === "open" ? "Open to work" : member.availability_status === "limited" ? "Limited availability" : "MILE member";
            return <article className="mile-discovery-card" key={member.id}>
              <Link href={`/community/${member.id}`} className={`mile-discovery-card-cover${member.cover_image_url ? " has-cover" : " no-cover"}`} aria-label={`View ${member.display_name || "freelancer"}'s profile`}>
                {member.cover_image_url ? <img src={member.cover_image_url} alt="" loading="lazy" /> : <span className="mile-discovery-cover-art" aria-hidden="true"><i className="cover-art-orbit" /><i className="cover-art-block" /><span className="cover-art-word">MILE<span> / PEOPLE IN MOTION</span></span><b>{initials}</b></span>}
                <span className="mile-discovery-cover-label">MILE NETWORK</span>
                <span className="mile-discovery-cover-arrow"><ArrowUpRight size={18} /></span>
              </Link>
              <div className="mile-discovery-card-body">
                <div className="mile-discovery-card-identity">
                  <div className="mile-discovery-avatar">{member.avatar_url ? <img src={member.avatar_url} alt={`${member.display_name || "Freelancer"} profile`} loading="lazy" /> : initials}</div>
                  <span className={member.availability_status === "open" ? "mile-member-status is-open" : "mile-member-status"}><i />{availability}</span>
                </div>
                <div className="mile-discovery-card-intro">
                  <h3>{member.display_name || "MILE freelancer"}</h3>
                  <p className="mile-discovery-niche">{member.primary_niche || "Independent professional"}</p>
                </div>
                <p className="mile-discovery-bio">{member.bio || member.services_offered || member.skills || "Visit this profile to learn more about their work, skills and experience."}</p>
                {skillTags.length > 0 && <div className="mile-discovery-skill-tags">{skillTags.map((tag, index) => <span key={`${tag}-${index}`}>{tag}</span>)}</div>}
                <div className="mile-discovery-card-footer">
                  <span>{typeof member.experience_years === "number" && member.experience_years > 0 ? `${member.experience_years}+ years experience` : "Independent professional"}</span>
                  <Link href={`/community/${member.id}`}>View profile <ArrowRight size={15} /></Link>
                </div>
              </div>
            </article>;
          })}</div>
          : <div className="mile-discovery-empty"><BriefcaseBusiness size={27} /><strong>{hasFilter ? "No matching members just yet." : "The network is taking shape."}</strong><p>{hasFilter ? "Try a broader term or choose another field. New professionals become visible as they make their profiles discoverable." : "Freelancers who choose to make their profiles discoverable will appear here."}</p>{hasFilter && <button type="button" onClick={() => { setSearch(""); setNiche(""); }}>Clear search and filters</button>}</div>}

        <div className="mile-discovery-bottom"><span>DISCOVER / CONNECT / COLLABORATE</span><p>Profiles appear here only when members choose to be discoverable.</p><Link href="/signup">Become part of MILE <ArrowRight size={15} /></Link></div>
      </div>
    </section>
  );
}
