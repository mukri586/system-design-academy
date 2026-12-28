"use client";
import Link from "next/link";
import {useMemo,useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen,Network,ShieldAlert,Sparkles} from "lucide-react";
import {advancedModules} from "@/data/advanced-modules";
export default function AdvancedPage(){
 const [selected,setSelected]=useState(advancedModules[0].id);
 const [filter,setFilter]=useState("All");
 const selectedModule=advancedModules.find(item=>item.id===selected)??advancedModules[0];
 const areas=useMemo(()=>["All",...Array.from(new Set(advancedModules.map(item=>item.area)))],[]);
 const visible=advancedModules.filter(item=>filter==="All"||item.area===filter);
 return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#19283c"}}>
  <header style={{minHeight:66,background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px clamp(18px,4vw,64px)"}}><Link href="/" style={{color:"#263b56",textDecoration:"none",fontWeight:750}}>⌘ system design <b>academy</b></Link><Link href="/progress" style={{color:"#426db6",textDecoration:"none",fontWeight:650}}>My progress</Link></header>
  <div style={{maxWidth:1220,margin:"0 auto",padding:"38px 20px 76px"}}>
   <Link href="/" style={{display:"inline-flex",alignItems:"center",gap:7,color:"#61748e",textDecoration:"none",fontSize:13,fontWeight:650}}><ArrowLeft size={15}/> Academy home</Link>
   <div style={{maxWidth:860,marginTop:22}}><div style={{color:"#4775b9",fontSize:12,fontWeight:800,letterSpacing:".13em"}}>M12 · ADVANCED SYSTEMS & AI INFRASTRUCTURE</div><h1 style={{fontSize:"clamp(2.1rem,4.5vw,3.3rem)",letterSpacing:"-.045em",lineHeight:1.1,margin:"12px 0"}}>Design beyond the happy path.</h1><p style={{color:"#65758b",fontSize:16,lineHeight:1.65}}>Explore the architecture decisions behind consensus, event streaming, global systems, retrieval-augmented generation and agentic workflows. Each module includes a scenario, deep dives, failure modes, trade-offs and an interview-style exercise.</p></div>
   <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:22}}>{areas.map(area=><button key={area} onClick={()=>setFilter(area)} style={{border:filter===area?"1px solid #7fa1d1":"1px solid #dfe6ef",background:filter===area?"#eaf1fc":"#fff",color:"#47617f",padding:"8px 12px",borderRadius:30,fontSize:12,fontWeight:700,cursor:"pointer"}}>{area}</button>)}</div>
   <div style={{display:"grid",gridTemplateColumns:"minmax(260px,.75fr) minmax(0,1.7fr)",gap:16,alignItems:"start",marginTop:18}} className="advanced-layout">
    <aside style={panel}><div style={eyebrow}>ADVANCED CURRICULUM</div><h2 style={heading}>Choose a deep dive</h2>{visible.map(item=><button key={item.id} onClick={()=>setSelected(item.id)} style={{width:"100%",textAlign:"left",border:selected===item.id?"1px solid #82a3d2":"1px solid #e3e9f1",background:selected===item.id?"#f0f5fd":"#fff",borderRadius:11,padding:13,marginTop:9,cursor:"pointer",color:"#30445f"}}><b style={{fontSize:13,display:"block"}}>{item.title}</b><span style={{fontSize:11,color:"#718198",display:"block",marginTop:5}}>{item.area} · {item.level}</span></button>)}</aside>
    <article style={panel}><div style={eyebrow}>{selectedModule.area.toUpperCase()} · {selectedModule.level.toUpperCase()}</div><h2 style={{fontSize:25,margin:"8px 0"}}>{selectedModule.title}</h2><p style={muted}>{selectedModule.summary}</p>
     <div style={callout}><b style={{fontSize:13}}>Design scenario</b><p style={{...muted,marginBottom:0}}>{selectedModule.scenario}</p></div>
     <div style={section}><h3 style={subheading}><Network size={17}/> Core building blocks</h3><ul style={list}>{selectedModule.components.map(item=><li key={item}>{item}</li>)}</ul></div>
     <div style={section}><h3 style={subheading}><BookOpen size={17}/> Deep-dive concepts</h3><ul style={list}>{selectedModule.deepDives.map(item=><li key={item}>{item}</li>)}</ul></div>
     <div style={section}><h3 style={subheading}><ShieldAlert size={17}/> Failure modes to reason about</h3><ul style={list}>{selectedModule.failureModes.map(item=><li key={item}>{item}</li>)}</ul></div>
     <div style={section}><h3 style={subheading}><Sparkles size={17}/> Key trade-offs</h3><ul style={list}>{selectedModule.tradeoffs.map(item=><li key={item}>{item}</li>)}</ul></div>
     <div style={callout}><b style={{fontSize:13}}>Interview design exercise</b><p style={{...muted,marginBottom:0}}>{selectedModule.exercise}</p></div>
     <div style={section}><h3 style={subheading}>Knowledge checkpoints</h3>{selectedModule.questions.map((item,index)=><details key={item.prompt} style={question}><summary style={{fontWeight:700,fontSize:13,cursor:"pointer"}}>{index+1}. {item.prompt}</summary><p style={{...muted,marginBottom:0,marginTop:10}}>{item.answer}</p></details>)}</div>
     <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:20}}><Link href="/mentor" style={button}>Discuss with AI Mentor <ArrowRight size={15}/></Link><Link href="/studio" style={outline}>Open Design Studio <ArrowRight size={15}/></Link></div>
    </article>
   </div>
  </div>
  <style jsx>{`@media(max-width:820px){.advanced-layout{grid-template-columns:1fr}}`}</style>
 </main>;
}
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e1e7ef",borderRadius:16,padding:"clamp(16px,2.5vw,24px)",minWidth:0};
const eyebrow:React.CSSProperties={color:"#577bb3",fontSize:11,fontWeight:800,letterSpacing:".12em"};
const heading:React.CSSProperties={fontSize:19,margin:"8px 0"};
const subheading:React.CSSProperties={display:"flex",alignItems:"center",gap:8,fontSize:15,margin:"0 0 10px"};
const muted:React.CSSProperties={color:"#718198",fontSize:13,lineHeight:1.65};
const section:React.CSSProperties={marginTop:22};
const list:React.CSSProperties={paddingLeft:20,color:"#52657d",fontSize:13,lineHeight:1.75,margin:"8px 0"};
const callout:React.CSSProperties={background:"#f3f7fd",borderRadius:12,padding:15,marginTop:16};
const question:React.CSSProperties={border:"1px solid #e5eaf1",borderRadius:10,padding:13,marginTop:9};
const button:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:8,background:"#3569b4",color:"#fff",textDecoration:"none",borderRadius:9,padding:"10px 13px",fontWeight:700,fontSize:12};
const outline:React.CSSProperties={...button,background:"#fff",color:"#426db6",border:"1px solid #dce4ef"};
