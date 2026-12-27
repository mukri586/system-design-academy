"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Boxes, CheckCircle2, ChevronDown, Clock3, Code2, Compass, Layers3, Search, ShieldCheck, Sparkles, Target, Users } from "lucide-react";
import { lessons, type Track } from "@/data/lessons";
import LoadBalancerLab from "@/components/load-balancer-lab";

export default function HomePage() {
  const [track, setTrack] = useState<Track>("TPM");
  const [query, setQuery] = useState("");
  const [activeLesson, setActiveLesson] = useState("load-balancing");
  const filtered = useMemo(() => lessons.filter((lesson) => (lesson.title + lesson.category + lesson.description).toLowerCase().includes(query.toLowerCase())), [query]);
  const selected = lessons.find((lesson) => lesson.id === activeLesson) ?? lessons[0];

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Layers3 size={19} /></span><span>system design <b>academy</b></span></a>
        <nav className="main-nav"><a className="active" href="#curriculum">Explore</a><a href="#lab">Interactive labs</a><a href="#method">How it works</a></nav>
        <div className="top-actions"><span className="avatar">G</span><span className="profile-label">Guest learner</span><button className="outline-button" onClick={() => document.getElementById("curriculum")?.scrollIntoView({ behavior: "smooth" })}>Start learning <ArrowRight size={15} /></button></div>
      </header>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> SYSTEM DESIGN, MADE TANGIBLE</div>
          <h1>Understand the system.<br /><span>See how it works.</span></h1>
          <p className="hero-description">Explore real architectures, trace requests, and stress-test your decisions in interactive 3D learning labs.</p>
          <div className="hero-actions"><button className="primary-button" onClick={() => document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" })}>Explore the first lab <ArrowRight size={17} /></button><a className="text-link" href="#curriculum">Browse curriculum</a></div>
          <div className="hero-proof"><span><CheckCircle2 size={15} /> Practical architecture</span><span><CheckCircle2 size={15} /> Real-world trade-offs</span><span><CheckCircle2 size={15} /> Built for TPMs & developers</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract illustration of connected system components">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-node node-core"><Layers3 size={29} /><b>System</b><small>architecture</small></div>
          <div className="hero-node node-a"><Users size={21} /><small>Users</small></div><div className="hero-node node-b"><Boxes size={21} /><small>Services</small></div><div className="hero-node node-c"><ShieldCheck size={21} /><small>Data</small></div>
          <span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /><span className="orbit-dot dot-three" />
        </div>
      </section>

      <section className="stats shell"><div><strong>Visual-first</strong><span>Learn by exploring</span></div><div><strong>5 core labs</strong><span>More coming soon</span></div><div><strong>2 learning tracks</strong><span>TPM and developer</span></div><div><strong>Hands-on</strong><span>Not just diagrams</span></div></section>

      <section className="section shell" id="lab">
        <div className="section-heading"><div><div className="eyebrow">INTERACTIVE LAB · 01</div><h2>Load balancing & horizontal scaling</h2><p>See how traffic is distributed, then take servers offline to understand resilience.</p></div><span className="lesson-pill"><span className="live-dot" /> Interactive preview</span></div>
        <LoadBalancerLab />
      </section>

      <section className="section curriculum-section" id="curriculum"><div className="shell">
        <div className="section-heading"><div><div className="eyebrow">YOUR LEARNING PATH</div><h2>Build system design fluency</h2><p>Start with the foundations, then connect the concepts to real engineering decisions.</p></div><div className="track-switch" aria-label="Choose learning track"><button className={track === "TPM" ? "selected" : ""} onClick={() => setTrack("TPM")}><Compass size={15} /> TPM track</button><button className={track === "Developer" ? "selected" : ""} onClick={() => setTrack("Developer")}><Code2 size={15} /> Developer track</button></div></div>
        <div className="curriculum-toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search concepts, topics, or skills..." /></div><span className="result-count">{filtered.length} learning modules</span></div>
        <div className="lesson-grid">{filtered.map((lesson, index) => <button className={activeLesson === lesson.id ? "lesson-card chosen" : "lesson-card"} key={lesson.id} onClick={() => setActiveLesson(lesson.id)}>
          <div className="lesson-card-top"><span className={"lesson-icon " + lesson.accent}>{index === 0 ? <Layers3 /> : index === 1 ? <Boxes /> : index === 2 ? <ArrowRight /> : index === 3 ? <Target /> : <Code2 />}</span><span className="lesson-level">{lesson.level}</span></div>
          <span className="lesson-category">{lesson.category}</span><strong>{lesson.title}</strong><p>{lesson.description}</p><div className="lesson-card-bottom"><span><Clock3 size={14} /> {lesson.duration}</span><span className="card-arrow"><ArrowRight size={16} /></span></div>
        </button>)}</div>
        {filtered.length === 0 && <div className="empty-state">No modules match that search. Try another concept.</div>}
        <div className="selected-insight"><div className="insight-icon"><BookOpen size={19} /></div><div><span className="insight-label">{track} LEARNING OUTCOME · {selected.title}</span><p>{track === "TPM" ? selected.tpmOutcome : selected.developerOutcome}</p></div><button className="text-link" onClick={() => { setActiveLesson("load-balancing"); document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" }); }}>Open lab <ArrowRight size={15} /></button></div>
      </div></section>

      <section className="section shell method-section" id="method"><div className="section-heading"><div><div className="eyebrow">LEARN BY DOING</div><h2>From concept to confidence</h2><p>Every topic follows a repeatable learning loop.</p></div></div><div className="method-grid"><div><span>01</span><h3>Explore</h3><p>Inspect components and understand each system boundary.</p></div><div><span>02</span><h3>Trace</h3><p>Follow a request through the architecture, hop by hop.</p></div><div><span>03</span><h3>Simulate</h3><p>Change traffic and inject failures to see system behavior.</p></div><div><span>04</span><h3>Compare</h3><p>Evaluate alternatives and make trade-offs explicit.</p></div></div></section>

      <footer className="footer shell"><a className="brand" href="#"><span className="brand-mark"><Layers3 size={18} /></span><span>system design <b>academy</b></span></a><span>Learn the architecture behind the products you build.</span><span>Early preview · Built for curious minds</span></footer>
    </main>
  );
}
