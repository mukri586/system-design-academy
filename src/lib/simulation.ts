export type SimulationInput={
  lessonId:string;
  requestsPerSecond:number;
  failedNodes:string[];
  cacheHitRate:number;
  consumerCount:number;
  serviceRatePerConsumer:number;
  perInstanceCapacity:number;
  retryRate?:number;
  autoscalingDelaySeconds?:number;
  databaseOpsPerRequest?:number;
  databaseCapacityOpsPerSecond?:number;
  baseServiceTimeMs?:number;
  correlatedZoneFailure?:boolean;
};
export type SimulationResult={
  healthyInstances:number;totalInstances:number;requestsPerInstance:number;
  estimatedUtilization:number|null;estimatedQueueGrowthPerSecond:number|null;estimatedOriginRequestsPerSecond:number|null;
  effectiveArrivalRate:number;estimatedCapacityPerSecond:number;
  estimatedP50LatencyMs:number|null;estimatedP95LatencyMs:number|null;estimatedP99LatencyMs:number|null;
  estimatedDatabaseUtilization:number|null;estimatedRetryAmplification:number;
  estimatedBacklogDuringScaleOut:number;estimatedBacklogAfterScaleOut:number;
  state:"healthy"|"degraded"|"unavailable"|"overloaded";
  explanation:string;assumptions:string[];
};
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
const finite=(v:number|undefined,fallback:number)=>Number.isFinite(v)?v as number:fallback;
/** Explainable steady-state teaching model. Not a production capacity estimator. */
export function simulate(input:SimulationInput):SimulationResult{
  const ids=input.lessonId==="load-balancing"?["app-a","app-b","app-c"]:input.lessonId==="message-queues"?["worker-a","worker-b"]:input.lessonId==="microservices"?["users","orders","payments"]:input.lessonId==="replication-sharding"?["replica1","replica2"]:input.lessonId==="rate-limiting"?["limiter","service"]:input.lessonId==="idempotency"?["dedupe-store","payment"]:input.lessonId==="retries-backoff"?["queue","worker"]:input.lessonId==="circuit-breakers"?["breaker","pool","dependency"]:input.lessonId==="distributed-locks"?["lock","store"]:input.lessonId==="service-discovery"?["registry","resolver","instances"]:input.lessonId==="consistency-models"?["primary","replica","quorum"]:input.lessonId==="observability"?["collector","metrics","traces"]:input.lessonId==="authn-authz"?["identity","policy"]:["cache"];
  const total=ids.length;
  let healthy=ids.filter(id=>!input.failedNodes.includes(id)).length;
  if(input.correlatedZoneFailure)healthy=Math.max(0,healthy-Math.ceil(healthy/2));
  const retryRate=clamp(finite(input.retryRate,0),0,.8);
  const retryAmplification=1/(1-retryRate);
  const effectiveArrivalRate=Math.max(0,input.requestsPerSecond)*retryAmplification;
  const perInstanceCapacity=Math.max(1,input.perInstanceCapacity);
  const consumerCapacity=Math.max(1,input.serviceRatePerConsumer);
  const isQueue=input.lessonId==="message-queues";
  const isCache=input.lessonId==="caching-cdn";
  const servingInstances=isQueue?Math.max(0,input.consumerCount*(healthy/Math.max(1,total))):healthy;
  const estimatedCapacityPerSecond=isQueue?servingInstances*consumerCapacity:healthy*perInstanceCapacity;
  const utilization=estimatedCapacityPerSecond>0?effectiveArrivalRate/estimatedCapacityPerSecond:null;
  const requestsPerInstance=servingInstances>0?effectiveArrivalRate/servingInstances:0;
  const queue=isQueue?Math.max(0,effectiveArrivalRate-estimatedCapacityPerSecond):null;
  const cacheHit=clamp(input.cacheHitRate,0,1);
  const origin=isCache?Math.round(effectiveArrivalRate*(input.failedNodes.includes("cache")?1:1-cacheHit)):null;
  const databaseOpsPerRequest=clamp(finite(input.databaseOpsPerRequest,1),0,100);
  const databaseCapacity=Math.max(1,finite(input.databaseCapacityOpsPerSecond,10000));
  const databaseLoadRate=isCache?(origin??effectiveArrivalRate):effectiveArrivalRate;
  const databaseUtilization=databaseLoadRate*databaseOpsPerRequest/databaseCapacity;
  const serviceTimeMs=clamp(finite(input.baseServiceTimeMs,40),1,10000);
  const latencyBottleneck=Math.max(utilization??0,databaseUtilization);
  const stable=utilization!==null&&utilization<1&&databaseUtilization<1;
  const meanResponseMs=stable?serviceTimeMs/(1-latencyBottleneck):null;
  const p50=meanResponseMs===null?null:meanResponseMs*Math.LN2;
  const p95=meanResponseMs===null?null:meanResponseMs*Math.log(20);
  const p99=meanResponseMs===null?null:meanResponseMs*Math.log(100);
  const scaleDelay=clamp(finite(input.autoscalingDelaySeconds,60),0,3600);
  const overloadRate=utilization===null?effectiveArrivalRate:Math.max(0,effectiveArrivalRate-estimatedCapacityPerSecond);
  const backlogDuringScaleOut=overloadRate*scaleDelay;
  const backlogAfterScaleOut=Math.max(0,backlogDuringScaleOut-Math.max(0,estimatedCapacityPerSecond*.5)*scaleDelay);
  let state:"healthy"|"degraded"|"unavailable"|"overloaded"=healthy===0?(isQueue?"overloaded":isCache||input.lessonId==="replication-sharding"?"degraded":"unavailable"):healthy<total?"degraded":"healthy";
  if(state!=="unavailable"&&((utilization!==null&&utilization>=1)||databaseUtilization>=1||(queue!==null&&queue>0)))state="overloaded";
  let explanation=state==="unavailable"?"No modeled serving instances remain healthy. Requests cannot be served.":state==="degraded"?"Some components are unavailable. Capacity and redundancy are reduced.":state==="overloaded"?"Arrival rate exceeds a modeled bottleneck's sustainable capacity. Queueing delay or backlog will grow until load falls or capacity recovers.":"The modeled workload is within configured capacity. Continue watching downstream utilization and tail latency.";
  if(isCache)explanation=input.failedNodes.includes("cache")?"The cache is unavailable. Requests bypass it and increase origin and database load.":`At a ${Math.round(cacheHit*100)}% cache hit rate, approximately ${Math.round(origin??0).toLocaleString()} requests/sec reach the origin.`;
  if(input.lessonId==="replication-sharding")explanation=healthy===0?"All read replicas are unavailable. The primary may still accept writes, but read scaling and replica redundancy are lost.":healthy<total?"Replica capacity is reduced. Consistency-sensitive reads should not be sent to a lagging replica.":"Both read replicas are available. Replication lag can still make replica reads stale.";
  const assumptions=[
    "Steady-state average arrival rate; burst shape and traffic seasonality are not modeled.",
    "Homogeneous instances with equal capacity; no warm-up or placement imbalance.",
    "Latency uses an M/M/1-style approximation at the modeled bottleneck; p95/p99 are illustrative, not measured percentiles.",
    "Retries are represented as a fixed extra-attempt fraction; retry timing, jitter, and retry budgets are not modeled.",
    "Scale-out delay backlog is a simplified estimate; new capacity is assumed to add 50% of current capacity after the delay.",
    "Database utilization assumes a fixed number of database operations per request; lock contention, replication, and query mix are omitted."
  ];
  return{
    healthyInstances:healthy,totalInstances:total,requestsPerInstance:Math.ceil(requestsPerInstance),
    estimatedUtilization:utilization,estimatedQueueGrowthPerSecond:queue,estimatedOriginRequestsPerSecond:origin,
    effectiveArrivalRate,estimatedCapacityPerSecond,estimatedP50LatencyMs:p50,estimatedP95LatencyMs:p95,estimatedP99LatencyMs:p99,
    estimatedDatabaseUtilization:databaseUtilization,estimatedRetryAmplification:retryAmplification,
    estimatedBacklogDuringScaleOut:backlogDuringScaleOut,estimatedBacklogAfterScaleOut:backlogAfterScaleOut,
    state,explanation,assumptions
  };
}
export const formatPercent=(v:number)=>`${Math.round(v*100)}%`;
