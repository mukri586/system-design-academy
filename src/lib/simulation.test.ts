import {describe,expect,it} from "vitest";
import {simulate} from "./simulation";
const base={lessonId:"load-balancing",requestsPerSecond:2400,failedNodes:[] as string[],cacheHitRate:.8,consumerCount:4,serviceRatePerConsumer:800,perInstanceCapacity:2500};
describe("teaching simulator",()=>{
it("distributes load across healthy instances",()=>{const r=simulate(base);expect(r.healthyInstances).toBe(3);expect(r.requestsPerInstance).toBe(800);expect(r.state).toBe("healthy");});
it("redistributes load after failure",()=>{const r=simulate({...base,failedNodes:["app-a"]});expect(r.requestsPerInstance).toBe(1200);expect(r.state).toBe("degraded");});
it("marks all failed instances unavailable",()=>expect(simulate({...base,failedNodes:["app-a","app-b","app-c"]}).state).toBe("unavailable"));
it("estimates queue growth",()=>expect(simulate({...base,lessonId:"message-queues",requestsPerSecond:5000}).estimatedQueueGrowthPerSecond).toBe(1800));
it("estimates cache origin requests",()=>expect(simulate({...base,lessonId:"caching-cdn",requestsPerSecond:1000,cacheHitRate:.9}).estimatedOriginRequestsPerSecond).toBe(100));
it("sends all traffic to origin when the cache fails",()=>expect(simulate({...base,lessonId:"caching-cdn",requestsPerSecond:1000,failedNodes:["cache"]}).estimatedOriginRequestsPerSecond).toBe(1000));
it("treats replica loss as degraded rather than total database outage",()=>expect(simulate({...base,lessonId:"replication-sharding",failedNodes:["replica1","replica2"]}).state).toBe("degraded"));
it("reduces consumer throughput when a worker pool fails",()=>expect(simulate({...base,lessonId:"message-queues",requestsPerSecond:3000,failedNodes:["worker-a"]}).estimatedQueueGrowthPerSecond).toBe(1400));
});
