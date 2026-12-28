import type { PlaygroundEdge, PlaygroundInputs, PlaygroundKind, PlaygroundNode } from "./topology-types";

export type NodeExecution = { incoming:number; outgoing:number; dropped:number; status:"healthy"|"failed"|"bypassed"; utilization:number|null; capacity:number|null };
export type TopologyResult = {
  valid:boolean; errors:string[]; order:string[]; byNode:Record<string,NodeExecution>;
  accepted:number; processed:number; rejected:number; deduplicated:number; cacheServed:number;
  origin:number; queueBacklog:number; capacity:number; latency:number|null;
  saturation:number; bottleneck:string|null; failedComponents:string[];
  state:"healthy"|"degraded"|"blocked"|"invalid"; explanation:string;
};
const capacity:Partial<Record<PlaygroundKind,number>>={
  gateway:5000,"rate-limiter":1200,service:2500,cache:7000,queue:6000,worker:900,
  database:1800,auth:3000,"circuit-breaker":5000,cdn:12000,"object-store":2200,
};
const finite=(value:number,fallback:number)=>Number.isFinite(value)?value:fallback;

/** Deterministic DAG throughput model. Rates are illustrative requests/second, not load-test predictions. */
export function simulateTopology(nodes:PlaygroundNode[],edges:PlaygroundEdge[],input:PlaygroundInputs):TopologyResult{
  const errors:string[]=[];
  const ids=new Set(nodes.map(node=>node.id));
  if(ids.size!==nodes.length)errors.push("Every component must have a unique ID.");
  for(const edge of edges){if(!ids.has(edge.from)||!ids.has(edge.to))errors.push("A connection references a component that no longer exists.");if(edge.from===edge.to)errors.push("A component cannot connect to itself.");}
  if(new Set(edges.map(edge=>edge.from+">"+edge.to)).size!==edges.length)errors.push("Duplicate connections are not allowed.");
  if(nodes.filter(node=>node.kind==="rate-limiter").length>1)errors.push("Use one Rate Limiter per request path so quota accounting stays unambiguous.");
  const indegree=new Map(nodes.map(node=>[node.id,0]));
  const outgoing=new Map(nodes.map(node=>[node.id,[] as string[]]));
  for(const edge of edges)if(ids.has(edge.from)&&ids.has(edge.to)&&edge.from!==edge.to){outgoing.get(edge.from)!.push(edge.to);indegree.set(edge.to,(indegree.get(edge.to)??0)+1);}
  const ready=nodes.filter(node=>indegree.get(node.id)===0).map(node=>node.id),order:string[]=[];
  while(ready.length){const id=ready.shift()!;order.push(id);for(const next of outgoing.get(id)??[]){const degree=(indegree.get(next)??0)-1;indegree.set(next,degree);if(degree===0)ready.push(next);}}
  if(order.length!==nodes.length)errors.push("Cycles are not supported yet. Break the loop or model retries as a workload input.");
  const sources=nodes.filter(node=>node.kind==="client");
  if(sources.length!==1)errors.push("Add exactly one Client as the traffic source.");
  if(!nodes.some(node=>node.kind==="service"))errors.push("Add at least one Application Service.");
  if(!nodes.some(node=>["database","object-store","queue"].includes(node.kind)))errors.push("Add a downstream data store, queue, or object store.");
  if(sources.length===1){
    const reachable=new Set([sources[0].id]),pending=[sources[0].id];
    while(pending.length){for(const next of outgoing.get(pending.shift()!)??[])if(!reachable.has(next)){reachable.add(next);pending.push(next);}}
    const unreachable=nodes.filter(node=>!reachable.has(node.id));
    if(unreachable.length)errors.push("Connect every component to the Client request path or remove unused components: "+unreachable.map(node=>node.label).join(", ")+".");
  }
  const invalid={valid:false,errors,order,byNode:{},accepted:0,processed:0,rejected:0,deduplicated:0,cacheServed:0,origin:0,queueBacklog:0,capacity:0,latency:null,saturation:0,bottleneck:null,failedComponents:[],state:"invalid" as const,explanation:"Fix graph validation errors before running the simulation."};
  if(errors.length)return invalid;

  const byId=new Map(nodes.map(node=>[node.id,node]));
  const arrivals=new Map(nodes.map(node=>[node.id,0]));
  const byNode:Record<string,NodeExecution>={};
  const traffic=Math.max(0,finite(input.traffic,0));
  arrivals.set(sources[0].id,traffic);
  let accepted=traffic,rejected=0,deduplicated=0,cacheServed=0,origin=0,queueBacklog=0,processed=0;
  let bottleneckCapacity=Number.POSITIVE_INFINITY,bottleneck:string|null=null,peakUtilization=0;
  const failedComponents:string[]=[];
  const setBottleneck=(id:string,cap:number)=>{if(cap>0&&cap<bottleneckCapacity){bottleneckCapacity=cap;bottleneck=id;}};
  const reachableFrom=(start:string)=>{const seen=new Set<string>(),pending=[start];while(pending.length){for(const next of outgoing.get(pending.shift()!)??[])if(!seen.has(next)){seen.add(next);pending.push(next);}}return seen;};
  for(const id of order){
    const node=byId.get(id)!;
    const incoming=arrivals.get(id)??0;
    if(node.failed){failedComponents.push(node.label);byNode[id]={incoming,outgoing:0,dropped:incoming,status:"failed",utilization:null,capacity:capacity[node.kind]??null};rejected+=incoming;continue;}
    let output=incoming,dropped=0,status:NodeExecution["status"]="healthy";
    let nodeCapacity=capacity[node.kind]??null;
    if(node.kind==="rate-limiter"){
      const quota=Math.max(0,finite(input.quota,1200));nodeCapacity=quota;output=Math.min(incoming,quota);dropped=incoming-output;rejected+=dropped;accepted-=dropped;setBottleneck(id,quota);
    }else if(node.kind==="idempotency"){
      const duplicate=output*Math.max(0,Math.min(100,finite(input.duplicateRate,0)))/100;deduplicated+=duplicate;output-=duplicate;
    }else if(node.kind==="cache"||node.kind==="cdn"){
      const hitRate=Math.max(0,Math.min(100,finite(input.cacheHit,0)))/100;
      const hit=output*hitRate;cacheServed+=hit;origin+=output-hit;output-=hit;status="bypassed";
      nodeCapacity=capacity[node.kind]??null;
    }else if(node.kind==="queue"){
      const workers=nodes.filter(item=>item.kind==="worker"&&!item.failed&&reachableFrom(node.id).has(item.id));
      const workerCapacity=workers.length*(capacity.worker??900);
      queueBacklog+=Math.max(0,output-workerCapacity);
      setBottleneck(id,capacity.queue??6000);
      if(workers.length)setBottleneck(workers[0].id,workerCapacity);
    }else if(node.kind==="worker"){
      const cap=capacity.worker??900;nodeCapacity=cap;output=Math.min(output,cap);setBottleneck(id,cap);
    }else if(nodeCapacity!==null){output=Math.min(output,nodeCapacity);setBottleneck(id,nodeCapacity);}
    const utilization=nodeCapacity&&nodeCapacity>0?Math.min(1,incoming/nodeCapacity):null;
    if(utilization!==null)peakUtilization=Math.max(peakUtilization,utilization);
    byNode[id]={incoming,outgoing:output,dropped,status,utilization,capacity:nodeCapacity};
    const next=outgoing.get(id)??[];
    if(next.length===0&&node.kind!=="client")processed+=output;
    for(const target of next)arrivals.set(target,(arrivals.get(target)??0)+output/next.length);
  }
  processed+=cacheServed;
  const serviceCapacity=nodes.filter(node=>node.kind==="service"&&!node.failed).length*2500;
  const dbCapacity=nodes.filter(node=>node.kind==="database"&&!node.failed).length*1800;
  const availableCaps=[serviceCapacity,dbCapacity,bottleneckCapacity].filter(value=>value>0&&Number.isFinite(value));
  const capacityEstimate=availableCaps.length?Math.min(...availableCaps):0;
  if(origin===0)origin=processed-cacheServed;
  const queueGrowth=Math.max(0,accepted-capacityEstimate);
  const hasDatabase=nodes.some(node=>node.kind==="database");
  const allDatabasesFailed=hasDatabase&&!nodes.some(node=>node.kind==="database"&&!node.failed);
  const breakerOpen=nodes.some(node=>node.kind==="circuit-breaker"&&!node.failed&&[...reachableFrom(node.id)].some(target=>{const dependency=byId.get(target);return Boolean(dependency?.failed&&["service","database","worker"].includes(dependency.kind));}));
  const blocked=allDatabasesFailed||breakerOpen;
  const latency=blocked?null:Math.round(35+nodes.length*8+(queueBacklog+queueGrowth)/Math.max(1,accepted)*90);
  const state=blocked?"blocked":failedComponents.length||rejected>0||queueBacklog>0||queueGrowth>0?"degraded":"healthy";
  const explanation=blocked?"A required data dependency is unavailable or a circuit breaker is open.":state==="degraded"?"A failure, rate limit, queue backlog or modeled capacity constraint is affecting throughput.":"All modeled components are operating within the configured teaching capacity.";
  return{valid:true,errors:[],order,byNode,accepted:Math.max(0,accepted),processed,rejected,deduplicated,cacheServed,origin,queueBacklog,capacity:capacityEstimate,latency,saturation:Math.round(peakUtilization*100),bottleneck,failedComponents,state,explanation};
}
