import {describe,it,expect} from "vitest";
import {simulatePlayground} from "./playground-simulation";
import type {PlaygroundNode,PlaygroundEdge} from "./topology-types";
const node=(id:string,kind:PlaygroundNode["kind"],failed=false):PlaygroundNode=>({id,kind,label:id,x:0,y:0,failed});
const graph=(middle:PlaygroundNode[]=[]):{nodes:PlaygroundNode[];edges:PlaygroundEdge[]}=>{
 const nodes=[node("client","client"),...middle,node("service","service"),node("database","database")];
 const chain=nodes.map((n,i)=>i<nodes.length-1?{from:n.id,to:nodes[i+1].id}:null).filter((e):e is PlaygroundEdge=>e!==null);
 return {nodes,edges:chain};
};
describe("architecture playground simulation",()=>{
 it("propagates traffic through the connected graph",()=>{const g=graph();const r=simulatePlayground(g.nodes,{traffic:1000,quota:300,duplicateRate:0,cacheHit:0},g.edges);expect(r.valid??r.errors.length===0).toBe(true);expect(r.byNode.database.incoming).toBe(1000);});
 it("applies a rate limit on the connected request path",()=>{const g=graph([node("limit","rate-limiter")]);const r=simulatePlayground(g.nodes,{traffic:1000,quota:300,duplicateRate:0,cacheHit:0},g.edges);expect(r.accepted).toBe(300);expect(r.rejected).toBe(700);});
 it("deduplicates repeated operations on the connected path",()=>{const g=graph([node("idem","idempotency")]);const r=simulatePlayground(g.nodes,{traffic:1000,quota:1000,duplicateRate:20,cacheHit:0},g.edges);expect(r.deduplicated).toBe(200);});
 it("propagates a failed service to downstream nodes",()=>{const g=graph();const nodes=g.nodes.map(n=>n.id==="service"?{...n,failed:true}:n);const r=simulatePlayground(nodes,{traffic:1000,quota:1000,duplicateRate:0,cacheHit:0},g.edges);expect(r.byNode.database.incoming).toBe(0);});
 it("rejects invalid cyclic topologies",()=>{const g=graph();const r=simulatePlayground(g.nodes,{traffic:1000,quota:1000,duplicateRate:0,cacheHit:0},[...g.edges,{from:"database",to:"client"}]);expect(r.state).toBe("invalid");expect(r.errors[0]).toContain("Cycles");});
});
