import {describe,expect,it} from "vitest";
import {simulate} from "./simulation";
const base={lessonId:"load-balancing",requestsPerSecond:2400,failedNodes:[] as string[],cacheHitRate:.8,consumerCount:4,serviceRatePerConsumer:800,perInstanceCapacity:2500};
describe("teaching simulator",()=>{
it("distributes load across healthy instances",()=>{const r=simulate(base);expect(r.healthyInstances).toBe(3);expect(r.requestsPerInstance).toBe(800);expect(r.state).toBe("healthy");});
it("redistributes load after failure",()=>{const r=simulate({...base,failedNodes:["app-a"]});expect(r.requestsPerInstance).toBe(1200);expect(r.state).toBe("degraded");});
it("marks all failed instances unavailable",()=>expect(simulate({...base,failedNodes:["app-a","app-b","app-c"]}).state).toBe("unavailable"));
it("estimates queue growth",()=>expect(simulate({...base,lessonId:"message-queues",requestsPerSecond:5000}).estimatedQueueGrowthPerSecond).toBe(1800));
it("estimates cache origin requests",()=>expect(simulate({...base,lessonId:"caching-cdn",requestsPerSecond:1000,cacheHitRate:.9}).estimatedOriginRequestsPerSecond).toBe(100));
});
