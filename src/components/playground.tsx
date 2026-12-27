"use client";
import Link from "next/link";
import {useEffect,useMemo,useState,type DragEvent} from "react";
import {ArrowLeft,ArrowRight,Check,ChevronRight,CircleAlert,Play,Plus,RotateCcw,Save,Trash2,X} from "lucide-react";
type Kind="client"|"gateway"|"rate-limiter"|"service"|"cache"|"queue"|"worker"|"database"|"idempotency"|"circuit-breaker"|"auth"|"cdn"|"object-store";
type CatalogItem={kind:Kind;label:string;description:string;capacity:number};
type GraphNode={id:string;kind:Kind;label:string;x:number;y:number;failed:boolean};
type Edge={from:string;to:string};
const catalog:CatalogItem[]=[
{kind:"client",label:"Client",description:"Web, mobile or service caller",capacity:10000},
{kind:"cdn",label:"CDN / Edge",description:"Global edge delivery and caching",capacity:12000},
{kind:"gateway",label:"API gateway",description:"Routing and request policy",capacity:5000},
{kind:"rate-limiter",label:"Rate limiter",description:"Quota and burst protection",capacity:1200},
{kind:"auth",label:"Auth service",description:"Authentication and authorization",capacity:3000},
{kind:"service",label:"Application service",description:"Business logic and orchestration",capacity:2500},
{kind:"circuit-breaker",label:"Circuit breaker",description:"Stop calls to unhealthy dependencies",capacity:5000},
{kind:"cache",label:"Cache",description:"Fast ephemeral reads",capacity:7000},
{kind:"idempotency",label:"Idempotency store",description:"Deduplicate retried operations",capacity:3500},
{kind:"queue",label:"Message queue",description:"Durable asynchronous buffer",capacity:6000},
{kind:"worker",label:"Worker",description:"Asynchronous consumer",capacity:900},
{kind:"database",label:"Database",description:"Durable source of truth",capacity:1800},
{kind:"object-store",label:"Object storage",description:"Durable blob and file storage",capacity:2200}
];
const initial:GraphNode[]=[
{id:"client-1",kind:"client",label:"Web / mobile client",x:30,y:160,failed:false},
{id:"gateway-1",kind:"gateway",label:"API gateway",x:210,y:160,failed:false},
{id:"service-1",kind:"service",label:"Order service",x:400,y:160,failed:false},
{id:"database-1",kind:"database",label:"Orders database",x:610,y:160,failed:false}
];
const initialEdges:Edge[]=[{from:"client-1",to:"gateway-1"},{from:"gateway-1",to:"service-1"},{from:"service-1",to:"database-1"}];
const makeId=()=>`node-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
export default function Playground(){
const [nodes,setNodes]=useState<GraphNode[]>(initial),[edges,setEdges]=useState<Edge[]>(initialEdges),[selected,setSelected]=useState<string|null>(null),[connectFrom,setConnectFrom]=useState<string|null>(null),[traffic,setTraffic]=useState(1800),[quota,setQuota]=useState(1200),[duplicateRate,setDuplicateRate]=useState(8),[cacheHit,setCacheHit]=useState(65),[running,setRunning]=useState(false),[saved,setSaved]=useState(false);
useEffect(()=>{try{const raw=localStorage.getItem("sda-playground-design");if(raw){const parsed=JSON.parse(raw) as {nodes:GraphNode[];edges:Edge[]};if(Array.isArray(parsed.nodes)&&Array.isArray(parsed.edges)){setNodes(parsed.nodes);setEdges(parsed.edges);}}}catch{/* local design is optional */}},[]);
const result=useMemo(()=>{
const active=nodes.filter(n=>!n.failed),has=(kind:Kind)=>nodes.some(n=>n.kind===kind),healthy=(kind:Kind)=>nodes.filter(n=>n.kind===kind&&!n.failed).length;
const rateLimit=has("rate-limiter")&&healthy("rate-limiter")>0?Math.min(traffic,quota):traffic;
const accepted=Math.max(0,rateLimit),deduped=has("idempotency")?accepted*duplicateRate/100:0;
const effective=Math.max(0,accepted-deduped);
const cacheOffload=has("cache")&&healthy("cache")>0?effective*cacheHit/100:0;
const origin=effective-cacheOffload;
const workers=nodes.filter(n=>n.kind==="worker"&&!n.failed).length;
const dbs=nodes.filter(n=>n.kind==="database"&&!n.failed).length;
const services=nodes.filter(n=>n.kind==="service"&&!n.failed).length;
const hasBreaker=has("circuit-breaker");
const downstreamFailed=nodes.some(n=>n.failed&&(n.kind==="database"||n.kind==="service"||n.kind==="worker"));
const breakerOpen=hasBreaker&&downstreamFailed;
const serviceCapacity=has("service")?services*2500:Infinity;
const databaseCapacity=has("database")?dbs*1800:Infinity;
const workerCapacity=has("worker")?workers*900:Infinity;
const servingCapacity=Math.min(serviceCapacity,databaseCapacity,workerCapacity);
const processable=breakerOpen?0:Math.min(origin,servingCapacity);
const rejected=traffic-accepted;
const deduplicated=deduped;
const queueBacklog=has("queue")?Math.max(0,origin-(workers?workerCapacity:0)):0;
const latency=breakerOpen?null:Math.round(35+nodes.length*11+(queueBacklog>0?Math.min(150,queueBacklog/Math.max(1,traffic)*100):0)+(servingCapacity<origin?Math.min(250,origin/Math.max(1,servingCapacity)*60):0));
const state=breakerOpen?"blocked":rejected>0||queueBacklog>0||processable<origin?"degraded":"healthy";
return {accepted,effective,processable,rejected,deduplicated,origin,queueBacklog,latency,state,breakerOpen,active:active.length,total:nodes.length,capacity:Number.isFinite(servingCapacity)?servingCapacity:0};
},[nodes,traffic,quota,duplicateRate,cacheHit]);
const addNode=(item:CatalogItem,x=120,y=80)=>{const node:GraphNode={id:makeId(),kind:item.kind,label:item.label,x,y,failed:false};setNodes(current=>[...current,node]);setSelected(node.id);setSaved(false);};
const onDrop=(e:DragEvent<HTMLDivElement>)=>{e.preventDefault();const kind=e.dataTransfer.getData("application/sda-kind") as Kind;const item=catalog.find(x=>x.kind===kind);if(!item)return;const rect=e.currentTarget.getBoundingClientRect();addNode(item,Math.max(10,Math.min(rect.width-190,e.clientX-rect.left-75)),Math.max(10,e.clientY-rect.top-30));};
const dragNode=(e:React.DragEvent<HTMLDivElement>,id:string)=>{e.dataTransfer.setData("application/sda-node",id);e.dataTransfer.effectAllowed="move";};
const onBoardDrop=(e:React.DragEvent<HTMLDivElement>)=>{const id=e.dataTransfer.getData("application/sda-node");if(!id)return; e.preventDefault();const rect=e.currentTarget.getBoundingClientRect();setNodes(current=>current.map(n=>n.id===id?{...n,x:Math.max(10,Math.min(rect.width-190,e.clientX-rect.left-75)),y:Math.max(10,e.clientY-rect.top-30)}:n));};
const connect=(id:string)=>{if(!connectFrom){setConnectFrom(id);setSelected(id);return;}if(connectFrom===id){setConnectFrom(null);return;}if(!edges.some(e=>e.from===connectFrom&&e.to===id))setEdges(current=>[...current,{from:connectFrom,to:id}]);setConnectFrom(null);setSelected(id);setSaved(false);};
const deleteSelected=()=>{if(!selected)return;setNodes(current=>current.filter(n=>n.id!==selected));setEdges(current=>current.filter(e=>e.from!==selected&&e.to!==selected));setSelected(null);setSaved(false);};
const reset=()=>{setNodes(initial);setEdges(initialEdges);setSelected(null);setConnectFrom(null);setRunning(false);setSaved(false);};
const save=()=>{try{localStorage.setItem("sda-playground-design",JSON.stringify({nodes,edges}));setSaved(true);}catch{setSaved(false);}};
const selectedNode=nodes.find(n=>n.id===selected);
const point=(id:string)=>{const n=nodes.find(x=>x.id===id);return n?{x:n.x+78,y:n.y+28}:null;};
return <main className="playground-page"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">⌘</span><span>system design <b>academy</b></span></Link><div className="lesson-header-actions"><Link href="/" className="track-choice"><ArrowLeft size={14}/> Curriculum</Link><span className="playground-tag">ARCHITECTURE PLAYGROUND</span></div></header>
<div className="shell playground-shell"><div className="playground-heading"><div><div className="eyebrow">DESIGN · CONNECT · STRESS-TEST</div><h1>Architecture Playground</h1><p>Build a service architecture from components. Connect the request path, tune workload assumptions, and see where pressure or failure appears.</p></div><div className="playground-actions"><button className="secondary-action" onClick={save}><Save size={15}/>{saved?"Saved":"Save design"}</button><button className="secondary-action" onClick={reset}><RotateCcw size={15}/>Reset</button></div></div>
<div className="playground-workspace"><aside className="component-library"><div className="panel-label">COMPONENT LIBRARY</div><p>Drag a component onto the canvas.</p><div className="component-catalog">{catalog.map(item=><button draggable key={item.kind} onDragStart={e=>e.dataTransfer.setData("application/sda-kind",item.kind)} onClick={()=>addNode(item,80+Math.random()*360,70+Math.random()*280)} className="catalog-item"><span className={`catalog-dot ${item.kind}`}/><span><b>{item.label}</b><small>{item.description}</small></span><Plus size={14}/></button>)}</div><div className="library-hint"><CircleAlert size={14}/> Select a component, then connect two nodes using the chain action.</div></aside>
<section className="builder-column"><div className="builder-toolbar"><span><b>DESIGN CANVAS</b><small>{nodes.length} components · {edges.length} connections</small></span><div><button onClick={()=>{setConnectFrom(null);setSelected(null);}}><X size={13}/> Clear selection</button><button onClick={()=>setRunning(v=>!v)} className="run-button"><Play size={13}/>{running?"Simulation running":"Run simulation"}</button></div></div>
<div className="architecture-board-scroll"><div className="architecture-board" onDragOver={e=>e.preventDefault()} onDrop={e=>{onDrop(e);onBoardDrop(e);}}>
<svg className="connection-layer" width="100%" height="100%"><defs><marker id="play-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#8ba7c8"/></marker></defs>{edges.map((edge,i)=>{const a=point(edge.from),b=point(edge.to);return a&&b?<g key={i}><path d={`M ${a.x} ${a.y} C ${(a.x+b.x)/2} ${a.y}, ${(a.x+b.x)/2} ${b.y}, ${b.x} ${b.y}`} stroke="#9bb5d5" strokeWidth="2" fill="none" markerEnd="url(#play-arrow)"/><circle cx={(a.x+b.x)/2} cy={(a.y+b.y)/2} r="3" fill="#6f9bd1"/></g>:null;})}</svg>
{nodes.map(node=><div key={node.id} draggable onDragStart={e=>dragNode(e,node.id)} onClick={()=>setSelected(node.id)} className={`architecture-node ${selected===node.id?"selected":""} ${node.failed?"offline":""}`} style={{left:node.x,top:node.y}}><div className="node-topline"><span className={`catalog-dot ${node.kind}`}/><small>{node.kind.replace("-"," ").toUpperCase()}</small><button title="Connect this component" onClick={e=>{e.stopPropagation();connect(node.id);}} className={connectFrom===node.id?"connect-active":"connect-control"}><ArrowRight size={13}/></button></div><b>{node.label}</b><div className="node-status">{node.failed?"Offline":"Healthy"}</div></div>)}
{nodes.length===0&&<div className="canvas-empty">Drag components here to begin designing.</div>}</div></div>
<div className="connection-hint">{connectFrom?<>Now select the destination component to connect from <b>{nodes.find(n=>n.id===connectFrom)?.label}</b>. <button onClick={()=>setConnectFrom(null)}>Cancel</button></>:<>Tip: click the arrow icon on a component, then the arrow icon on another to create a directed connection.</>}</div>
</section>
<aside className="inspector-column"><div className="panel-label">COMPONENT INSPECTOR</div>{selectedNode?<><div className="inspector-title"><span className={`catalog-dot ${selectedNode.kind}`}/><b>{selectedNode.label}</b></div><label>Display name<input value={selectedNode.label} onChange={e=>{setNodes(current=>current.map(n=>n.id===selectedNode.id?{...n,label:e.target.value}:n));setSaved(false);}}/></label><button className={selectedNode.failed?"restore-node":"fail-node"} onClick={()=>setNodes(current=>current.map(n=>n.id===selectedNode.id?{...n,failed:!n.failed}:n))}>{selectedNode.failed?"Restore component":"Inject component failure"}</button><button className="delete-node" onClick={deleteSelected}><Trash2 size={14}/>Remove component</button></>:<p className="inspector-empty">Select a component on the canvas to inspect, rename, fail, or remove it.</p>}
<div className="inspector-divider"/><div className="panel-label">WORKLOAD INPUTS</div><label className="range-label">Incoming traffic <b>{traffic.toLocaleString()} req/s</b><input type="range" min="100" max="10000" step="100" value={traffic} onChange={e=>setTraffic(Number(e.target.value))}/></label>{nodes.some(n=>n.kind==="rate-limiter")&&<label className="range-label">Rate-limit quota <b>{quota.toLocaleString()} req/s</b><input type="range" min="100" max="5000" step="100" value={quota} onChange={e=>setQuota(Number(e.target.value))}/></label>}{nodes.some(n=>n.kind==="idempotency")&&<label className="range-label">Duplicate retry share <b>{duplicateRate}%</b><input type="range" min="0" max="50" step="1" value={duplicateRate} onChange={e=>setDuplicateRate(Number(e.target.value))}/></label>}{nodes.some(n=>n.kind==="cache")&&<label className="range-label">Cache hit rate <b>{cacheHit}%</b><input type="range" min="0" max="100" step="5" value={cacheHit} onChange={e=>setCacheHit(Number(e.target.value))}/></label>}
<div className="inspector-divider"/><div className="panel-label">SIMULATION OUTPUT</div><div className={`playground-state ${result.state}`}>{result.state==="healthy"?"Within modeled capacity":result.state==="degraded"?"Throttling or backlog detected":"Circuit breaker open"}</div><div className="playground-metrics"><div><span>Accepted requests</span><b>{Math.round(result.accepted).toLocaleString()}/s</b></div><div><span>Rate limited</span><b>{Math.round(result.rejected).toLocaleString()}/s</b></div><div><span>Duplicate operations avoided</span><b>{Math.round(result.deduplicated).toLocaleString()}/s</b></div><div><span>Origin load</span><b>{Math.round(result.origin).toLocaleString()}/s</b></div><div><span>Queue backlog growth</span><b>{Math.round(result.queueBacklog).toLocaleString()}/s</b></div><div><span>Estimated response time</span><b>{result.latency===null?"Blocked":`${result.latency} ms`}</b></div></div><p className="playground-caveat">Illustrative deterministic model. Component order, network jitter, workload mix, retries and real database query costs are simplified. Rate limiting fails open in this teaching model when the limiter is offline; an unavailable idempotency store cannot deduplicate. A graph is not yet a deployment plan.</p></aside></div>
<div className="playground-footer"><span><Check size={14}/> Design is saved locally in this browser only.</span><Link href="/learn/load-balancing">Return to guided labs <ChevronRight size={14}/></Link></div>
</div></main>;
}
