export type NodeKind="client"|"gateway"|"service"|"database"|"queue"|"cache"|"cdn"|"worker"|"rate-limiter"|"idempotency"|"circuit-breaker"|"auth"|"registry"|"lock"|"observability";
export type ArchitectureNode={id:string;label:string;subtitle:string;kind:NodeKind;position:[number,number,number];description:string};
export type ArchitectureEdge={from:string;to:string;label?:string};
export type ArchitectureDefinition={id:string;title:string;summary:string;nodes:ArchitectureNode[];edges:ArchitectureEdge[];failureTargets:string[];bottleneckHint:string};
const n=(id:string,label:string,subtitle:string,kind:NodeKind,x:number,y:number,description:string):ArchitectureNode=>({id,label,subtitle,kind,position:[x,y,0],description});
export const architectures:Record<string,ArchitectureDefinition>={
"load-balancing":{id:"load-balancing",title:"Load balancing & horizontal scaling",summary:"Distribute incoming requests across healthy stateless application instances.",nodes:[
n("clients","Clients","Request sources","client",-4,0,"Browsers, mobile apps, and services initiate requests."),
n("lb","Load balancer","Health-aware routing","gateway",-1.9,0,"Routes requests to healthy instances using policies such as round robin, least connections, or weighted routing."),
n("app-a","App server A","Stateless instance","service",.5,1.35,"Processes requests without owning durable session state. Horizontal scaling adds instances."),
n("app-b","App server B","Stateless instance","service",.5,0,"A homogeneous serving instance. Its sustainable capacity depends on workload and downstream limits."),
n("app-c","App server C","Stateless instance","service",.5,-1.35,"A stateless serving instance that can be replaced or scaled independently."),
n("db","Database","Durable state","database",3.4,0,"Stores durable state and may become the bottleneck after application capacity scales.")],edges:[{from:"clients",to:"lb"},{from:"lb",to:"app-a"},{from:"lb",to:"app-b"},{from:"lb",to:"app-c"},{from:"app-a",to:"db"},{from:"app-b",to:"db"},{from:"app-c",to:"db"}],failureTargets:["app-a","app-b","app-c"],bottleneckHint:"If the database cannot sustain combined read/write load, adding app servers may increase contention rather than throughput."},
"replication-sharding":{id:"replication-sharding",title:"Database replication & sharding",summary:"Separate read capacity from write ownership, then partition data as the dataset grows.",nodes:[
n("clients","Clients","Read / write traffic","client",-4,0,"Applications issue reads and writes using stable data access contracts."),
n("router","Data router","Query routing","gateway",-1.8,0,"Routes writes to a primary and eligible reads to replicas. Shard routing uses a partition key."),
n("primary","Primary DB","Write leader","database",.6,1.25,"Accepts writes and replicates changes. A single primary simplifies write ordering but constrains write scale."),
n("replica1","Read replica 1","Read capacity","database",.6,-.15,"Serves reads subject to replication lag and consistency requirements."),
n("replica2","Read replica 2","Read capacity","database",.6,-1.5,"Adds read capacity and geographic options, with failover complexity."),
n("shard","Shard group","Partitioned data","database",3.5,0,"Partitions records by shard key. Poor keys create hot partitions and cross-shard query complexity.")],edges:[{from:"clients",to:"router"},{from:"router",to:"primary"},{from:"primary",to:"replica1"},{from:"primary",to:"replica2"},{from:"router",to:"shard"}],failureTargets:["replica1","replica2"],bottleneckHint:"Replication improves read scale, not primary write throughput. Sharding adds distribution but makes queries and resharding harder."},
"message-queues":{id:"message-queues",title:"Message queues & event-driven systems",summary:"Decouple request handling from asynchronous work using durable messages and consumers.",nodes:[
n("producer","API / producer","Accepts work","client",-4,0,"Validates a request and publishes a durable event or command."),
n("broker","Message broker","Durable queue","queue",-1.7,0,"Buffers messages, decouples producer and consumer rates, and applies delivery and retry policies."),
n("worker-a","Worker A","Consumer","worker",.8,1.1,"Consumes messages and performs idempotent work. Concurrency should respect downstream capacity."),
n("worker-b","Worker B","Consumer","worker",.8,-1.1,"Adds parallel processing capacity. Duplicate delivery must be safe to handle."),
n("store","Result store","Persistent state","database",3.6,0,"Persists outcomes and processing state. Dead-letter queues isolate poison messages.")],edges:[{from:"producer",to:"broker"},{from:"broker",to:"worker-a"},{from:"broker",to:"worker-b"},{from:"worker-a",to:"store"},{from:"worker-b",to:"store"}],failureTargets:["worker-a","worker-b"],bottleneckHint:"Queue depth grows if arrival rate exceeds consumer throughput. Monitor oldest-message age, not only queue size."},
"caching-cdn":{id:"caching-cdn",title:"Caching & content delivery networks",summary:"Serve cacheable content closer to users and reduce repeated origin work.",nodes:[
n("users","Users","Global clients","client",-4,0,"Users request static and dynamic resources from different regions."),
n("cdn","CDN edge","Edge cache","cdn",-1.9,0,"Caches eligible responses close to users. Cache keys, TTL, and invalidation determine correctness."),
n("cache","App cache","Shared cache","cache",.7,1.15,"Caches frequently accessed data to reduce database load. Eviction and stampede controls matter."),
n("origin","Origin service","Application","service",.7,-1.15,"Handles misses and non-cacheable requests and remains the source for dynamic content."),
n("db","Database","Source of truth","database",3.6,0,"Stores canonical data. Cache invalidation and stale reads must match product requirements.")],edges:[{from:"users",to:"cdn"},{from:"cdn",to:"cache"},{from:"cdn",to:"origin"},{from:"cache",to:"origin"},{from:"origin",to:"db"}],failureTargets:["cache"],bottleneckHint:"A high hit ratio reduces origin load, but stale data, stampedes, and poor cache keys can cause correctness or availability problems."},
"microservices":{id:"microservices",title:"Microservices & API gateways",summary:"Split a system into independently owned services while managing distributed interactions.",nodes:[
n("clients","Clients","Web / mobile","client",-4,0,"External clients use versioned contracts and should not know internal topology."),
n("gateway","API gateway","Edge policy","gateway",-1.9,0,"Centralizes routing, authentication enforcement, quotas, and request shaping."),
n("users","User service","Identity domain","service",.7,1.35,"Owns user-domain behavior and data. Clear ownership avoids cross-service database coupling."),
n("orders","Order service","Order domain","service",.7,0,"Owns order lifecycle and publishes domain events for downstream consumers."),
n("payments","Payment service","Payment domain","service",.7,-1.35,"Owns payment integration and idempotent state transitions. External calls need timeouts and reconciliation."),
n("events","Event bus","Async integration","queue",3.6,0,"Distributes domain events. Eventual consistency and schema evolution become explicit concerns.")],edges:[{from:"clients",to:"gateway"},{from:"gateway",to:"users"},{from:"gateway",to:"orders"},{from:"gateway",to:"payments"},{from:"orders",to:"events"},{from:"payments",to:"events"}],failureTargets:["users","orders","payments"],bottleneckHint:"Service boundaries help only with real data ownership and operational practices. Synchronous call chains amplify latency and failure."}
};
