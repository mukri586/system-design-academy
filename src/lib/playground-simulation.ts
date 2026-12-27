export type PlaygroundKind="client"|"gateway"|"rate-limiter"|"service"|"cache"|"queue"|"worker"|"database"|"idempotency"|"circuit-breaker"|"auth"|"cdn"|"object-store";
export type PlaygroundNode={id:string;kind:PlaygroundKind;label:string;x:number;y:number;failed:boolean};
export type PlaygroundInputs={traffic:number;quota:number;duplicateRate:number;cacheHit:number};
export type PlaygroundResult={accepted:number;effective:number;processable:number;rejected:number;deduplicated:number;origin:number;queueBacklog:number;latency:number|null;state:"healthy"|"degraded"|"blocked";breakerOpen:boolean;active:number;total:number;capacity:number};
/** Deterministic teaching model for a learner-authored architecture graph. */
export function simulatePlayground(nodes:PlaygroundNode[],input:PlaygroundInputs):PlaygroundResult{
 const has=(kind:PlaygroundKind)=>nodes.some(n=>n.kind===kind);
 const healthy=(kind:PlaygroundKind)=>nodes.filter(n=>n.kind===kind&&!n.failed).length;
 const rateLimit=has("rate-limiter")&&healthy("rate-limiter")>0?Math.min(input.traffic,input.quota):input.traffic;
 const accepted=Math.max(0,rateLimit);
 const deduped=has("idempotency")&&healthy("idempotency")>0?accepted*input.duplicateRate/100:0;
 const effective=Math.max(0,accepted-deduped);
 const cacheOffload=has("cache")&&healthy("cache")>0?effective*input.cacheHit/100:0;
 const origin=effective-cacheOffload;
 const workers=healthy("worker"),dbs=healthy("database"),services=healthy("service");
 const hasBreaker=has("circuit-breaker");
 const downstreamFailed=nodes.some(n=>n.failed&&(n.kind==="database"||n.kind==="service"||n.kind==="worker"));
 const breakerOpen=hasBreaker&&downstreamFailed;
 const serviceCapacity=has("service")?services*2500:Number.POSITIVE_INFINITY;
 const databaseCapacity=has("database")?dbs*1800:Number.POSITIVE_INFINITY;
 const workerCapacity=has("worker")?workers*900:Number.POSITIVE_INFINITY;
 const servingCapacity=Math.min(serviceCapacity,databaseCapacity,workerCapacity);
 const processable=breakerOpen?0:Math.min(origin,servingCapacity);
 const rejected=input.traffic-accepted;
 const queueBacklog=has("queue")?Math.max(0,origin-(has("worker")?workerCapacity:0)):0;
 const latency=breakerOpen?null:Math.round(35+nodes.length*11+(queueBacklog>0?Math.min(150,queueBacklog/Math.max(1,input.traffic)*100):0)+(servingCapacity<origin?Math.min(250,origin/Math.max(1,servingCapacity)*60):0));
 const state=breakerOpen?"blocked":rejected>0||queueBacklog>0||processable<origin?"degraded":"healthy";
 return {accepted,effective,processable,rejected,deduplicated:deduped,origin,queueBacklog,latency,state,breakerOpen,active:nodes.filter(n=>!n.failed).length,total:nodes.length,capacity:Number.isFinite(servingCapacity)?servingCapacity:0};
}
