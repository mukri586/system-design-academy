"use client";
import {useState} from "react";
import {ArrowRight,GitCompareArrows,Info} from "lucide-react";
import type {ArchitectureComparison} from "@/data/architecture-comparisons";

export default function ArchitectureComparisonView({comparison}:{comparison:ArchitectureComparison}){
  const [view,setView]=useState<"before"|"after">("before");
  const current=comparison[view];
  return <section className="architecture-comparison" aria-label="Interactive before and after architecture comparison">
    <div className="comparison-heading">
      <div><div className="note-heading"><GitCompareArrows size={17}/> Interactive architecture comparison</div><p>Switch between the conceptual design before and after the architectural change.</p></div>
      <div className="comparison-switch" role="group" aria-label="Choose architecture version">
        <button type="button" aria-pressed={view==="before"} className={view==="before"?"selected":""} onClick={()=>setView("before")}>Before</button>
        <button type="button" aria-pressed={view==="after"} className={view==="after"?"selected":""} onClick={()=>setView("after")}>After</button>
      </div>
    </div>
    <div className="comparison-stage" aria-live="polite">
      <div className="comparison-stage-title"><span className={view==="before"?"comparison-dot before":"comparison-dot after"}/><h4>{current.title}</h4><span className="comparison-state">{view==="before"?"Original pattern":"Evolved pattern"}</span></div>
      <div className="comparison-flow" role="list" aria-label={`${current.title} components`}>
        {current.flow.map((node,index)=><div className="comparison-flow-part" role="listitem" key={node}>
          <div className={`comparison-node ${view}`}><span className="comparison-node-index">{String(index+1).padStart(2,"0")}</span><span>{node}</span></div>
          {index<current.flow.length-1&&<ArrowRight className="comparison-arrow" size={17} aria-hidden="true"/>}
        </div>)}
      </div>
      <p className="comparison-summary">{current.summary}</p>
      <div className="comparison-implication"><Info size={16}/><p><b>{view==="before"?"Constraint to notice":"New trade-off to manage"}:</b> {view==="before"?comparison.before.constraint:comparison.after.tradeoff}</p></div>
    </div>
    <p className="comparison-decision"><b>Design insight:</b> {comparison.decision}</p>
    <p className="muted-note">Teaching abstraction based on the cited public case study, not a reproduction of the organization&apos;s internal architecture diagram.</p>
  </section>;
}
