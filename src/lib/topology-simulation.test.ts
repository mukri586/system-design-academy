import { describe, expect, it } from "vitest";
import { simulateTopology } from "./topology-simulation";
import type { PlaygroundEdge, PlaygroundNode } from "./topology-types";
const nodes:PlaygroundNode[]=[
{id:"c",kind:"client",label:"Client",x:0,y:0,failed:false},
{id:"g",kind:"gateway",label:"Gateway",x:1,y:0,failed:false},
{id:"s",kind:"service",label:"Service",x:2,y:0,failed:false},
{id:"d",kind:"database",label:"Database",x:3,y:0,failed:false},
];
const edges:PlaygroundEdge[]=[{from:"c",to:"g"},{from:"g",to:"s"},{from:"s",to:"d"}];
const input={traffic:1000,quota:800,duplicateRate:10,cacheHit:50};
describe("topology-aware playground simulation",()=>{
 it("validates required graph structure",()=>{expect(simulateTopology(nodes.slice(0,2),edges,input).valid).toBe(false);});
 it("propagates traffic along directed connections",()=>{const r=simulateTopology(nodes,edges,input);expect(r.valid).toBe(true);expect(r.byNode.s.incoming).toBe(1000);expect(r.processed).toBe(1000);});
 it("rejects cycles with an actionable error",()=>{const r=simulateTopology(nodes,[...edges,{from:"d",to:"c"}],input);expect(r.valid).toBe(false);expect(r.errors.join(" ")).toContain("Cycles");});
 it("rejects a graph with an unreachable downstream component after edge removal",()=>{const r=simulateTopology(nodes,edges.filter(e=>e.from!=="g"),input);expect(r.valid).toBe(false);expect(r.errors.join(" ")).toContain("Connect every component");});
 it("propagates node failure to downstream request flow",()=>{const failed=nodes.map(n=>n.id==="s"?{...n,failed:true}:n);const r=simulateTopology(failed,edges,input);expect(r.byNode.d.incoming).toBe(0);expect(r.state).toBe("degraded");});
 it("applies rate limits and reports rejected traffic",()=>{const graph=[nodes[0],{id:"r",kind:"rate-limiter" as const,label:"Limiter",x:1,y:1,failed:false},nodes[2],nodes[3]];const e=[{from:"c",to:"r"},{from:"r",to:"s"},{from:"s",to:"d"}];const r=simulateTopology(graph,e,input);expect(r.accepted).toBe(800);expect(r.rejected).toBe(200);});
});
