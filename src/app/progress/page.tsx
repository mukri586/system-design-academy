"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Cloud,Compass,LockKeyhole,Target,Trophy} from "lucide-react";
import {lessons} from "@/data/lessons";
import {designChallenges} from "@/data/design-challenges";
import {getSupabaseBrowserClient} from "@/lib/supabase";

type ChallengeProgress=Record<string,{stageIndex:number;answers:Record<string,number>;completed:boolean;bestScore:number}>;
const LOCAL_CHALLENGES="sda-challenge-progress-v1";
const CLOUD_KEY="m8-challenges";
export default function ProgressPage(){
 const [completed,setCompleted]=useState<string[]>([]);
 const [challengeProgress,setChallengeProgress]=useState<ChallengeProgress>({});
 const [signedIn,setSignedIn]=useState(false);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  async function load(){
   try{const raw=localStorage.getItem("sda-completed-lessons");if(raw&&active)setCompleted(JSON.parse(raw) as string[]);}catch{/* local progress may be unavailable */}
   try{const raw=localStorage.getItem(LOCAL_CHALLENGES);if(raw&&active)setChallengeProgress(JSON.parse(raw) as ChallengeProgress);}catch{/* guest progress is optional */}
   const supabase=getSupabaseBrowserClient();
   if(supabase){
    const {data:auth}=await supabase.auth.getUser();
    if(auth.user){
     if(active)setSignedIn(true);
     const {data}=await supabase.from("learner_progress").select("payload").eq("user_id",auth.user.id).eq("progress_key",CLOUD_KEY).maybeSingle();
     if(data?.payload&&active){const remote=data.payload as ChallengeProgress;setChallengeProgress(current=>{const merged={...remote};for(const [id,item] of Object.entries(current)){const cloud=merged[id];if(!cloud){merged[id]=item;continue;}merged[id]={stageIndex:Math.max(item.stageIndex,cloud.stageIndex),completed:item.completed||cloud.completed,bestScore:Math.max(item.bestScore,cloud.bestScore),answers:{...cloud.answers,...item.answers}};}try{localStorage.setItem(LOCAL_CHALLENGES,JSON.stringify(merged));}catch{/* best effort */}return merged;});}
    }
   }
   if(active)setLoading(false);
  }
  void load();return()=>{active=false;};
 },[]);
 const completedSet=useMemo(()=>new Set(completed),[completed]);
 const completionPercent=Math.round(completedSet.size/Math.max(1,lessons.length)*100);
 const nextLesson=lessons.find(lesson=>!completedSet.has(lesson.id));
 const categories=useMemo(()=>Array.from(new Set(lessons.map(lesson=>lesson.category))).map(category=>{const items=lessons.filter(lesson=>lesson.category===category);const done=items.filter(lesson=>completedSet.has(lesson.id)).length;return{category,done,total:items.length,percent:Math.round(done/items.length*100)};}).sort((a,b)=>b.percent-a.percent),[completedSet]);
 const challengeDone=designChallenges.filter(challenge=>challengeProgress[challenge.id]?.completed).length;
 const correct=designChallenges.reduce((total,challenge)=>{const progress=challengeProgress[challenge.id];return total+challenge.stages.reduce((sum,stage,index)=>sum+stage.questions.filter((q,qIndex)=>progress?.answers[`${stage.id}:${qIndex}`]===q.answer).length,0);},0);
 const questionsAnswered=designChallenges.reduce((total,challenge)=>total+challenge.stages.reduce((sum,stage)=>sum+stage.questions.filter((_,index)=>challengeProgress[challenge.id]?.answers[`${stage.id}:${index}`]!==undefined).length,0),0);
 return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#19283c"}}>
  <header style={{minHeight:66,background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px clamp(18px,4vw,64px)"}}><Link href="/" style={{color:"#263b56",textDecoration:"none",fontWeight:750}}>⌘ system design <b>academy</b></Link><Link href="/account" style={{color:"#426db6",textDecoration:"none",fontWeight:650}}>Learner account</Link></header>
  <div style={{maxWidth:1160,margin:"0 auto",padding:"38px 20px 76px"}}>
   <Link href="/" style={{display:"inline-flex",alignItems:"center",gap:7,color:"#61748e",textDecoration:"none",fontSize:13,fontWeight:650}}><ArrowLeft size={15}/> Academy home</Link>
   <div style={{marginTop:22,maxWidth:820}}><div style={eyebrow}>M11 · LEARNING ANALYTICS</div><h1 style={{fontSize:"clamp(2.1rem,4.5vw,3.3rem)",letterSpacing:"-.045em",lineHeight:1.1,margin:"12px 0"}}>Your learning progress, in one place.</h1><p style={muted}>See what you’ve completed, where you’re building confidence, and what to learn next. This dashboard uses completion and challenge data—not invasive activity tracking.</p></div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:12,marginTop:24}} className="progress-stats">
    {[{label:"Lessons completed",value:`${completedSet.size}/${lessons.length}`,icon:BookOpen},{label:"Curriculum progress",value:`${completionPercent}%`,icon:Compass},{label:"Challenges completed",value:`${challengeDone}/${designChallenges.length}`,icon:Trophy},{label:"Knowledge checks correct",value:`${correct}/${questionsAnswered}`,icon:Target}].map(item=>{const Icon=item.icon;return <div key={item.label} style={stat}><Icon size={18} color="#4b78b8"/><b style={{fontSize:25,marginTop:9}}>{loading?"—":item.value}</b><span style={{fontSize:12,color:"#718198"}}>{item.label}</span></div>;})}
   </div>
   <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.2fr) minmax(280px,.8fr)",gap:16,alignItems:"start",marginTop:18}} className="progress-layout">
    <section style={panel}><div style={eyebrow}>CURRICULUM MASTERY</div><h2 style={heading}>Progress by topic</h2>{categories.map(item=><div key={item.category} style={{marginTop:17}}><div style={{display:"flex",justifyContent:"space-between",gap:10,fontSize:13}}><b>{item.category}</b><span style={{color:"#718198"}}>{item.done}/{item.total} lessons</span></div><div style={track}><div style={{height:"100%",width:`${item.percent}%`,background:"#4d7fc1",borderRadius:99}}/></div></div>)}</section>
    <section style={panel}><div style={eyebrow}>NEXT RECOMMENDATION</div><h2 style={heading}>Keep your momentum</h2>{nextLesson?<><div style={{background:"#f3f7fd",borderRadius:12,padding:15,marginTop:14}}><span style={{fontSize:11,color:"#587db4",fontWeight:800}}>{nextLesson.level} · {nextLesson.duration}</span><h3 style={{fontSize:17,margin:"8px 0"}}>{nextLesson.title}</h3><p style={muted}>{nextLesson.learningOutcome}</p><Link href={`/learn/${nextLesson.id}`} style={linkButton}>Continue learning <ArrowRight size={15}/></Link></div></>:<div style={{padding:15,background:"#edf8f1",borderRadius:12,marginTop:14,color:"#315d47"}}><CheckCircle2/> You’ve completed every lesson in the current curriculum.</div>}
     <div style={{marginTop:18,borderTop:"1px solid #edf0f4",paddingTop:15}}><div style={{display:"flex",alignItems:"center",gap:8,fontWeight:750,fontSize:13}}>{signedIn?<Cloud size={16} color="#25845c"/>:<LockKeyhole size={16} color="#8290a3"/>}{signedIn?"Signed-in learner":"Guest progress"}</div><p style={muted}>{signedIn?"Challenge progress is associated with your learner account. Lesson completion currently remains on this browser.":"Sign in to sync challenge progress across devices. Lesson completion remains local for now."}</p><Link href="/account" style={textLink}>{signedIn?"Manage account":"Create learner account"} <ArrowRight size={14}/></Link></div>
    </section>
   </div>
   <section style={{...panel,marginTop:16}}><div style={eyebrow}>CHALLENGE PATH</div><h2 style={heading}>Design practice</h2><div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:10,marginTop:15}} className="challenge-cards">{designChallenges.map((challenge,index)=>{const item=challengeProgress[challenge.id];const done=Boolean(item?.completed);const stage=Math.min((item?.stageIndex??0)+1,challenge.stages.length);return <div key={challenge.id} style={{border:"1px solid #e4eaf1",borderRadius:12,padding:14}}><div style={{display:"flex",justifyContent:"space-between",gap:8}}><b style={{fontSize:13}}>{challenge.title}</b>{done?<CheckCircle2 size={16} color="#25845c"/>:<span style={{fontSize:10,color:"#7b8ba1"}}>{challenge.level}</span>}</div><p style={{fontSize:12,color:"#718198"}}>{done?"Completed":item?`Stage ${stage} of 4`:"Not started"}</p><div style={track}><div style={{height:"100%",width:`${done?100:item?stage/4*100:0}%`,background:"#4d7fc1",borderRadius:99}}/></div><p style={{fontSize:11,color:"#718198"}}>Best score: {item?.bestScore??0}/8</p></div>;})}</div><Link href="/challenges" style={{...textLink,marginTop:16}}>Open challenge workspace <ArrowRight size={14}/></Link></section>
   <p style={{fontSize:11,color:"#8794a5",marginTop:16}}>Privacy note: this page reads your existing browser completion data and challenge progress. It does not record page views, keystrokes, or behavioral analytics.</p>
  </div>
  <style jsx>{`@media(max-width:820px){.progress-layout{grid-template-columns:1fr}.progress-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.challenge-cards{grid-template-columns:1fr}}`}</style>
 </main>;
}
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e1e7ef",borderRadius:16,padding:"clamp(16px,2.5vw,24px)",minWidth:0};
const stat:React.CSSProperties={...panel,display:"flex",flexDirection:"column",minWidth:0};
const muted:React.CSSProperties={color:"#718198",fontSize:13,lineHeight:1.6};
const eyebrow:React.CSSProperties={color:"#577bb3",fontSize:11,fontWeight:800,letterSpacing:".12em"};
const heading:React.CSSProperties={fontSize:20,margin:"8px 0 4px"};
const track:React.CSSProperties={height:7,background:"#edf1f6",borderRadius:99,overflow:"hidden",marginTop:8};
const linkButton:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:8,background:"#3569b4",color:"#fff",textDecoration:"none",borderRadius:9,padding:"10px 13px",fontWeight:700,fontSize:12};
const textLink:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:6,color:"#426db6",textDecoration:"none",fontWeight:700,fontSize:12};
