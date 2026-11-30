import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, Users, Handshake, MessageCircle, BriefcaseBusiness, TrendingUp, Bot, UserRound, ShieldCheck, Search, BarChart3 } from "lucide-react";

const areas = [
  { icon: UserRound, number: "01", group: "YOUR FOUNDATION", title: "Your professional profile", status: "Available", text: "Create a clear introduction to your work. Add your niche, skills, services, experience and portfolio links. Choose whether your profile is visible in public discovery.", action: "Set up your profile", href: "/dashboard" },
  { icon: Compass, number: "02", group: "YOUR NETWORK", title: "Discover freelancers", status: "Available", text: "Search member profiles by specialty, skills and services. Find people whose expertise could complement yours, strengthen a project or introduce a new perspective.", action: "Discover people", href: "/#discover-freelancers" },
  { icon: Users, number: "03", group: "YOUR NETWORK", title: "Community", status: "Available", text: "Join conversations with other freelancers. Share lessons, ask questions, discuss your work and learn from people building independent careers.", action: "Visit Community", href: "/community" },
  { icon: MessageCircle, number: "04", group: "YOUR NETWORK", title: "Private messaging", status: "Available", text: "Start a private conversation to discuss an introduction, a question or a possible collaboration. Keep communication clear, respectful and professional.", action: "Open messages", href: "/messages" },
  { icon: Handshake, number: "05", group: "YOUR NETWORK", title: "Connections", status: "Being developed", text: "A dedicated way to send, accept and manage professional connection requests is being developed as the next layer of the MILE network.", action: "Explore the network", href: "/community" },
  { icon: BriefcaseBusiness, number: "06", group: "YOUR WORK", title: "Opportunities", status: "Available", text: "Browse projects and collaboration opportunities shared by the community. Review the brief, requested skills and terms before deciding whether to reach out.", action: "Browse opportunities", href: "/community/jobs" },
  { icon: BriefcaseBusiness, number: "07", group: "YOUR WORK", title: "Services and gig workspace", status: "Available", text: "Organise the services you offer, keep useful details in one place and review the offers you are working to improve.", action: "Open workspace", href: "/dashboard" },
  { icon: BarChart3, number: "08", group: "YOUR GROWTH", title: "Performance and Growth Plan", status: "Available", text: "Record performance information, review changes over time and turn what you learn into practical next steps. Focus on improvements rather than guesswork.", action: "View Growth Plan", href: "/dashboard" },
  { icon: Bot, number: "09", group: "YOUR GROWTH", title: "AI Growth Coach", status: "Available", text: "Think through your positioning, services, performance and next actions with practical AI guidance. Evaluate suggestions against your own experience.", action: "Meet your coach", href: "/dashboard" },
  { icon: Search, number: "10", group: "YOUR GROWTH", title: "Gig Analyzer and research", status: "Available", text: "Review service listings for clarity, explore relevant search phrases and compare competitor positioning. Research informs decisions; it does not guarantee rankings or sales.", action: "Explore research tools", href: "/dashboard" },
];

const groups = ["YOUR FOUNDATION", "YOUR NETWORK", "YOUR WORK", "YOUR GROWTH"];

export default function ExploreMilePage() {
  return <main className="mile-guide-page">
    <header className="mile-guide-header">
      <Link href="/" className="mile-guide-logo"><img src="/mile-logo.png" alt="MILE"/></Link>
      <nav aria-label="Guide navigation"><a href="#platform-map">Platform map</a><a href="#how-to-start">How to start</a></nav>
      <Link href="/signup" className="mile-guide-header-cta">Join MILE <ArrowUpRight size={15}/></Link>
    </header>

    <section className="mile-guide-hero">
      <div className="mile-guide-hero-copy"><p className="mile-guide-kicker"><span/> THE MILE FIELD GUIDE</p><h1>Know your way<br/><em>around MILE.</em></h1><span>MILE brings your professional network, opportunities and growth tools into one place. This guide shows you what is here, how each part works and where your next step could begin.</span><div className="mile-guide-hero-actions"><Link href="/signup" className="mile-guide-cta">Become part of MILE <ArrowRight size={16}/></Link><Link href="/#discover-freelancers" className="mile-guide-secondary">Meet the community <ArrowUpRight size={15}/></Link></div></div>
      <div className="mile-guide-visual" role="img" aria-label="The MILE journey: discover, connect, collaborate and grow">
        <div className="mile-guide-visual-top"><span>THE MILE JOURNEY</span><span>01 — 04</span></div>
        <div className="mile-guide-route"><div><i>01</i><span>Discover</span></div><div><i>02</i><span>Connect</span></div><div><i>03</i><span>Collaborate</span></div><div><i>04</i><span>Grow</span></div></div>
        <div className="mile-guide-visual-foot"><span>EVERY STEP HAS A PURPOSE.</span><span>MOVE FORWARD, TOGETHER.</span></div>
      </div>
      <div className="mile-guide-hero-meta"><span>PEOPLE FIRST</span><span>BUILT FOR INDEPENDENT WORK</span><span>GROW AT YOUR OWN PACE</span></div>
    </section>

    <section className="mile-guide-principle" id="how-to-start"><div><span>THE MILE PRINCIPLE</span><h2>Assess. Improve. Connect.<br/><em>Act. Measure. Repeat.</em></h2></div><p>Progress is rarely one big leap. It is a series of purposeful steps—supported by useful tools, honest learning and the people you meet along the way.</p></section>

    <section className="mile-guide-content" id="platform-map">
      <div className="mile-guide-section-title"><div><p>THE PLATFORM MAP</p><h2>Everything has a place.</h2><span>Explore the different parts of MILE, what they help you do and where to find them.</span></div><div className="mile-guide-total"><strong>10</strong><span>platform areas<br/>and growing</span></div></div>
      {groups.map(group=><div className="mile-guide-group" key={group}><div className="mile-guide-group-title"><span>{group}</span><i/></div><div className="mile-guide-grid">{areas.filter(area=>area.group===group).map(({icon:Icon,number,title,status,text,action,href})=><article className="mile-guide-card" key={number}><div className="mile-guide-card-top"><span>{number}</span><Icon size={19}/></div><div className={status==="Available"?"mile-guide-card-status":"mile-guide-card-status is-building"}>{status}</div><h3>{title}</h3><p>{text}</p><Link href={href}>{action} <ArrowRight size={14}/></Link></article>)}</div></div>)}
    </section>

    <section className="mile-guide-bottom"><ShieldCheck size={23}/><div><h2>Your profile. Your choice.</h2><p>Only share details you are comfortable making visible. Public discovery is opt-in, and MILE should be a place where members treat one another’s time, work and information with respect.</p></div></section>
    <section className="mile-guide-end"><p>EVERY STEP HAS A PURPOSE.</p><h2>Your next move<br/><em>starts somewhere.</em></h2><Link href="/signup">Find your place in MILE <ArrowRight size={16}/></Link></section>
    <footer className="mile-guide-footer"><Link href="/">← Back to MILE</Link><span>PEOPLE · OPPORTUNITY · PROGRESS</span><Link href="/login">Already a member? Log in <ArrowRight size={14}/></Link></footer>
  </main>;
}
