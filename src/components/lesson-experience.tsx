"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {ArrowLeft,BookOpen,CheckCircle2,Lightbulb,ShieldCheck} from "lucide-react";
import ArchitectureLab from "@/components/architecture-lab";
import {lessons} from "@/data/lessons";
import {caseStudies} from "@/data/lesson-case-studies";
import {architectureComparisons} from "@/data/architecture-comparisons";
import ArchitectureComparisonView from "@/components/architecture-comparison-view";
import TopicPrimer from "@/components/topic-primer";
import ConceptExplorer from "@/components/concept-explorer";
export default function LessonExperience({lessonId}:{lessonId:string}){
const lesson=lessons.find(x=>x.id===lessonId)??lessons[0];const caseStudy=caseStudies[lesson.id];const architectureComparison=architectureComparisons[lesson.id];const [answer,setAnswer]=useState<number|null>(null);const [completed,setCompleted]=useState(false);
useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("sda-completed-lessons")??"[]") as string[];setCompleted(saved.includes(lesson.id));}catch{setCompleted(false);}},[lesson.id]);
const chooseAnswer=(index:number)=>{setAnswer(index);if(index===1){setCompleted(true);try{const saved=JSON.parse(localStorage.getItem("sda-completed-lessons")??"[]") as string[];localStorage.setItem("sda-completed-lessons",JSON.stringify([...new Set([...saved,lesson.id])]));}catch{/* Local progress is best-effort only. */}}};
return <main className="lesson-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">⌘</span><span>system design <b>academy</b></span></Link></header>
<div className="shell lesson-content"><Link href="/" className="back-link"><ArrowLeft size={14}/> All learning modules</Link>
<div className="lesson-title-row"><div><div className="eyebrow">{lesson.category.toUpperCase()} · {lesson.level.toUpperCase()}</div><h1>{lesson.title}</h1><p>{lesson.description}</p></div><span className="lesson-pill">Interactive lesson · {lesson.duration}</span></div>
<TopicPrimer lessonId={lesson.id}/>
<ConceptExplorer lessonId={lesson.id}/>
<ArchitectureLab lessonId={lesson.id}/>
{caseStudy&&<section className="lesson-notes case-study-section" aria-labelledby="case-study-title">
<div className="eyebrow">PUBLICLY DOCUMENTED EXAMPLE</div>
<h2 id="case-study-title">Real-world case study: {caseStudy.organization}</h2>
<h3>{caseStudy.headline}</h3>
{architectureComparison&&<ArchitectureComparisonView comparison={architectureComparison}/> }
<div className="lesson-notes">
<article className="lesson-note-card"><div className="note-heading">Before · The challenge</div><p>{caseStudy.before}</p></article>
<article className="lesson-note-card"><div className="note-heading">The architectural change</div><p>{caseStudy.change}</p></article>
<article className="lesson-note-card"><div className="note-heading">After · What changed</div><p>{caseStudy.after}</p></article>
</div>
<article className="lesson-note-card"><div className="note-heading"><Lightbulb size={17}/> The architectural lesson</div><p>{caseStudy.lesson}</p></article>
<article className="lesson-note-card"><div className="note-heading">Team, delivery & implementation takeaways</div><p>{caseStudy.tpmTakeaway} {caseStudy.developerTakeaway}</p></article>
<article className="lesson-note-card"><div className="note-heading">Public sources</div><ul>{caseStudy.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul><p className="muted-note">Educational summary written in original language from public sources. This is not a verbatim reproduction. Outcomes and architecture details are limited to what the cited sources document.</p></article>
</section>}
<section className="lesson-notes"><article className="lesson-note-card"><div className="note-heading"><Lightbulb size={17}/> The core idea</div><p>{lesson.description} A good design makes the flow of work, ownership of state, and behavior under failure explicit.</p></article>
<article className="lesson-note-card"><div className="note-heading"><ShieldCheck size={17}/> Trade-offs to evaluate</div><ul><li>Latency and throughput under expected and peak load</li><li>Availability, recovery behavior, and blast radius</li><li>Operational cost, complexity, and team ownership</li><li>Consistency and correctness requirements</li></ul></article>
<article className="lesson-note-card"><div className="note-heading"><BookOpen size={17}/> Real-world design review</div><p><b>Scenario:</b> A growing product has unpredictable traffic and a new reliability target. Explain the bottleneck, proposed change, failure modes, and success measures.</p><p><b>End-to-end design lens:</b> dependencies, ownership, API contracts, state transitions, rollout sequencing, launch criteria, observability, failure handling, and rollback triggers.</p></article></section>
<section className="quiz-card"><div className="note-heading"><CheckCircle2 size={17}/> Knowledge check {completed&&<span className="completion-tag">Completed</span>}</div><h2>Which is the strongest way to choose between architecture alternatives?</h2><div className="quiz-options">{["Choose the option with the most components and flexibility","Choose the option aligned to workload, SLOs, failure tolerance, and team operations","Choose the most popular architecture used by large companies"].map((label,i)=><button key={i} className={answer===i?(i===1?"correct":"incorrect"):""} onClick={()=>chooseAnswer(i)}>{label}</button>)}</div>{answer!==null&&<p className={answer===1?"quiz-feedback":"quiz-feedback incorrect-text"}>{answer===1?"Correct. Use workload evidence, explicit requirements, failure analysis, and operational capability to justify the trade-off.":"Not quite. Prefer evidence-based decisions grounded in workload, SLOs, failure tolerance, and the team's ability to operate the system."}</p>}</section>
</div></main>;
}
