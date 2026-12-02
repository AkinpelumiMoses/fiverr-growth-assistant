"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, ArrowUpRight, Search, Users, X, ChevronDown, Check, BriefcaseBusiness, ShieldCheck, Shield, Clock3, Sprout, TrendingUp, BadgeCheck, Crown, Award } from "lucide-react";

type Member = {
  id: string; display_name: string | null; primary_niche: string | null;
  avatar_url: string | null; cover_image_url: string | null; bio: string | null;
  skills: string | null; services_offered: string | null; experience_years: number | null;
  availability_status: string | null; verification_status: "verified" | "pending" | "unverified"; freelancer_rank: "New Freelancer" | "Rising Freelancer" | "Established Freelancer" | "Trusted Freelancer" | "Elite Freelancer"; credibility_badges: string[]; total_count: number;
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
  const [isCompactMobile, setIsCompactMobile] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const cardsTrackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const updateLayout = () => setIsCompactMobile(window.matchMedia("(max-width: 700px)").matches);
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true); setError("");
      const { data, error: queryError } = await supabase.rpc("search_public_freelancers", {
        p_search: search.trim() || null, p_niche: niche || null, p_profile_id: null, p_limit: 6,
      });
      if (!active) return;
      if (queryError) { setError("Freelancer discovery is temporarily unavailable. Please try again shortly."); setMembers([]); }
      else setMembers((data ?? []) as Member[]);
      setLoading(false);
    }, 260);
    return () => { active = false; window.clearTimeout(timer); };
  }, [search, niche, supabase]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("mousedown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, [menuOpen]);

  const hasFilter = Boolean(search.trim() || niche);
  const resultCount = Number(members[0]?.total_count ?? 0);
  const chooseNiche = (value: string) => { setNiche(value); setMenuOpen(false); setExpandedGroup(null); setActiveSlide(0); };

  const updateActiveSlide = () => {
    const track = cardsTrackRef.current;
    if (!track) return;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((child, index) => {
      const rect = child.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);
      if (distance < closestDistance) { closestDistance = distance; closestIndex = index; }
    });
    setActiveSlide(closestIndex);
  };

  const goToSlide = (index: number) => {
    const track = cardsTrackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;
    const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left, behavior: "smooth" });
    setActiveSlide(index);
  };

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

        <div className="mile-discovery-search-wrap" ref={menuRef}>
          <div className="mile-discovery-searchbar">
            <Search className="mile-discovery-search-icon" size={21} aria-hidden="true" />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="What kind of professional are you looking for?" aria-label="Search freelancers by name, skill or service" onFocus={() => setMenuOpen(false)} />
            {search && <button className="mile-discovery-clear" type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={16} /></button>}
            <span className="mile-discovery-search-divider" />
            <button type="button" className={`mile-specialty-trigger${menuOpen ? " is-open" : ""}`} aria-expanded={menuOpen} aria-haspopup="dialog" onClick={() => setMenuOpen(value => !value)}>
              <span><small>SPECIALTY</small><strong>{niche || "All fields"}</strong></span><ChevronDown size={17} />
            </button>
            <button type="button" className="mile-discovery-submit" aria-label="Search freelancers"><Search size={19} /><span>Search</span></button>
          </div>

          {menuOpen && <div className="mile-specialty-menu" role="dialog" aria-label="Choose a professional specialty">
            <div className="mile-specialty-menu-head"><div><strong>Explore specialties</strong><span>Choose a field to find relevant people</span></div><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close specialties"><X size={17} /></button></div>
            <button type="button" className={`mile-specialty-all${!niche ? " is-selected" : ""}`} onClick={() => chooseNiche("")}><span><b>All fields</b><small>Explore every professional category</small></span>{!niche && <Check size={17} />}</button>
            <div className="mile-specialty-groups">
              {nicheGroups.map((group, index) => {
                const expanded = expandedGroup === group.label;
                const groupSelected = group.items.includes(niche);
                return <section className={`mile-specialty-group${expanded ? " is-expanded" : ""}`} key={group.label}>
                  <button type="button" className="mile-specialty-group-trigger" aria-expanded={expanded} onClick={() => setExpandedGroup(expanded ? null : group.label)}>
                    <span className="mile-specialty-group-index">0{index + 1}</span><span className="mile-specialty-group-name">{group.label}<small>{group.items.length} specialties</small></span>{groupSelected && <i className="mile-specialty-selected-dot" />}<ChevronDown size={17} />
                  </button>
                  {expanded && <div className="mile-specialty-subcategories">{group.items.map(item => <button type="button" key={item} className={niche === item ? "is-selected" : ""} onClick={() => chooseNiche(item)}>{item}{niche === item && <Check size={14} />}</button>)}</div>}
                </section>;
              })}
            </div>
            <div className="mile-specialty-menu-foot"><span>{niche ? `Selected: ${niche}` : "Not sure? Start with all fields."}</span><button type="button" onClick={() => chooseNiche("")}>Clear selection</button></div>
          </div>}
        </div>

        <div className="mile-discovery-explore-row">
          <span>POPULAR FIELDS</span>
          <div className="mile-discovery-tags">{featuredSpecialties.map(item => <button key={item} type="button" aria-pressed={niche === item} className={niche === item ? "is-active" : ""} onClick={() => chooseNiche(niche === item ? "" : item)}>{item}</button>)}</div>
        </div>

        <div className="mile-discovery-results-head">
          <div><span className="mile-discovery-overline">{hasFilter ? "SEARCH RESULTS" : "PEOPLE ON MILE"}</span><p>{hasFilter ? `${resultCount.toLocaleString()} professionals match your search` : "A first look at the people in our network"}</p></div>
          <Link href="/community">Browse the full network <ArrowUpRight size={16} /></Link>
        </div>

        {loading ? <div className="mile-discovery-grid" aria-label="Loading freelancers">{[1, 2, 3, 4].map(item => <div className="mile-discovery-skeleton" key={item} />)}</div>
          : error ? <p className="mile-discovery-empty" role="status">{error}</p>
          : members.length ? <div className="mile-discovery-grid" ref={cardsTrackRef} onScroll={updateActiveSlide} aria-label="Freelancers. Swipe horizontally to explore." tabIndex={0}>{members.map(member => {
            const initials = (member.display_name || "MILE").split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
            const verificationLabel = member.verification_status === "verified" ? "Verified" : member.verification_status === "pending" ? "Pending" : "Not verified";
            const VerificationIcon = member.verification_status === "verified" ? ShieldCheck : member.verification_status === "pending" ? Clock3 : Shield;
            const RankIcon = member.freelancer_rank === "Elite Freelancer" ? Crown : member.freelancer_rank === "Trusted Freelancer" ? ShieldCheck : member.freelancer_rank === "Established Freelancer" ? BadgeCheck : member.freelancer_rank === "Rising Freelancer" ? TrendingUp : Sprout;
            const skillTags = (member.skills || member.services_offered || "").split(/[,|•\n]/).map(value => value.trim()).filter(Boolean).slice(0, 2);
            const availability = member.availability_status === "open" ? "Open to work" : member.availability_status === "limited" ? "Limited availability" : "MILE member";
            return <article className="mile-discovery-card" key={member.id}>
              {!isCompactMobile && <Link href={"/community/" + member.id} className={"mile-discovery-card-cover " + (member.cover_image_url ? "has-cover" : "no-cover")} aria-label={"View profile"}>
                {member.cover_image_url ? <img src={member.cover_image_url} alt="" loading="lazy" /> : <span className="mile-discovery-cover-art" aria-hidden="true"><i className="cover-art-orbit" /><i className="cover-art-path" /><span className="cover-art-word">MILE<span>EVERY STEP HAS A PURPOSE</span></span><b>{initials}</b></span>}
                <span className="mile-discovery-cover-label">MILE / NETWORK</span><span className="mile-discovery-cover-arrow"><ArrowUpRight size={17} /></span>
              </Link>}
              <div className="mile-discovery-card-body">
                <div className="mile-discovery-card-identity"><div className="mile-discovery-avatar">{member.avatar_url ? <img src={member.avatar_url} alt={`${member.display_name || "Freelancer"} profile`} loading="lazy" /> : initials}</div><span className={member.availability_status === "open" ? "mile-member-status is-open" : "mile-member-status"}><i />{availability}</span></div>
                <div className="mile-discovery-card-intro">
                  <h3>{member.display_name || "MILE freelancer"}</h3>
                  <p className="mile-discovery-niche">{member.primary_niche || "Independent professional"}</p>
                  <div className="mile-card-credentials">
                    <span className={`mile-credential mile-credential-verification is-${member.verification_status || "unverified"}`}><VerificationIcon size={13} strokeWidth={2.2} />{verificationLabel}</span>
                    <span className="mile-credential mile-credential-rank"><RankIcon size={13} strokeWidth={2.2} />{member.freelancer_rank || "New Freelancer"}</span>
                    {(member.credibility_badges ?? []).slice(0,1).map((badge) => <span key={badge} className="mile-credential mile-credential-earned"><Award size={13} strokeWidth={2.2} />{badge}</span>)}
                  </div>
                </div>
                <p className="mile-discovery-bio">{member.bio || member.services_offered || member.skills || "Visit this profile to learn more about their work, skills and experience."}</p>
                {skillTags.length > 0 && <div className="mile-discovery-skill-tags">{skillTags.map((tag, index) => <span key={`${tag}-${index}`}>{tag}</span>)}</div>}
                <div className="mile-discovery-card-footer"><span>{typeof member.experience_years === "number" && member.experience_years > 0 ? `${member.experience_years}+ years experience` : "Independent professional"}</span><Link href={`/community/${member.id}`}>View profile <ArrowRight size={15} /></Link></div>
              </div>
            </article>;
          })}</div>
          : <div className="mile-discovery-empty"><BriefcaseBusiness size={27} /><strong>{hasFilter ? "No matching freelancers just yet." : "The network is taking shape."}</strong><p>{hasFilter ? "Try a broader term or choose another field. New freelancers appear as their MILE profiles take shape." : "Freelancers with a public MILE profile appear here, with verified members and established ranks surfaced first."}</p>{hasFilter && <button type="button" onClick={() => { setSearch(""); setNiche(""); }}>Clear search and filters</button>}</div>}

        {!loading && !error && members.length > 1 && <div className="mile-discovery-carousel-controls" aria-label="Freelancer carousel navigation">
          <span>{String(activeSlide + 1).padStart(2, "0")} <i>/</i> {String(members.length).padStart(2, "0")}</span>
          <div>{members.map((member, index) => <button key={member.id} type="button" aria-label={`Show freelancer ${index + 1}`} aria-current={activeSlide === index ? "true" : undefined} className={activeSlide === index ? "is-active" : ""} onClick={() => goToSlide(index)} />)}</div>
          <small>Swipe to explore</small>
        </div>}

        <div className="mile-discovery-bottom"><span>DISCOVER / CONNECT / COLLABORATE</span><p>Everyone can be discovered. Verification and reputation help the right people stand out.</p><Link href="/signup">Become part of MILE <ArrowRight size={15} /></Link></div>
      </div>
    </section>
  );
}
