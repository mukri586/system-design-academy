"use client";
import dynamic from "next/dynamic";
import {useState} from "react";
import {BookOpen,CheckCircle2,ChevronRight,Compass,Lightbulb,RotateCcw} from "lucide-react";
import {conceptModules} from "@/data/concept-modules";
import {architectures} from "@/data/architectures";
const ArchitectureScene=dynamic(()=>import("@/components/architecture-scene"),{ssr:false,loading:()=> <div className="concept-model-loading">Loading interactive 3D concept model…</div>});\nconst LoadBalancingSimulator=dynamic(()=>import("@/components/load-balancing-simulator"),{ssr:false,loading:()=> <div className="concept-model-loading">Loading interactive routing simulator…</div>});
export default function ConceptExplorer({lessonId}:{lessonId:string}){
 const conceptModule=conceptModules[lessonId];const architecture=architectures[lessonId]??architectures["load-balancing"];
 const [active,setActive]=useState(0);const [selectedNode,setSelectedNode]=useState(architecture.nodes[0]?.id??"");
 if(!conceptModule)return null;
 const concept=conceptModule.concepts[active];
 return <section className="concept-explorer" aria-labelledby="concept-explorer-title">
  <div className="concept-explorer-heading"><div><span className="eyebrow"><BookOpen size={13}/> CONCEPT-FIRST LEARNING</span><h2 id="concept-explorer-title">Understand the building blocks</h2><p>{conceptModule.intro}</p></div><span className="concept-count">{conceptModule.concepts.length} concepts · interactive 3D</span></div>
  <div className="concept-explorer-grid">
   <div className="concept-model-column">{lessonId==="load-balancing" ? <LoadBalancingSimulator/> : <><div className="concept-model-caption"><span>INTERACTIVE SYSTEM MODEL</span><small>Drag to rotate · Scroll to zoom · Select a component</small></div><div className="concept-model-scene"><ArchitectureScene definition={architecture} failedNodes={[]} selectedNode={selectedNode} onSelect={setSelectedNode}/></div><div className="concept-model-selection"><b>{architecture.nodes.find(n=>n.id===selectedNode)?.label??"Select a component"}</b><span>{architecture.nodes.find(n=>n.id===selectedNode)?.description??"Explore the system components."}</span></div><div className="concept-learning-goal"><Lightbulb size={15}/><span>{conceptModule.outcome}</span></div></>}</div>
   <div className="concept-detail-column"><div className="concept-topic-list" role="tablist" aria-label="Concept topics">{conceptModule.concepts.map((item,index)=><button key={item.title} role="tab" aria-selected={active===index} className={active===index?"selected":""} onClick={()=>setActive(index)}><span>{String(index+1).padStart(2,"0")}</span>{item.title}<ChevronRight size={14}/></button>)}</div>
    <article className="concept-detail" role="tabpanel"><div className="concept-detail-kicker">CONCEPT {active+1} OF {conceptModule.concepts.length}</div><h3>{concept.title}</h3><p className="concept-definition">{concept.definition}</p><div className="concept-explain-block"><b><Compass size={14}/> HOW IT WORKS</b><p>{concept.howItWorks}</p></div><div className="concept-pros-cons"><div className="concept-pros"><b><CheckCircle2 size={14}/> ADVANTAGES</b><ul>{concept.advantages.map(x=><li key={x}>{x}</li>)}</ul></div><div className="concept-cons"><b><AlertIcon/> CONSTRAINTS & RISKS</b><ul>{concept.constraints.map(x=><li key={x}>{x}</li>)}</ul></div></div><div className="concept-example"><b>REAL-WORLD EXAMPLE</b><p>{concept.example}</p></div><div className="concept-model-focus"><b>LOOK FOR THIS IN THE MODEL</b><p>{concept.modelFocus}</p></div><div className="concept-navigation"><button disabled={active===0} onClick={()=>setActive(v=>Math.max(0,v-1))}><RotateCcw size={13}/> Previous</button><span>{active+1} / {conceptModule.concepts.length}</span><button disabled={active===conceptModule.concepts.length-1} onClick={()=>setActive(v=>Math.min(conceptModule.concepts.length-1,v+1))}>Next concept <ChevronRight size={13}/></button></div></article>
   </div>
  </div>
 </section>;
}
function AlertIcon(){return <span aria-hidden="true">⚠</span>}
