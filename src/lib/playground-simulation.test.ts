import {describe,it,expect} from "vitest";
import {simulatePlayground,type PlaygroundNode} from "./playground-simulation";
const node=(id:string,kind:PlaygroundNode["kind"],failed=false):PlaygroundNode=>({id,kind,label:id,x:0,y:0,failed});
describe("architecture playground simulation",()=>{
 it("applies a configured rate limit and reports rejected traffic",()=>{const r=simulatePlayground([node("limit","rate-limiter")],{traffic:1000,quota:300,duplicateRate:0,cacheHit:0});expect(r.accepted).toBe(300);expect(r.rejected).toBe(700);});
 it("deduplicates repeated operations when the idempotency store is healthy",()=>{const r=simulatePlayground([node("idem","idempotency")],{traffic:1000,quota:1000,duplicateRate:20,cacheHit:0});expect(r.deduplicated).toBe(200);expect(r.effective).toBe(800);});
 it("does not claim deduplication when the idempotency store fails",()=>{const r=simulatePlayground([node("idem","idempotency",true)],{traffic:1000,quota:1000,duplicateRate:20,cacheHit:0});expect(r.deduplicated).toBe(0);});
 it("offloads origin traffic when a cache is healthy",()=>{const r=simulatePlayground([node("cache","cache")],{traffic:1000,quota:1000,duplicateRate:0,cacheHit:50});expect(r.origin).toBe(500);});
 it("models queue backlog when worker capacity is lower than arrivals",()=>{const r=simulatePlayground([node("queue","queue"),node("worker","worker")],{traffic:1800,quota:1800,duplicateRate:0,cacheHit:0});expect(r.queueBacklog).toBe(900);expect(r.state).toBe("degraded");});
 it("opens a circuit breaker when a downstream component fails",()=>{const r=simulatePlayground([node("breaker","circuit-breaker"),node("db","database",true)],{traffic:1000,quota:1000,duplicateRate:0,cacheHit:0});expect(r.breakerOpen).toBe(true);expect(r.state).toBe("blocked");expect(r.processable).toBe(0);});
 it("fails open when the rate limiter component is unavailable",()=>{const r=simulatePlayground([node("limit","rate-limiter",true)],{traffic:1000,quota:300,duplicateRate:0,cacheHit:0});expect(r.accepted).toBe(1000);});
});
