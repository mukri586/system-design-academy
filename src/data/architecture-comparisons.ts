export type ArchitectureComparison = {
  before: { title: string; flow: string[]; summary: string; constraint: string };
  after: { title: string; flow: string[]; summary: string; tradeoff: string };
  decision: string;
};

// Conceptual teaching diagrams inspired by the cited public case studies.
// They intentionally simplify production architectures and do not claim to reproduce
// confidential internal diagrams or every historical implementation detail.
export const architectureComparisons: Record<string, ArchitectureComparison> = {
  "load-balancing": {
    before: { title: "Centralized / static routing", flow: ["Clients", "Single entry point", "Fixed app pool", "Shared database"], summary: "A simple entry point forwards requests using a relatively static view of capacity.", constraint: "A failed or overloaded instance may continue receiving work; adding app instances alone can move the bottleneck to the database." },
    after: { title: "Health-aware, adaptive distribution", flow: ["Clients", "Edge gateway", "Health + load-aware routing", "Scaled app instances", "Protected dependencies"], summary: "Traffic is distributed across ready capacity, with overload controls and gradual traffic shifting.", tradeoff: "Health signals, routing policy and autoscaling add control-plane complexity; downstream capacity still sets a limit." },
    decision: "The architectural shift is from merely spreading requests to making routing sensitive to health, capacity and downstream protection."
  },
  "replication-sharding": {
    before: { title: "Single-region data store", flow: ["Application", "Primary database", "Local storage"], summary: "One primary location owns the data and handles reads and writes.", constraint: "A regional outage or capacity ceiling affects the whole workload; distant users may see higher latency." },
    after: { title: "Partitioned data with replicated groups", flow: ["Application", "Partition / split routing", "Leader replica group", "Follower replicas across zones / regions"], summary: "Data is divided into manageable splits and replicated so placement and availability can scale with the system.", tradeoff: "Strong consistency requires coordination; replica placement, failover and hot partitions need careful operations." },
    decision: "Replication adds copies and resilience; sharding or splitting distributes data and work. They are complementary, not interchangeable."
  },
  "message-queues": {
    before: { title: "Synchronous fan-out", flow: ["User request", "Application", "Service A", "Service B", "Service C"], summary: "The request waits while downstream work is performed in sequence or fan-out.", constraint: "Slow or unavailable dependencies increase user latency and couple availability across services." },
    after: { title: "Durable event stream", flow: ["Producer", "Durable partitioned log", "Consumer group A", "Consumer group B", "Consumer group C"], summary: "Producers publish events; independent consumer groups process them at their own pace.", tradeoff: "Completion becomes asynchronous; lag, replay, duplicate delivery, ordering and schema evolution become explicit concerns." },
    decision: "Use asynchronous messaging when decoupling and buffering are valuable, and design consumers for retries and duplicate delivery."
  },
  "caching-cdn": {
    before: { title: "Origin-only delivery", flow: ["Viewer", "Long-haul network", "Origin service", "Origin storage"], summary: "Every cacheable request travels back to the origin infrastructure.", constraint: "Repeated requests consume origin capacity and may incur avoidable network latency." },
    after: { title: "Distributed edge cache", flow: ["Viewer", "Nearby ISP / edge cache", "Cache refresh path", "Origin storage"], summary: "Frequently requested content is served from a cache close to the viewer; misses and refreshes reach origin systems.", tradeoff: "Cache placement, freshness, invalidation and capacity forecasting become operational responsibilities." },
    decision: "Cache content whose freshness and privacy rules are explicit; do not treat all responses as safely shareable."
  },
  "microservices": {
    before: { title: "Growing shared codebase", flow: ["Product teams", "Shared application", "Shared release", "Shared data layer"], summary: "Many capabilities evolve within one application and deployment boundary.", constraint: "Shared code ownership and release coordination can slow independent teams as the system grows." },
    after: { title: "Domain-oriented services", flow: ["API gateway", "Domain service A", "Domain service B", "Domain-owned data"], summary: "Capabilities are split into services with clearer ownership and independent delivery paths.", tradeoff: "Network calls, distributed transactions, observability and operational overhead replace some in-process complexity." },
    decision: "Split along stable domain and ownership boundaries; independent deployability is useful only when teams can operate the distributed system."
  },
  "rate-limiting": {
    before: { title: "Uncontrolled admission", flow: ["All callers", "API endpoint", "Application pool", "Shared dependency"], summary: "Requests enter the system without a clear per-caller or per-tenant budget.", constraint: "Bursts or noisy callers can consume shared capacity and degrade service for everyone." },
    after: { title: "Policy enforcement at the edge", flow: ["Callers", "Identity / quota key", "Rate limiter", "Allowed traffic", "Application"], summary: "Requests are evaluated against a quota and burst policy before expensive work begins.", tradeoff: "Fair identity keys, distributed counter consistency, exceptions and fail-open/closed behavior require policy decisions." },
    decision: "Rate limiting is a fairness and capacity contract; specify who is limited, over what interval and what response clients should expect."
  },
  "idempotency": {
    before: { title: "Blind retry", flow: ["Client", "Payment API", "Charge operation", "Response lost"], summary: "A client cannot tell whether a timed-out operation completed and may submit it again.", constraint: "A retry can repeat a side effect and create duplicate business operations." },
    after: { title: "Durable operation identity", flow: ["Client + idempotency key", "Atomic key claim", "Business operation", "Stored result", "Safe replay response"], summary: "A stable request key identifies one logical operation and lets a retry retrieve its prior outcome.", tradeoff: "Atomic persistence, key scope, retention, concurrent requests and reconciliation must be designed." },
    decision: "The key must be tied to the business operation, not merely the network request; ambiguous outcomes still need reconciliation."
  },
  "retries-backoff": {
    before: { title: "Immediate repeated attempts", flow: ["Caller", "Slow dependency", "Retry now", "More concurrent load"], summary: "Many callers retry immediately after a transient error or timeout.", constraint: "Synchronized retries amplify load precisely when the dependency has the least spare capacity." },
    after: { title: "Bounded retry budget", flow: ["Caller deadline", "Error classification", "Backoff + jitter", "Limited retry", "Dependency"], summary: "Only eligible failures are retried within a deadline, with randomized spacing and capped attempts.", tradeoff: "Recovery may take longer; the system needs clear non-retryable errors and one layer responsible for retries." },
    decision: "Retries are extra traffic. Budget them against the end-to-end deadline and protect non-idempotent operations."
  },
  "circuit-breakers": {
    before: { title: "Calls continue during outage", flow: ["Gateway", "Application threads", "Failing dependency", "Timeouts accumulate"], summary: "Requests continue to wait on an unhealthy downstream service.", constraint: "Threads and connections are consumed; unrelated requests can be affected by the dependency failure." },
    after: { title: "Isolated dependency path", flow: ["Gateway", "Bulkhead", "Circuit breaker", "Healthy dependency / safe fallback"], summary: "A breaker stops repeated calls after a failure threshold and probes recovery after a cooldown.", tradeoff: "Thresholds, half-open probes and fallback semantics can cause false opens or hide important failures if poorly chosen." },
    decision: "Use breakers with timeouts and isolation; only return a fallback when it preserves the product's correctness."
  },
  "distributed-locks": {
    before: { title: "Uncoordinated workers", flow: ["Worker A", "Shared job / resource", "Worker B"], summary: "Multiple workers may attempt the same critical operation without shared ownership.", constraint: "Duplicate work and conflicting writes can occur; a local mutex cannot coordinate separate processes." },
    after: { title: "Lease + fencing", flow: ["Workers", "Coordination service", "Lease owner", "Fencing token", "Protected resource"], summary: "A coordinator grants time-bounded ownership; the resource rejects writes from stale owners using monotonically increasing fencing tokens.", tradeoff: "The coordinator becomes a dependency and every protected write must enforce fencing or an equivalent conditional update." },
    decision: "A lock is not sufficient if an expired owner can still write. Consider database conditional updates before adding distributed coordination."
  },
  "service-discovery": {
    before: { title: "Static endpoints", flow: ["Client config", "Fixed host list", "Service instances"], summary: "Clients rely on manually maintained addresses for service instances.", constraint: "Autoscaling and instance replacement leave stale addresses and brittle failover behavior." },
    after: { title: "Registry-backed discovery", flow: ["Service instances", "Registration + health", "Service registry", "Client-side routing"], summary: "Instances register and publish health; clients discover the current endpoint set.", tradeoff: "Heartbeat delays, stale caches, registry availability and readiness semantics must be handled." },
    decision: "Discovery tells clients where instances may be; clients still need health-aware routing and safe behavior when registry data is stale."
  },
  "consistency-models": {
    before: { title: "Single authoritative copy", flow: ["Client", "Primary node", "One committed value"], summary: "A single authority provides a straightforward view of committed data.", constraint: "Availability and geographic latency can suffer when that authority is unreachable or far away." },
    after: { title: "Replicated quorum model", flow: ["Client", "Replica group", "Read / write quorum", "Conflict resolution or leader"], summary: "Multiple replicas serve a workload with explicit consistency and failure semantics.", tradeoff: "Quorum settings do not remove partitions; applications may need conflict resolution or stronger coordination for critical data." },
    decision: "Choose consistency per operation: counters and recommendations may tolerate convergence; balances and reservations often need stronger guarantees."
  },
  "observability": {
    before: { title: "Disconnected monitoring signals", flow: ["Service logs", "Separate metrics", "Manual incident search"], summary: "Teams inspect separate telemetry sources with limited request correlation.", constraint: "Finding one failing request across several services takes time and alerts may not reflect user impact." },
    after: { title: "Correlated telemetry", flow: ["Request context", "Metrics / SLOs", "Distributed traces", "Structured logs", "Actionable alert"], summary: "Metrics show aggregate health; traces connect a request path; logs provide event detail under shared context.", tradeoff: "Instrumentation, sampling, cardinality and alert quality require ongoing governance." },
    decision: "Collect signals that explain user-visible behavior and lead to a clear action, not telemetry volume for its own sake."
  },
  "authn-authz": {
    before: { title: "Implicit trust / broad credentials", flow: ["Client", "Shared credential", "Application", "Broad access"], summary: "A client may rely on a long-lived credential or treat successful sign-in as sufficient permission.", constraint: "Credentials are hard to scope and a valid identity may receive more access than intended." },
    after: { title: "Token validation + resource authorization", flow: ["User / client", "Identity provider", "Scoped access token", "API token validation", "Resource-level policy"], summary: "Identity is established separately from delegated access; APIs validate token properties and authorize each resource action.", tradeoff: "Key rotation, expiry, audience, revocation and authorization policy become critical implementation details." },
    decision: "Authentication identifies the caller; authorization evaluates the requested action on the specific resource. A valid token is not blanket permission."
  }
};
