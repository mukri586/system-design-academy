"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Cloud, LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function AccountPage() {
  const supabase = getSupabaseBrowserClient();
  const [email,setEmail]=useState(""); const [userEmail,setUserEmail]=useState(""); const [displayName,setDisplayName]=useState("");
  const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  useEffect(()=>{ if(!supabase)return; let active=true;
    void supabase.auth.getUser().then(async({data})=>{if(!active||!data.user)return;setUserEmail(data.user.email??"");const p=await supabase.from("learner_profiles").select("display_name").eq("id",data.user.id).maybeSingle();if(active&&p.data?.display_name)setDisplayName(p.data.display_name);});
    const {data:listener}=supabase.auth.onAuthStateChange((_event,session)=>{if(active)setUserEmail(session?.user.email??"");});
    return()=>{active=false;listener.subscription.unsubscribe();};
  },[supabase]);
  async function sendLink(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(!supabase)return;setBusy(true);setError("");setMessage("");
    const {error:authError}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:`${window.location.origin}/account`}});
    setBusy(false);if(authError)setError(authError.message);else setMessage("Check your inbox for a secure sign-in link. Open it to finish signing in.");
  }
  async function saveProfile(){if(!supabase)return;setBusy(true);setError("");setMessage("");const {data}=await supabase.auth.getUser();
    if(!data.user){setError("Your session expired. Sign in again.");setBusy(false);return;}
    const {error:saveError}=await supabase.from("learner_profiles").upsert({id:data.user.id,display_name:displayName.trim(),updated_at:new Date().toISOString()});
    setBusy(false);if(saveError)setError(saveError.message);else setMessage("Your learner profile is saved.");
  }
  async function signOut(){if(!supabase)return;await supabase.auth.signOut();setUserEmail("");setDisplayName("");setMessage("You have signed out.");}
  return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#19283c"}}>
    <header style={{minHeight:66,background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px clamp(18px,4vw,64px)"}}><Link href="/" style={{color:"#263b56",textDecoration:"none",fontWeight:750}}>⌘ system design <b>academy</b></Link><Link href="/challenges" style={{color:"#426db6",textDecoration:"none",fontWeight:650}}>Challenges</Link></header>
    <div style={{maxWidth:760,margin:"0 auto",padding:"42px 20px 80px"}}><Link href="/" style={{display:"inline-flex",alignItems:"center",gap:7,color:"#61748e",textDecoration:"none",fontSize:13,fontWeight:650}}><ArrowLeft size={15}/> Academy home</Link>
      <div style={{marginTop:25}}><div style={{color:"#4775b9",fontSize:12,fontWeight:800,letterSpacing:".13em"}}>M9 · LEARNER ACCOUNT</div><h1 style={{fontSize:"clamp(2rem,4vw,3rem)",letterSpacing:"-.04em",margin:"10px 0"}}>Your learning, across devices.</h1><p style={{color:"#65758b",lineHeight:1.65}}>Create a private learner profile and sync challenge progress between browsers and devices.</p></div>
      <section style={panel}>
        {!supabase?<><ShieldCheck size={26} color="#4b78b8"/><h2>Connect Supabase to enable accounts</h2><p style={muted}>Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel, then redeploy. Apply docs/m9-supabase-migration.sql. The public anon key is intended for browser use; never expose a service-role key.</p></>:
        userEmail?<><div style={{display:"flex",alignItems:"center",gap:10}}><CheckCircle2 color="#25845c"/><b>Signed in</b></div><p style={muted}>{userEmail}</p><label style={label}>Display name</label><input value={displayName} maxLength={60} onChange={e=>setDisplayName(e.target.value)} placeholder="How should we address you?" style={input}/><div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:14}}><button disabled={busy} onClick={saveProfile} style={primary}>Save profile</button><button onClick={signOut} style={secondary}><LogOut size={15}/> Sign out</button></div><p style={{...muted,marginTop:18}}>Your profile and challenge progress are protected by Supabase row-level security.</p></>:
        <><div style={{display:"flex",alignItems:"center",gap:10}}><Cloud color="#4b78b8"/><b>Sign in with an email link</b></div><p style={muted}>No password to remember. We’ll email you a one-time secure sign-in link.</p><form onSubmit={sendLink}><label htmlFor="account-email" style={label}>Email address</label><input id="account-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" style={input}/><button disabled={busy} type="submit" style={{...primary,marginTop:13}}><Mail size={15}/> {busy?"Sending…":"Send sign-in link"}</button></form></>}
        {message&&<p role="status" style={notice}>{message}</p>}{error&&<p role="alert" style={{...notice,background:"#fff1f0",color:"#a33c35"}}>{error}</p>}
      </section><div style={{display:"flex",gap:9,alignItems:"center",color:"#7a899d",fontSize:12,marginTop:14}}><UserRound size={15}/> Email-link authentication · private profile · cloud progress sync</div>
    </div></main>;
}
const panel:React.CSSProperties={background:"#fff",border:"1px solid #e1e7ef",borderRadius:16,padding:"clamp(18px,3vw,28px)",marginTop:24};
const muted:React.CSSProperties={color:"#718198",fontSize:13,lineHeight:1.6};
const label:React.CSSProperties={display:"block",fontSize:13,fontWeight:700,marginTop:15};
const input:React.CSSProperties={display:"block",width:"100%",border:"1px solid #dce4ef",borderRadius:9,padding:"12px 13px",marginTop:8,color:"#263b56",background:"#fff"};
const primary:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:8,border:0,background:"#3569b4",color:"#fff",borderRadius:9,padding:"11px 15px",fontWeight:700,cursor:"pointer"};
const secondary:React.CSSProperties={display:"inline-flex",alignItems:"center",gap:8,border:"1px solid #dce4ef",background:"#fff",color:"#526a86",borderRadius:9,padding:"11px 15px",fontWeight:700,cursor:"pointer"};
const notice:React.CSSProperties={background:"#edf8f1",color:"#315d47",borderRadius:9,padding:12,fontSize:13};
