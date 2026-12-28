import { simulateTopology } from "./topology-simulation";
import type { PlaygroundEdge, PlaygroundInputs, PlaygroundNode } from "./topology-types";
export type PlaygroundResult = { accepted:number; effective:number; processable:number; rejected:number; deduplicated:number; origin:number; queueBacklog:number; latency:number|null; state:"healthy"|"degraded"|"blocked"|"invalid"; breakerOpen:boolean; active:number; total:number; capacity:number; errors:string[]; byNode:Record<string,{incoming:number;outgoing:number;dropped:number;status:string}>; explanation:string };
/** Executes the learner-authored directed graph; graph edges determine request propagation. */
export function simulatePlayground(nodes:PlaygroundNode[], input:PlaygroundInputs, edges:PlaygroundEdge[]=[]):PlaygroundResult {
 const result=simulateTopology(nodes,edges,input);
 return {accepted:result.accepted,effective:result.accepted-result.deduplicated,processable:result.processed,rejected:result.rejected,deduplicated:result.deduplicated,origin:result.origin,queueBacklog:result.queueBacklog,latency:result.latency,state:result.state,breakerOpen:result.state==="blocked",active:nodes.filter(n=>!n.failed).length,total:nodes.length,capacity:result.capacity,errors:result.errors,byNode:result.byNode,explanation:result.explanation};
}
