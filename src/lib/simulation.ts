export type SimulationInput={lessonId:string;requestsPerSecond:number;failedNodes:string[];cacheHitRate:number;consumerCount:number;serviceRatePerConsumer:number;perInstanceCapacity:number};
export type SimulationResult={healthyInstances:number;totalInstances:number;requestsPerInstance:number;estimatedUtilization:number|null;estimatedQueueGrowthPerSecond:number|null;estimatedOriginRequestsPerSecond:number|null;state:"healthy"|"degraded"|"unavailable"|"overloaded";explanation:string};
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
/** Deterministic educational model; not a production capacity estimator. */
export function simulate(input:SimulationInput):SimulationResult{
const ids=input.lessonId==="load-balancing"?["app-a","app-b","app-c"]:input.lessonId==="message-queues"?["worker-a","worker-b"]:input.lessonId==="microservices"?["users","orders","payments"]:input.lessonId==="replication-sharding"?["replica1","replica2"]:["cache"];
const healthy=ids.filter(id=>!input.failedNodes.includes(id)).length,total=ids.length,per=healthy?input.requestsPerSecond/healthy:0;
const utilization=input.lessonId==="load-balancing"&&healthy?per/Math.max(1,input.perInstanceCapacity):null;
const effectiveConsumers=input.consumerCount*(healthy/Math.max(1,total));
const queue=input.lessonId==="message-queues"?Math.max(0,input.requestsPerSecond-effectiveConsumers*input.serviceRatePerConsumer):null;
const origin=input.lessonId==="caching-cdn"?Math.round(input.requestsPerSecond*(input.failedNodes.includes("cache")?1:1-clamp(input.cacheHitRate,0,1))):null;
let state:"healthy"|"degraded"|"unavailable"|"overloaded"=healthy===0?(input.lessonId==="message-queues"?"overloaded":input.lessonId==="caching-cdn"||input.lessonId==="replication-sharding"?"degraded":"unavailable"):healthy<total?"degraded":"healthy";
if((utilization!==null&&utilization>1)||(queue!==null&&queue>0))state=input.lessonId==="message-queues"?"overloaded":healthy===0?"unavailable":"overloaded";
let explanation=state==="unavailable"?"No modeled serving instances remain healthy. Requests cannot be served.":state==="degraded"?"Some instances are unavailable. Traffic is concentrated on the remaining healthy instances.":state==="overloaded"?"The modeled arrival rate exceeds configured serving capacity. Backlogs or latency would rise unless load is shed or capacity is added.":"All modeled components are available. Watch downstream dependencies as load increases.";
if(origin!==null)explanation=input.failedNodes.includes("cache")?"The application cache is unavailable. Requests bypass it, so the full workload reaches the origin.":`At a ${Math.round(clamp(input.cacheHitRate,0,1)*100)}% cache hit rate, approximately ${Math.round(origin).toLocaleString()} requests/sec reach the origin.`;
if(input.lessonId==="replication-sharding")explanation=healthy===total?"Both read replicas are available. Reads may still be stale depending on replication lag and routing policy.":healthy===0?"All read replicas are unavailable. The primary may still accept writes, but read scaling and replica redundancy are lost.":"Replica capacity is reduced. Do not route consistency-sensitive reads to a lagging replica.";
return{healthyInstances:healthy,totalInstances:total,requestsPerInstance:Math.ceil(per),estimatedUtilization:utilization,estimatedQueueGrowthPerSecond:queue,estimatedOriginRequestsPerSecond:origin,state,explanation};
}
export const formatPercent=(v:number)=>`${Math.round(v*100)}%`;
