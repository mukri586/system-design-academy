"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Clock3,Pause,Play,RotateCcw,Save,ShieldCheck,Trophy} from "lucide-react";
import {interviewScenarios} from "@/data/interview-scenarios";

type Scores=Record<string,number>;
type Notes=Record<string,string>;
type SavedSession={id:string;scenarioId:string;title:string;date:string;elapsed:number;score:number;notes:Notes;scores:Scores};
const STORAGE="sda-interview-sessions-v1";
const formatTime=(seconds:number)=>{const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return [h,m,s].map(value=>String(value).padStart(2,"0")).join(":");};
export default function InterviewPage(){
 const [scenarioId,setScenarioId]=useState(interviewScenarios[0].id);
 const [phaseIndex,setPhaseIndex]=useState(0);
 const [notes,setNotes]=useState<Notes>({});
 const [scores,setScores]=useState<Scores>({});
 const [elapsed,setElapsed]=useState(0);
 const [running,setRunning]=useState(false);
 const [history,setHistory]=useState<SavedSession[]>([]);
 const [showReport,setShowReport]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const scenario=interviewScenarios.find(item=>item.id===scenarioId)??interviewScenarios[0];
 const phase=scenario.phases[phaseIndex];
 useEffect(()=>{try{const raw=localStorage.getItem(STORAGE);if(raw)setHistory(JSON.parse(raw) as SavedSession[]);}catch{/* local history is optional */}setLoaded(true);},[]);
 useEffect(()=>{if(!running)return;const timer=window.setInterval(()=>setElapsed(value=>value+1),1000);return()=>window.clearInterval(timer);},[running]);
 useEffect(()=>{if(phaseIndex>=scenario.phases.length)setPhaseIndex(0);},[scenarioId,phaseIndex,scenario.phases.length]);
 const weightedScore=useMemo(()=>{const total=scenario.criteria.reduce((sum,item)=>sum+item.weight,0);return Math.round(scenario.criteria.reduce((sum,item)=>sum+(scores[item.id]??0)*item.weight,0)/Math.max(1,total)*20);},[scenario,scores]);
 const ratedCount=scenario.criteria.filter(item=>scores[item.id]!==undefined).length;
 function chooseScenario(id:string){setRunning(false);setScenarioId(id);setPhaseIndex(0);setElapsed(0);setNotes({});setScores({});setShowReport(false);}
 function saveSession(){const entry:SavedSession={id:`${Date.now()}-${scenario.id}`,scenarioId:scenario.id,title:scenario.title,date:new Date().toISOString(),elapsed,score:weightedScore,notes,scores};const next=[entry,...history].slice(0,20);setHistory(next);try{localStorage.setItem(STORAGE,JSON.stringify(next));}catch{/* browser storage may be unavailable */}setRunning(false);setShowReport(true);}
 function reset(){setRunning(false);setPhaseIndex(0);setElapsed(0);setNotes({});setScores({});setShowReport(false);}
 return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#19283c"}}>
  <header style={{minHeight:66,background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px clamp(18px,4vw,64px)"}}><Link href="/" style={{color:"#263b56",textDecoration:"none",fontWeight:750}}>⌘ system design <b>academy</b></Link><Link href="/progress" style={{color:"#426db6",textDecoration:"none",fontWeight:650}}>My progress</Link></header>
  <div style={{maxWidth:1240,margin:"0 auto",padding:"36px 20px 76px"}}>
   <Link href="/" style={{display:"inline-flex",alignItems:"center",gap:7,color:"#61748e",textDecoration:"none",fontSize:13,fontWeight:650}}><ArrowLeft size={15}/> Academy home</Link>
   <div style={{maxWidth:850,marginTop:22}}><div style={eyebrow}>M13 · INTERVIEW SIMULATION</div><h1 style={{fontSize:"clamp(2.1rem,4.5vw,3.25rem)",letterSpacing:"-.045em",lineHeight:1.1,margin:"12px 0"}}>Practice the interview, not just the answer.</h1><p style={muted}>Run a timed system design interview, work through realistic interviewer follow-ups, capture your reasoning and assess the evidence against a weighted rubric.</p></div>
   <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.55fr) minmax(270px,.7fr)",gap:16,alignItems:"start",marginTop:22}} className="interview-layout">
    <section style={panel}>
     <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><div><div style={eyebrow}>CHOOSE A SCENARIO</div><h2 style={heading}>Interview brief</h2></div><span style={pill}>{scenario.level} · {scenario.duration} min</span></div>
     <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:8,marginTop:13}} className="scenario-grid">{interviewScenarios.map(item=><button key={item.id} onClick={()=>chooseScenario(item.id)} style={{...scenarioButton,borderColor:item.id===scenario.id?"#83a4d3":"#e2e8f0",background:item.id===scenario.id?"#f0f5fd":"#fff"}}><b>{item.title}</b><span>{item.duration} min · {item.level}</span></button>)}</div>
     <div style={callout}><b style={{fontSize:13}}>Candidate brief</b><p style={{...muted,marginBottom:6}}>{scenario.brief}</p><p style={{...muted,marginBottom:0}}>{scenario.candidateContext}</p></div>
     {showReport?<div style={{marginTop:20}}><div style={{display:"flex",alignItems:"center",gap:9}}><Trophy color="#4b78b8"/><h2 style={heading}>Session review</h2></div><div style={{display:"flex",alignItems:"center",gap:16,marginTop:14,flexWrap:"wrap"}}><div style={{fontSize:42,fontWeight:800,letterSpacing:"-.04em"}}>{weightedScore}<span style={{fontSize:15,color:"#8190a3"}}>/100</span></div><div><b>{weightedScore>=85?"Strong evidence":weightedScore>=70?"Promising foundation":weightedScore>=50?"Development areas identified":"More practice recommended"}</b><p style={muted}>Self-assessment · {formatTime(elapsed)} elapsed · {ratedCount}/5 criteria rated</p></div></div>{scenario.criteria.map(item=><div key={item.id} style={{borderTop:"1px solid #edf0f4",padding:"12px 0"}}><div style={{display:"flex",justifyContent:"space-between",gap:10}}><b style={{fontSize:13}}>{item.name}</b><span style={{fontSize:12,color:"#60748f"}}>{scores[item.id]??"—"}/5 · {item.weight}%</span></div><p style={{...muted,margin:"5px 0"}}>{item.description}</p></div>)}<div style={callout}><b style={{fontSize:13}}>Calibration guidance</b>{scenario.calibration.map(item=><p key={item} style={{...muted,margin:"8px 0 0"}}>{item}</p>)}</div><button onClick={reset} style={{...primary,marginTop:15}}><RotateCcw size={15}/> Start another practice</button></div>:
     <>
      <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",marginTop:21,flexWrap:"wrap"}}><div><div style={eyebrow}>PHASE {phaseIndex+1} OF {scenario.phases.length}</div><h2 style={{fontSize:21,margin:"6px 0"}}>{phase.title}</h2></div><div style={{display:"flex",alignItems:"center",gap:8,fontVariantNumeric:"tabular-nums",fontWeight:750,fontSize:18}}><Clock3 size={17} color="#6383b2"/>{formatTime(elapsed)}</div></div>
      <div style={{display:"flex",gap:5,marginTop:12}}>{scenario.phases.map((item,index)=><button aria-label={`Go to phase ${index+1}: ${item.title}`} key={item.id} onClick={()=>setPhaseIndex(index)} style={{height:6,flex:1,border:0,borderRadius:9,background:index<=phaseIndex?"#4d7fc1":"#e7ecf3",cursor:"pointer"}}/>)}</div>
      <p style={{...muted,marginTop:14}}>{phase.objective}</p>
      <div style={{display:"flex",gap:9,flexWrap:"wrap",alignItems:"center",marginTop:13}}><button onClick={()=>setRunning(value=>!value)} style={primary}>{running?<Pause size={15}/>:<Play size={15}/>} {running?"Pause timer":"Start timer"}</button><span style={{fontSize:12,color:"#7a899d"}}>Suggested time: {phase.minutes} minutes · elapsed timer continues across phases</span></div>
      <div style={section}><h3 style={subheading}><BookOpen size={17}/> Interviewer prompts</h3>{phase.prompts.map((prompt,index)=><div key={prompt} style={promptCard}><span style={number}>{index+1}</span><span style={{fontSize:13,lineHeight:1.55}}>{prompt}</span></div>)}</div>
      <div style={section}><h3 style={subheading}>Possible interviewer follow-ups</h3>{phase.followUps.map(prompt=><div key={prompt} style={{...promptCard,background:"#fbfcfe"}}><ArrowRight size={15} color="#6686b6"/><span style={{fontSize:13,lineHeight:1.55}}>{prompt}</span></div>)}</div>
      <div style={section}><h3 style={subheading}>Expected deliverable</h3><div style={callout}><p style={{...muted,margin:0}}>{phase.deliverable}</p></div></div>
      <div style={section}><label htmlFor="phase-notes" style={{fontSize:14,fontWeight:750}}>Your design notes</label><p style={{...muted,margin:"4px 0 8px"}}>Capture assumptions, APIs, components, estimates, decisions and questions you would ask the interviewer.</p><textarea id="phase-notes" value={notes[phase.id]??""} onChange={event=>setNotes(current=>({...current,[phase.id]:event.target.value}))} placeholder="Write your reasoning and design here…" rows={7} style={textarea}/></div>
      <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginTop:17}}><button disabled={phaseIndex===0} onClick={()=>setPhaseIndex(index=>Math.max(0,index-1))} style={secondary}>Previous phase</button>{phaseIndex<scenario.phases.length-1?<button onClick={()=>setPhaseIndex(index=>Math.min(scenario.phases.length-1,index+1))} style={primary}>Next phase <ArrowRight size={15}/></button>:<button onClick={()=>setShowReport(true)} style={primary}>Go to self-assessment <ArrowRight size={15}/></button>}</div>
      {showReport===false&&phaseIndex===scenario.phases.length-1?<div style={{...callout,marginTop:14}}><b style={{fontSize:13}}>Before you finish</b><p style={{...muted,marginBottom:0}}>Review your notes, then rate the evidence you demonstrated in the rubric. You can save the session report at the end.</p></div>:null}
      {showReport===true?null:null}
     </>
    }
    </section>
    <aside style={{display:"grid",gap:14}}>
     <section style={panel}><div style={eyebrow}>SESSION CHECKLIST</div><h2 style={heading}>Interview flow</h2>{scenario.phases.map((item,index)=><button key={item.id} onClick={()=>{setPhaseIndex(index);setShowReport(false);}} style={{width:"100%",display:"flex",alignItems:"center",gap:10,textAlign:"left",padding:"11px 0",border:0,borderBottom:"1px solid #edf0f4",background:"transparent",cursor:"pointer",color:"#30445f"}}><span style={{width:25,height:25,display:"grid",placeItems:"center",borderRadius:20,background:index===phaseIndex?"#e8f0fc":"#f0f3f7",color:index===phaseIndex?"#3569b4":"#718198",fontSize:11,fontWeight:800}}>{index+1}</span><span style={{flex:1,fontSize:12,fontWeight:700}}>{item.title}<small style={{display:"block",fontWeight:500,color:"#8794a5",marginTop:3}}>{item.minutes} min suggested</small></span>{index===phaseIndex?<CheckCircle2 size={16} color="#4d7fc1"/>:null}</button>)}</section>
     <section style={panel}><div style={eyebrow}>EVALUATION RUBRIC</div><h2 style={heading}>Rate your evidence</h2><p style={muted}>Use 1 (not demonstrated) to 5 (strong, specific evidence). Unrated criteria count as zero in the current estimate.</p>{scenario.criteria.map(item=><div key={item.id} style={{borderTop:"1px solid #edf0f4",paddingTop:12,marginTop:12}}><div style={{display:"flex",justifyContent:"space-between",gap:8}}><b style={{fontSize:12}}>{item.name}</b><span style={{fontSize:11,color:"#7b8ba1"}}>{item.weight}%</span></div><p style={{...muted,fontSize:11,margin:"4px 0 8px"}}>{item.description}</p><div style={{display:"flex",gap:6}}>{[1,2,3,4,5].map(value=><button key={value} aria-label={`${item.name}: rate ${value} out of 5`} onClick={()=>setScores(current=>({...current,[item.id]:value}))} style={{height:32,flex:1,borderRadius:7,border:"1px solid "+(scores[item.id]===value?"#6e93c6":"#e0e6ee"),background:scores[item.id]===value?"#eaf1fc":"#fff",color:scores[item.id]===value?"#315f9d":"#687a91",fontWeight:750,cursor:"pointer"}}>{value}</button>)}</div></div>)}<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid #edf0f4",paddingTop:14,marginTop:16}}><span style={{fontSize:12,color:"#718198"}}>Weighted self-score</span><b style={{fontSize:22}}>{weightedScore}/100</b></div><button onClick={saveSession} style={{...primary,width:"100%",justifyContent:"center",marginTop:13}}><Save size={15}/> Save session report</button><p style={{fontSize:10,color:"#8794a5",lineHeight:1.5,marginBottom:0}}>Self-assessment only; this is not an automated interviewer grade.</p></section>
     <section style={panel}><div style={eyebrow}>RECENT PRACTICE</div><h2 style={heading}>Saved sessions</h2>{!loaded?<p style={muted}>Loading local history…</p>:history.length===0?<p style={muted}>Your saved interview reviews will appear here.</p>:history.slice(0,5).map(item=><div key={item.id} style={{borderTop:"1px solid #edf0f4",padding:"10px 0"}}><b style={{fontSize:12}}>{item.title}</b><div style={{fontSize:11,color:"#718198",marginTop:4}}>{new Date(item.date).toLocaleDateString()} · {formatTime(item.elapsed)} · {item.score}/100</div></div>)}</section>
    </aside>
   </div>
   <div style={{display:"flex",gap:8,alignItems:"center",color:"#8491a2",fontSize:11,marginTop:16}}><ShieldCheck size={15}/> Notes and saved session reports remain in this browser. No recording, transcript upload or behavioral tracking.</div>
  </div>
  <style jsx>{`@media(max-width:900px){.interview-layout{grid-template-columns:1fr}.scenario-grid{grid-template-columns:1fr}}`}</style>
 </main>;
}
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e1e7ef",borderRadius:16,padding:"clamp(16px,2.5vw,24px)",minWidth:0};
const eyebrow:React.CSSProperties={color:"#577bb3",fontSize:11,fontWeight:800,letterSpacing:".12em"};
const heading:React.CSSProperties={fontSize:19,margin:"8px 0"};
const muted:React.CSSProperties={color:"#718198",fontSize:13,lineHeight:1.65};
const pill:React.CSSProperties={background:"#edf3fc",color:"#4d6f9e",padding:"7px 10px",borderRadius:30,fontSize:11,fontWeight:750};
const scenarioButton:React.CSSProperties={display:"flex",flexDirection:"column",gap:7,textAlign:"left",border:"1px solid",borderRadius:10,padding:11,cursor:"pointer",color:"#30445f",fontSize:12,minWidth:0};
const callout:React.CSSProperties={background:"#f3f7fd",borderRadius:12,padding:15,marginTop:16};
const section:React.CSSProperties={marginTop:21};
const subheading:React.CSSProperties={display:"flex",alignItems:"center",gap:8,fontSize:14,margin:"0 0 10px"};
const promptCard:React.CSSProperties={display:"flex",alignItems:"flex-start",gap:10,border:"1px solid #e5eaf1",borderRadius:10,padding:11,marginTop:8,color:"#43566f"};
const number:React.CSSProperties={display:"grid",placeItems:"center",width:21,height:21,flex:"0 0 21px",borderRadius:20,background:"#edf3fc",color:"#4774b2",fontSize:10,fontWeight:800};
const textarea:React.CSSProperties={display:"block",width:"100%",boxSizing:"border-box",border:"1px solid #dce4ef",borderRadius:10,padding:13,color:"#263b56",background:"#fff",fontSize:13,lineHeight:1.6,resize:"vertical"};
const primary:React.CSSProperties={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,border:0,background:"#3569b4",color:"#fff",borderRadius:9,padding:"10px 13px",fontWeight:700,fontSize:12,cursor:"pointer"};
const secondary:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:8,border:"1px solid #dce4ef",background:"#fff",color:"#526a86",borderRadius:9,padding:"10px 13px",fontWeight:700,fontSize:12,cursor:"pointer"};
