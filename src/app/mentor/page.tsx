"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BrainCircuit, CheckCircle2, MessageSquare, Send, ShieldCheck, Sparkles } from "lucide-react";

type Stage = "requirements" | "scale" | "architecture" | "deep-dive" | "review";
type Message = { role: "user" | "assistant"; content: string };

const systems = [
  { id: "payments", name: "Payment processing platform", starter: "Design a payment platform that safely handles retries, provider timeouts, ledger posting and reconciliation." },
  { id: "messaging", name: "Real-time messaging", starter: "Design one-to-one and group messaging with online delivery, offline inboxes and multi-device sync." },
  { id: "feed", name: "Personalized news feed", starter: "Design a personalized feed with ranking, pagination, privacy changes and high-follower accounts." },
  { id: "notifications", name: "Multi-channel notifications", starter: "Design email, push and SMS delivery with preferences, priorities, provider limits and retries." },
  { id: "video", name: "Video streaming platform", starter: "Design video upload, transcoding, catalog discovery and global adaptive-bitrate playback." },
  { id: "custom", name: "My own system", starter: "I want to design a system. Help me clarify the problem and define the requirements." },
];

const stages: { id: Stage; label: string; detail: string }[] = [
  { id: "requirements", label: "Requirements", detail: "Clarify scope and success criteria" },
  { id: "scale", label: "Scale", detail: "Estimate workload and capacity" },
  { id: "architecture", label: "Architecture", detail: "Define components and data flows" },
  { id: "deep-dive", label: "Deep dive", detail: "Stress-test bottlenecks and failures" },
  { id: "review", label: "Review", detail: "Get structured design feedback" },
];

export default function MentorPage() {
  const [system, setSystem] = useState("payments");
  const [stage, setStage] = useState<Stage>("requirements");
  const [design, setDesign] = useState("");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const active = systems.find((item) => item.id === system) ?? systems[0];
  const stageIndex = stages.findIndex((item) => item.id === stage);
  const canSubmit = useMemo(() => Boolean(design.trim() && prompt.trim() && !loading), [design, prompt, loading]);

  async function askMentor() {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    const nextMessages = [...messages, { role: "user" as const, content: prompt.trim() }];
    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system: active.name, stage, design, prompt: prompt.trim(), conversation: messages.slice(-6) }),
      });
      const payload = await response.json() as { answer?: string; error?: string };
      if (!response.ok || !payload.answer) throw new Error(payload.error || "The mentor could not respond.");
      setMessages([...nextMessages, { role: "assistant", content: payload.answer }]);
      setPrompt("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function startSystem() {
    setDesign((current) => current || `Problem: ${active.starter}\n\nRequirements:\n- Functional:\n- Non-functional:\n\nScale assumptions:\n\nAPIs and data model:\n\nHigh-level architecture:\n\nBottlenecks and failure modes:\n\nTrade-offs:\n`);
  }

  return <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#19283c" }}>
    <header style={{ minHeight: 66, background: "#fff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "12px clamp(18px,4vw,64px)" }}>
      <Link href="/" style={{ color: "#263b56", textDecoration: "none", fontWeight: 750 }}>⌘ system design <b>academy</b></Link>
      <Link href="/case-studies" style={{ color: "#426db6", textDecoration: "none", fontWeight: 650 }}>Case studies <ArrowRight size={15} style={{ verticalAlign: "middle" }} /></Link>
    </header>
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: "38px 20px 76px" }}>
      <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#61748e", textDecoration: "none", fontSize: 13, fontWeight: 650 }}><ArrowLeft size={15} /> Academy home</Link>
      <div style={{ marginTop: 22, maxWidth: 850 }}>
        <div style={{ color: "#4775b9", fontSize: 12, fontWeight: 800, letterSpacing: ".13em", display: "flex", alignItems: "center", gap: 7 }}><Sparkles size={14} /> M7 · AI-POWERED DESIGN COACH</div>
        <h1 style={{ fontSize: "clamp(2.1rem,4.5vw,3.4rem)", letterSpacing: "-.045em", lineHeight: 1.08, margin: "12px 0" }}>Think through the design. Defend every decision.</h1>
        <p style={{ color: "#65758b", fontSize: 17, lineHeight: 1.65 }}>A Socratic system design mentor that challenges assumptions, reviews your architecture, and helps you reason through scale, resilience and trade-offs.</p>
      </div>

      <div className="mentor-layout" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.6fr) minmax(280px, .8fr)", gap: 18, alignItems: "start", marginTop: 28 }}>
        <section style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div><div style={eyebrow}>COACHING WORKSPACE</div><h2 style={{ margin: "7px 0 4px", fontSize: 22 }}>Your design session</h2><p style={muted}>Work one stage at a time. You control what to share.</p></div>
            <span style={{ alignSelf: "start", background: "#edf4ff", color: "#3568ad", borderRadius: 99, padding: "7px 11px", fontSize: 12, fontWeight: 750 }}>AI mentor</span>
          </div>
          <label style={fieldLabel}>System to design
            <select value={system} onChange={(event) => { setSystem(event.target.value); setMessages([]); }} style={control}>{systems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 8, margin: "18px 0 20px" }}>
            {stages.map((item, index) => <button key={item.id} onClick={() => setStage(item.id)} style={{ textAlign: "left", padding: 12, borderRadius: 11, border: stage === item.id ? "1px solid #83a6d7" : "1px solid #e1e7ef", background: stage === item.id ? "#eff5ff" : "#fff", color: "#30445f", cursor: "pointer" }}><span style={{ display: "block", fontSize: 11, color: "#6e83a0", fontWeight: 800 }}>STAGE {index + 1}</span><b style={{ display: "block", margin: "4px 0" }}>{item.label}</b><span style={{ color: "#75859a", fontSize: 11 }}>{item.detail}</span></button>)}
          </div>
          <label style={fieldLabel}>Your design notes
            <textarea value={design} onChange={(event) => setDesign(event.target.value)} maxLength={12000} placeholder="Capture requirements, traffic estimates, APIs, data model, components, request flows, failure modes and trade-offs…" style={{ ...control, minHeight: 240, resize: "vertical", lineHeight: 1.6 }} />
          </label>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
            <button onClick={startSystem} style={secondaryButton}>Insert a design outline</button>
            <span style={{ color: "#8a97a8", fontSize: 11 }}>{design.length.toLocaleString()} / 12,000 characters</span>
          </div>
          <label style={{ ...fieldLabel, marginTop: 18 }}>What should the mentor focus on?
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={2000} placeholder="Example: Challenge my partition key and explain what could become a hot shard." style={{ ...control, minHeight: 86, resize: "vertical" }} />
          </label>
          {error && <div role="alert" style={{ background: "#fff4f1", color: "#9d3c2e", border: "1px solid #f1d2ca", borderRadius: 10, padding: 12, marginTop: 12 }}>{error}</div>}
          <button disabled={!canSubmit} onClick={askMentor} style={{ ...primaryButton, marginTop: 14, opacity: canSubmit ? 1 : .55, cursor: canSubmit ? "pointer" : "not-allowed" }}>{loading ? "Mentor is thinking…" : "Get coaching feedback"} <Send size={15} /></button>
          <p style={{ color: "#8491a2", fontSize: 11, lineHeight: 1.5, marginTop: 12 }}>Your notes are sent to the configured AI provider for this request. They are not saved to an academy account. Do not include credentials, personal data or confidential work information.</p>
        </section>

        <aside style={panel}>
          <div style={eyebrow}>YOUR COACHING PATH</div><h2 style={{ margin: "8px 0 16px", fontSize: 20 }}>Five design checkpoints</h2>
          {stages.map((item, index) => <div key={item.id} style={{ display: "flex", gap: 10, padding: "12px 0", borderTop: "1px solid #edf0f4" }}><span style={{ width: 27, height: 27, flex: "0 0 27px", borderRadius: 9, display: "grid", placeItems: "center", background: index <= stageIndex ? "#eaf2ff" : "#f2f4f7", color: "#426fae", fontSize: 12, fontWeight: 800 }}>{index + 1}</span><div><b style={{ fontSize: 13 }}>{item.label}</b><p style={{ ...muted, fontSize: 12, margin: "3px 0 0" }}>{item.detail}</p></div></div>)}
          <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "#f1f6fd" }}><ShieldCheck size={18} color="#4775b9" /><b style={{ display: "block", marginTop: 7, fontSize: 13 }}>A mentor, not an answer generator</b><p style={{ ...muted, fontSize: 12, marginBottom: 0 }}>Expect clarifying questions, critique and next steps—not a one-click architecture you cannot explain.</p></div>
          <Link href="/studio" style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#426db6", textDecoration: "none", fontWeight: 700, fontSize: 13, marginTop: 18 }}>Continue in Design Studio <ArrowRight size={15} /></Link>
        </aside>
      </div>

      {messages.length > 0 && <section style={{ ...panel, marginTop: 18 }}><div style={eyebrow}><MessageSquare size={13} style={{ verticalAlign: "middle" }} /> MENTOR CONVERSATION</div><div style={{ display: "grid", gap: 16, marginTop: 14 }}>{messages.map((message, index) => <article key={index} style={{ padding: 16, borderRadius: 12, background: message.role === "assistant" ? "#f1f6fd" : "#fafbfd", border: "1px solid #e7edf5" }}><b style={{ color: message.role === "assistant" ? "#3568ad" : "#4a5c73", fontSize: 12 }}>{message.role === "assistant" ? "SYSTEM DESIGN MENTOR" : "YOU"}</b><p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, marginBottom: 0 }}>{message.content}</p></article>)}</div></section>}
      <div style={{ display: "flex", gap: 8, alignItems: "center", color: "#8793a3", fontSize: 12, marginTop: 20 }}><CheckCircle2 size={15} /> Educational coaching only. Validate designs with workload data, threat modeling and operational tests.</div>
    </div>
    <style jsx>{`
      @media (max-width: 820px) { .mentor-layout { grid-template-columns: 1fr; } }
      button:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid #9bb9e5; outline-offset: 2px; }
    `}</style>
  </main>;
}

const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7ef", borderRadius: 16, padding: "clamp(16px,2.5vw,24px)", minWidth: 0 };
const muted: React.CSSProperties = { color: "#718198", fontSize: 13, lineHeight: 1.55 };
const eyebrow: React.CSSProperties = { color: "#577bb3", fontSize: 11, fontWeight: 800, letterSpacing: ".12em" };
const fieldLabel: React.CSSProperties = { display: "block", color: "#435670", fontSize: 13, fontWeight: 700, marginTop: 16 };
const control: React.CSSProperties = { display: "block", width: "100%", boxSizing: "border-box", marginTop: 8, padding: "11px 12px", border: "1px solid #dce4ef", borderRadius: 9, color: "#263a55", background: "#fff", font: "inherit", fontWeight: 450 };
const secondaryButton: React.CSSProperties = { border: "1px solid #dce4ef", background: "#fff", color: "#45617f", borderRadius: 9, padding: "9px 12px", fontWeight: 650, cursor: "pointer" };
const primaryButton: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, border: 0, background: "#3569b4", color: "#fff", borderRadius: 9, padding: "11px 15px", fontWeight: 700 };
