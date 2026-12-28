"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Award, CheckCircle2, CircleHelp, LockKeyhole, RotateCcw, Target, Trophy } from "lucide-react";
import { designChallenges } from "@/data/design-challenges";
import { getSupabaseBrowserClient } from "@/lib/supabase";

type Progress = Record<string, { stageIndex: number; answers: Record<string, number>; completed: boolean; bestScore: number }>;
const STORAGE_KEY = "sda-challenge-progress-v1";
const CLOUD_PROGRESS_KEY = "m8-challenges";

export default function ChallengesPage() {
  const [progress, setProgress] = useState<Progress>({});
  const [selectedId, setSelectedId] = useState(designChallenges[0].id);
  const [stageIndex, setStageIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"guest" | "syncing" | "synced" | "offline">("guest");
  const challenge = designChallenges.find((item) => item.id === selectedId) ?? designChallenges[0];
  const stage = challenge.stages[stageIndex];
  const saved = progress[challenge.id] ?? { stageIndex: 0, answers: {}, completed: false, bestScore: 0 };
  const score = useMemo(() => stage.questions.reduce((total, question, index) => total + (saved.answers[`${stage.id}:${index}`] === question.answer ? 1 : 0), 0), [saved.answers, stage]);
  const answered = stage.questions.filter((_, index) => saved.answers[`${stage.id}:${index}`] !== undefined).length;
  const totalQuestions = challenge.stages.reduce((sum, item) => sum + item.questions.length, 0);
  const correctTotal = challenge.stages.reduce((sum, item) => sum + item.questions.filter((question, index) => saved.answers[`${item.id}:${index}`] === question.answer).length, 0);
  const unlocked = designChallenges.filter((item, index) => index === 0 || Boolean(progress[designChallenges[index - 1].id]?.completed)).map((item) => item.id);
  const completedCount = designChallenges.filter((item) => progress[item.id]?.completed).length;

  useEffect(() => {
    let active = true;
    async function loadProgress() {
      let local: Progress = {};
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) local = JSON.parse(raw) as Progress;
      } catch { local = {}; }
      if (!active) return;
      setProgress(local);
      setReady(true);
      const supabase = getSupabaseBrowserClient();
      if (!supabase) { setSyncStatus("guest"); return; }
      setSyncStatus("syncing");
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!active || !auth.user) { setSyncStatus("guest"); return; }
        const { data, error } = await supabase.from("learner_progress").select("payload").eq("user_id", auth.user.id).eq("progress_key", CLOUD_PROGRESS_KEY).maybeSingle();
        if (error) throw error;
        const remote = data?.payload && typeof data.payload === "object" ? data.payload as Progress : {};
        const merged: Progress = { ...remote };
        for (const [id, localItem] of Object.entries(local)) {
          const remoteItem = merged[id];
          if (!remoteItem) { merged[id] = localItem; continue; }
          merged[id] = {
            stageIndex: Math.max(remoteItem.stageIndex ?? 0, localItem.stageIndex ?? 0),
            completed: Boolean(remoteItem.completed || localItem.completed),
            bestScore: Math.max(remoteItem.bestScore ?? 0, localItem.bestScore ?? 0),
            answers: { ...remoteItem.answers, ...localItem.answers },
          };
        }
        if (!active) return;
        setProgress(merged);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        const { error: saveError } = await supabase.from("learner_progress").upsert({ user_id: auth.user.id, progress_key: CLOUD_PROGRESS_KEY, payload: merged, updated_at: new Date().toISOString() }, { onConflict: "user_id,progress_key" });
        if (saveError) throw saveError;
        if (active) setSyncStatus("synced");
      } catch { if (active) setSyncStatus("offline"); }
    }
    void loadProgress();
    return () => { active = false; };
  }, []);

  function updateProgress(next: Progress) {
    setProgress(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local persistence is best-effort */ }
    const supabase = getSupabaseBrowserClient();
    if (supabase) void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { error } = await supabase.from("learner_progress").upsert({ user_id: data.user.id, progress_key: CLOUD_PROGRESS_KEY, payload: next, updated_at: new Date().toISOString() }, { onConflict: "user_id,progress_key" });
      setSyncStatus(error ? "offline" : "synced");
    });
  }

  function chooseChallenge(id: string) {
    setSelectedId(id);
    setStageIndex(0);
    setShowResults(false);
  }

  function chooseAnswer(questionIndex: number, answerIndex: number) {
    const key = `${stage.id}:${questionIndex}`;
    updateProgress({ ...progress, [challenge.id]: { ...saved, answers: { ...saved.answers, [key]: answerIndex } } });
  }

  function finishStage() {
    const stageCorrect = stage.questions.filter((question, index) => saved.answers[`${stage.id}:${index}`] === question.answer).length;
    const allAnswered = answered === stage.questions.length;
    if (!allAnswered) return;
    const last = stageIndex === challenge.stages.length - 1;
    const nextScore = correctTotal - score + stageCorrect;
    updateProgress({ ...progress, [challenge.id]: { ...saved, stageIndex: Math.max(saved.stageIndex, last ? stageIndex : stageIndex + 1), completed: saved.completed || last, bestScore: Math.max(saved.bestScore, nextScore) } });
    setShowResults(true);
  }

  function advance() {
    if (stageIndex < challenge.stages.length - 1) setStageIndex(stageIndex + 1);
    setShowResults(false);
  }

  function resetChallenge() {
    const next = { ...progress };
    delete next[challenge.id];
    updateProgress(next);
    setStageIndex(0);
    setShowResults(false);
  }

  return <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#19283c" }}>
    <header style={{ minHeight: 66, background: "#fff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "12px clamp(18px,4vw,64px)" }}>
      <Link href="/" style={{ color: "#263b56", textDecoration: "none", fontWeight: 750 }}>⌘ system design <b>academy</b></Link>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}><span style={{ color: syncStatus === "synced" ? "#25845c" : "#8190a3", fontSize: 11 }}>{syncStatus === "synced" ? "Cloud synced" : syncStatus === "syncing" ? "Syncing…" : syncStatus === "offline" ? "Local save · sync unavailable" : "Guest progress"}</span><Link href="/account" style={{ color: "#426db6", textDecoration: "none", fontWeight: 650 }}>Account</Link><Link href="/mentor" style={{ color: "#426db6", textDecoration: "none", fontWeight: 650 }}>AI Mentor <ArrowRight size={15} style={{ verticalAlign: "middle" }} /></Link></div>
    </header>
    <div style={{ maxWidth: 1220, margin: "0 auto", padding: "38px 20px 76px" }}>
      <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#61748e", textDecoration: "none", fontSize: 13, fontWeight: 650 }}><ArrowLeft size={15} /> Academy home</Link>
      <div style={{ marginTop: 22, maxWidth: 850 }}>
        <div style={{ color: "#4775b9", fontSize: 12, fontWeight: 800, letterSpacing: ".13em" }}>M8 · PROGRESSIVE DESIGN CHALLENGES</div>
        <h1 style={{ fontSize: "clamp(2.1rem,4.5vw,3.4rem)", letterSpacing: "-.045em", lineHeight: 1.08, margin: "12px 0" }}>Practice the decisions. Build the instincts.</h1>
        <p style={{ color: "#65758b", fontSize: 17, lineHeight: 1.65 }}>Work through realistic design problems in stages. Each challenge moves from requirements to scale, architecture and resilience—with knowledge checks and clear explanations.</p>
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12, marginTop: 25 }}>
        {[{ label: "Challenges completed", value: completedCount, icon: Trophy }, { label: "Questions answered correctly", value: correctTotal, icon: Target }, { label: "Questions in this challenge", value: totalQuestions, icon: CircleHelp }].map((item) => { const Icon = item.icon; return <div key={item.label} style={statCard}><Icon size={18} color="#4b78b8" /><b style={{ display: "block", fontSize: 25, marginTop: 7 }}>{ready ? item.value : "—"}</b><span style={{ color: "#718198", fontSize: 12 }}>{item.label}</span></div>; })}
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(260px,.78fr) minmax(0,1.7fr)", gap: 18, alignItems: "start", marginTop: 20 }} className="challenge-layout">
        <aside style={panel}>
          <div style={eyebrow}>CHALLENGE PATH</div><h2 style={{ fontSize: 19, margin: "7px 0 14px" }}>Choose your next design</h2>
          {designChallenges.map((item, index) => {
            const isUnlocked = index === 0 || Boolean(progress[designChallenges[index - 1].id]?.completed);
            const itemProgress = progress[item.id];
            return <button key={item.id} disabled={!isUnlocked} onClick={() => chooseChallenge(item.id)} style={{ display: "block", width: "100%", textAlign: "left", border: selectedId === item.id ? "1px solid #83a6d7" : "1px solid #e4eaf1", background: selectedId === item.id ? "#f0f5fd" : "#fff", borderRadius: 11, padding: 13, marginTop: 8, color: "#30445f", cursor: isUnlocked ? "pointer" : "not-allowed", opacity: isUnlocked ? 1 : .65 }}>
              <span style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><b style={{ fontSize: 13 }}>{index + 1}. {item.title}</b>{!isUnlocked ? <LockKeyhole size={15} /> : itemProgress?.completed ? <CheckCircle2 size={16} color="#25845c" /> : null}</span>
              <span style={{ display: "block", fontSize: 11, color: "#73839a", marginTop: 5 }}>{item.level} · {item.category}</span>
              {itemProgress && <span style={{ display: "block", fontSize: 11, color: "#4e75ad", marginTop: 7 }}>{itemProgress.completed ? "Completed" : `Stage ${Math.min(itemProgress.stageIndex + 1, item.stages.length)} of ${item.stages.length}`} · best {itemProgress.bestScore}/{item.stages.length * 2}</span>}
            </button>;
          })}
          <p style={{ color: "#8190a3", fontSize: 11, lineHeight: 1.5, marginTop: 14 }}>Complete each challenge to unlock the next. Progress is saved in this browser only.</p>
        </aside>

        <section style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div><div style={eyebrow}>{challenge.level.toUpperCase()} · {challenge.category.toUpperCase()}</div><h2 style={{ fontSize: 24, margin: "7px 0 4px" }}>{challenge.title}</h2><p style={muted}>{challenge.summary}</p></div>
            <button onClick={resetChallenge} style={resetButton}><RotateCcw size={14} /> Reset</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 7, margin: "20px 0" }}>
            {challenge.stages.map((item, index) => <button key={item.id} onClick={() => { if (index <= (saved.stageIndex ?? 0)) { setStageIndex(index); setShowResults(false); } }} style={{ border: index === stageIndex ? "1px solid #83a6d7" : "1px solid #e2e8f0", background: index === stageIndex ? "#eef4fd" : "#fff", color: "#40546f", padding: "10px 7px", borderRadius: 9, cursor: index <= (saved.stageIndex ?? 0) ? "pointer" : "not-allowed", opacity: index <= (saved.stageIndex ?? 0) ? 1 : .5 }}>
              <span style={{ display: "block", fontSize: 10, fontWeight: 800, color: "#7c8da5" }}>STEP {index + 1}</span><b style={{ display: "block", fontSize: 11, marginTop: 4 }}>{item.title}</b>
            </button>)}
          </div>
          <div style={{ background: "#f5f8fc", borderRadius: 12, padding: 16 }}>
            <div style={{ color: "#5277ad", fontSize: 11, fontWeight: 800 }}>DESIGN BRIEF</div><p style={{ lineHeight: 1.65, marginBottom: 7 }}>{stage.brief}</p><b style={{ fontSize: 13 }}>Your deliverable</b><p style={{ ...muted, marginBottom: 0 }}>{stage.deliverable}</p>
          </div>
          <h3 style={{ fontSize: 17, margin: "22px 0 5px" }}>Knowledge check</h3><p style={muted}>Answer each question to unlock the next stage. Review the explanation after selecting an answer.</p>
          {stage.questions.map((question, questionIndex) => {
            const selected = saved.answers[`${stage.id}:${questionIndex}`];
            return <div key={question.prompt} style={{ border: "1px solid #e5eaf1", borderRadius: 12, padding: 15, marginTop: 12 }}>
              <b style={{ fontSize: 14 }}>{questionIndex + 1}. {question.prompt}</b>
              <div style={{ display: "grid", gap: 7, marginTop: 11 }}>
                {question.options.map((option, optionIndex) => <button key={option} onClick={() => chooseAnswer(questionIndex, optionIndex)} style={{ textAlign: "left", padding: "10px 12px", borderRadius: 9, border: selected === optionIndex ? "1px solid #83a6d7" : "1px solid #e2e8f0", background: selected === optionIndex ? "#eef4fd" : "#fff", color: "#40536c", cursor: "pointer", font: "inherit", fontSize: 13 }}><b style={{ marginRight: 8 }}>{String.fromCharCode(65 + optionIndex)}.</b>{option}</button>)}
              </div>
              {selected !== undefined && <div style={{ marginTop: 10, padding: 11, background: selected === question.answer ? "#edf8f1" : "#fff6eb", borderRadius: 9, color: "#4a5e73", fontSize: 12, lineHeight: 1.55 }}><b>{selected === question.answer ? "Correct" : "Not quite"}</b> · {question.explanation}</div>}
            </div>;
          })}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginTop: 18 }}>
            <span style={{ color: "#75869d", fontSize: 12 }}>{answered}/{stage.questions.length} answered · {score}/{stage.questions.length} correct</span>
            {!showResults ? <button disabled={answered !== stage.questions.length} onClick={finishStage} style={{ ...primaryButton, opacity: answered === stage.questions.length ? 1 : .5, cursor: answered === stage.questions.length ? "pointer" : "not-allowed" }}>{stageIndex === challenge.stages.length - 1 ? "Complete challenge" : "Complete stage"} <ArrowRight size={15} /></button> : stageIndex < challenge.stages.length - 1 ? <button onClick={advance} style={primaryButton}>Continue to next stage <ArrowRight size={15} /></button> : <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#25845c", fontWeight: 750 }}><Award size={17} /> Challenge complete</span>}
          </div>
          {showResults && <div role="status" style={{ background: "#edf8f1", border: "1px solid #d6eadf", color: "#315d47", padding: 14, borderRadius: 10, marginTop: 14 }}><b>{stageIndex === challenge.stages.length - 1 ? "You completed this design challenge." : "Stage completed."}</b><p style={{ margin: "5px 0 0", fontSize: 13 }}>You answered {score} of {stage.questions.length} questions correctly. Revisit any stage to strengthen your understanding.</p></div>}
          <div style={{ borderTop: "1px solid #edf0f4", marginTop: 20, paddingTop: 15 }}><b style={{ fontSize: 13 }}>Design objective</b><p style={{ ...muted, marginBottom: 0 }}>{challenge.objective}</p></div>
        </section>
      </div>
    </div>
    <style jsx>{`@media (max-width: 820px) { .challenge-layout { grid-template-columns: 1fr; } }`}</style>
  </main>;
}

const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7ef", borderRadius: 16, padding: "clamp(16px,2.5vw,24px)", minWidth: 0 };
const statCard: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7ef", borderRadius: 13, padding: 15, minWidth: 0 };
const muted: React.CSSProperties = { color: "#718198", fontSize: 13, lineHeight: 1.55 };
const eyebrow: React.CSSProperties = { color: "#577bb3", fontSize: 11, fontWeight: 800, letterSpacing: ".12em" };
const primaryButton: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, border: 0, background: "#3569b4", color: "#fff", borderRadius: 9, padding: "11px 15px", fontWeight: 700, cursor: "pointer" };
const resetButton: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 7, border: "1px solid #dce4ef", background: "#fff", color: "#526a86", borderRadius: 9, padding: "9px 11px", fontWeight: 650, cursor: "pointer" };
