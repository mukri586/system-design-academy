export type CaseStudy = {
  organization: string;
  headline: string;
  before: string;
  change: string;
  after: string;
  lesson: string;
  tpmTakeaway: string;
  developerTakeaway: string;
  sources: { label: string; url: string }[];
  evidenceNote?: string;
};

// Original educational summaries based on public engineering publications and documentation.
// These are not endorsements or claims that one architecture fits every workload.
export const caseStudies: Record<string, CaseStudy> = {
  "load-balancing": {
    organization: "Netflix",
    headline: "Evolving the edge gateway and load-balancing strategy",
    before: "Netflix described an earlier edge-routing approach using round-robin software load balancing and filters that blacklisted servers after connection failures. At very high request rates, overload-related errors remained an important reliability concern.",
    change: "Netflix evolved its edge gateway and load-balancing approach, adding more adaptive routing and resilience mechanisms. Its Zuul gateway also supports traffic steering, concurrency protection and controlled traffic experiments.",
    after: "The published engineering work describes better control over overloaded origins, more informed routing and the ability to test capacity by gradually shifting traffic. The lesson is not that a load balancer removes bottlenecks: it makes capacity and failure handling explicit.",
    lesson: "Distribute demand only across instances that are ready, and protect downstream dependencies as well as the application tier.",
    tpmTakeaway: "Track peak-to-average traffic, healthy capacity, overload error rate, autoscaling delay and downstream saturation. Agree on canary thresholds and rollback ownership.",
    developerTakeaway: "Compare round-robin with adaptive or least-loaded routing; implement meaningful readiness checks, bounded concurrency and graceful load shedding.",
    sources: [
      { label: "Netflix TechBlog — Rethinking Netflix’s Edge Load Balancing", url: "https://netflixtechblog.com/netflix-edge-load-balancing-695308b5548c" },
      { label: "Netflix — How We Use Zuul", url: "https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix" }
    ]
  },
  "replication-sharding": {
    organization: "Google Cloud Spanner",
    headline: "Replicating and splitting data across regions",
    before: "A single database instance or a database confined to one location can become a capacity and availability constraint for a globally distributed product. Replication introduces its own challenge: keeping copies useful without silently serving stale data where freshness matters.",
    change: "Spanner organizes data into splits, replicates those splits across geographic locations and uses Paxos-based replica groups with a leader for writes. TrueTime supports externally consistent transactions across regions.",
    after: "The documented design provides geographic locality and resilience while preserving strong consistency guarantees. Those guarantees have coordination and latency costs; replicas do not make every operation free or instantaneous.",
    lesson: "Replication and sharding solve different problems: replicas provide copies and locality; partitioning distributes data and work. Consistency requirements determine which reads can use which replicas.",
    tpmTakeaway: "Make RPO/RTO, read freshness, regional failure behavior, data placement and migration strategy explicit in requirements and launch reviews.",
    developerTakeaway: "Understand leader/follower roles, quorum behavior, split boundaries, hot keys, MVCC and the latency implications of strong reads.",
    sources: [
      { label: "Google Cloud — Spanner replication", url: "https://docs.cloud.google.com/spanner/docs/replication" },
      { label: "Google Cloud — TrueTime and external consistency", url: "https://docs.cloud.google.com/spanner/docs/true-time-external-consistency" }
    ]
  },
  "message-queues": {
    organization: "LinkedIn",
    headline: "Building Kafka for high-volume activity streams",
    before: "LinkedIn needed to move large volumes of activity events to many downstream consumers. Existing messaging approaches were described as carrying overhead and scaling limitations for its workload.",
    change: "LinkedIn developed Kafka around a simple producer/consumer API, efficient network and disk handling, and a scale-out partitioned log. It could support both real-time consumers and offline pipelines.",
    after: "LinkedIn's public engineering account describes Kafka becoming a shared messaging backbone across applications and data pipelines. The architecture decouples producers from consumers, but makes retention, consumer lag and delivery semantics operational concerns.",
    lesson: "A durable event log can absorb bursts and let independent consumers progress at their own pace; it does not guarantee consumers will keep up.",
    tpmTakeaway: "Assign ownership for event schemas, retention, queue-age/lag SLOs, replay policy, dead-letter handling and producer/consumer compatibility.",
    developerTakeaway: "Design partition keys, consumer groups, idempotent processing, offset commits, replay safety and poison-message handling.",
    sources: [
      { label: "LinkedIn Engineering — Open-sourcing Kafka", url: "https://www.linkedin.com/blog/member/archive/open-source-linkedin-kafka" },
      { label: "LinkedIn Engineering — Running Kafka at Scale", url: "https://engineering.linkedin.com/kafka/running-kafka-scale" }
    ]
  },
  "caching-cdn": {
    organization: "Netflix Open Connect",
    headline: "Placing video content closer to viewers",
    before: "Delivering video to a global audience exclusively from centralized origins would send large amounts of traffic over long network paths and put pressure on upstream infrastructure.",
    change: "Netflix built Open Connect, a content-delivery system that places caching appliances within or near participating internet service provider networks. Content is refreshed from Netflix's broader infrastructure and served closer to viewers.",
    after: "Netflix's public briefing describes a distributed CDN footprint designed to improve delivery efficiency and streaming quality. The trade-offs include cache placement, content refresh, capacity planning and coordination with network providers.",
    lesson: "Caching reduces repeated origin work and network distance when content is cacheable. Freshness, invalidation and cache-key correctness remain product requirements.",
    tpmTakeaway: "Define cacheable content classes, freshness windows, purge ownership, regional coverage and origin-offload objectives.",
    developerTakeaway: "Design cache keys, TTLs, versioned assets, stale behavior, request coalescing and protection against cache stampedes.",
    sources: [
      { label: "Netflix Open Connect — Briefing Paper", url: "https://openconnect.netflix.com/Open-Connect-Briefing-Paper.pdf" }
    ]
  },
  "microservices": {
    organization: "Uber",
    headline: "Moving from a monolithic codebase toward service-oriented architecture",
    before: "Uber publicly described rapid growth in engineering activity making a single codebase increasingly difficult to change: shared code and tribal knowledge made feature work, bug fixes and technical-debt reduction harder.",
    change: "Uber described adopting a microservice-oriented approach, splitting domain capabilities into smaller, more independently owned codebases and services.",
    after: "The change created clearer domain boundaries and more independent development paths, while introducing distributed-system costs such as network dependencies, service operations and cross-service consistency.",
    lesson: "Microservices are an organizational and operational trade-off, not an automatic performance upgrade. A modular monolith can be a better starting point when boundaries or operational maturity are unclear.",
    tpmTakeaway: "Map service ownership, API contracts, dependency sequencing, migration stages, SLOs and end-to-end workflow accountability.",
    developerTakeaway: "Define bounded contexts, data ownership, compatibility contracts, tracing, timeouts and saga/compensation behavior.",
    sources: [
      { label: "Uber Engineering — Service-Oriented Architecture: Scaling the Uber Engineering Codebase", url: "https://www.uber.com/us/en/blog/service-oriented-architecture/" }
    ]
  },
  "rate-limiting": {
    organization: "Cloudflare",
    headline: "Protecting shared services with request limits",
    before: "Public services can receive sudden bursts, abusive traffic or accidental client retry loops. Without admission controls, a small number of callers can consume capacity needed by other users.",
    change: "Cloudflare documents rate-limiting controls that evaluate request characteristics and enforce configured thresholds at the edge. This is a practical example of applying policy close to incoming traffic rather than waiting for an origin to become saturated.",
    after: "Edge enforcement can reject or mitigate excess requests before they consume deeper application resources. Limits still require tuning: overly broad keys can penalize legitimate users, and distributed counters have consistency and propagation trade-offs.",
    lesson: "Rate limits are a capacity and fairness contract. Choose the identity key, time window, burst allowance and overload response deliberately.",
    tpmTakeaway: "Define tenant fairness, quota communication, exception paths, abuse response and the customer impact of fail-open versus fail-closed behavior.",
    developerTakeaway: "Compare fixed-window, sliding-window and token-bucket algorithms; return actionable 429 responses and honor Retry-After.",
    sources: [
      { label: "Cloudflare Docs — Rate limiting rules", url: "https://developers.cloudflare.com/waf/rate-limiting-rules/" }
    ]
  },
  "idempotency": {
    organization: "Stripe",
    headline: "Making retried API operations safe",
    before: "A client can lose the response to a payment request even when the server has processed it. Retrying blindly risks creating a duplicate operation; not retrying can leave the user unsure whether the payment happened.",
    change: "Stripe's API supports idempotency keys so clients can retry a request using the same key and receive the stored result for that operation rather than creating it again.",
    after: "The documented API contract makes retry behavior safer for supported operations, while requiring callers to reuse keys correctly and understand parameter matching and key retention behavior.",
    lesson: "Exactly-once effects are not achieved by wishful transport guarantees. Build effectively-once business behavior using durable operation identity, atomic state transitions and reconciliation.",
    tpmTakeaway: "Define duplicate-charge prevention, operation lifecycle, reconciliation ownership, retention and the customer support path for ambiguous outcomes.",
    developerTakeaway: "Persist the key and result atomically with the business operation; handle concurrent duplicates, payload mismatch and in-progress requests.",
    sources: [
      { label: "Stripe Docs — Idempotent requests", url: "https://docs.stripe.com/api/idempotent_requests" }
    ]
  },
  "retries-backoff": {
    organization: "Amazon Web Services",
    headline: "Avoiding retry amplification in distributed calls",
    before: "When a dependency slows down, clients that all retry immediately or use long unbounded timeouts can add more load to the struggling service. A transient slowdown can become a cascading outage.",
    change: "Amazon's Builders' Library describes setting explicit timeouts, retrying only appropriate failures, using exponential backoff with jitter and avoiding retries at multiple layers.",
    after: "These controls reduce synchronized retry bursts and bound resource consumption. They cannot make a permanently unavailable dependency healthy; retry budgets and clear failure behavior are still required.",
    lesson: "Retries are additional traffic. Treat them as a limited reliability budget, not a default response to every error.",
    tpmTakeaway: "Align timeout budgets across service boundaries, agree which layer owns retries and monitor retry volume as an early warning signal.",
    developerTakeaway: "Use deadlines, capped exponential backoff, jitter, retryable-error classification and idempotency for retried writes.",
    sources: [
      { label: "AWS Builders' Library — Timeouts, retries, and backoff with jitter", url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/" }
    ]
  },
  "circuit-breakers": {
    organization: "Netflix",
    headline: "Using isolation and circuit-breaker patterns at the edge",
    before: "A failing downstream origin can consume gateway resources through repeated slow or failed calls. Without isolation, one dependency can affect unrelated traffic.",
    change: "Netflix's Zuul architecture documents wrapping origin calls with Hystrix to shed or prioritize traffic during problems, alongside software load balancing and real-time metrics.",
    after: "The pattern helps contain failures and preserve capacity for important requests. Breaker thresholds and fallbacks must reflect business semantics; opening a breaker is not the same as fixing the dependency.",
    lesson: "Contain blast radius with timeouts, bulkheads and circuit breakers, and degrade only where the product can safely tolerate it.",
    tpmTakeaway: "Identify critical versus optional dependencies, define degraded modes, recovery criteria, customer messaging and incident ownership.",
    developerTakeaway: "Implement bounded pools, breaker states, half-open probes, fallback contracts and metrics for rejected calls.",
    sources: [
      { label: "Netflix — How We Use Zuul", url: "https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix" },
      { label: "Netflix TechBlog — Open-sourcing Zuul 2", url: "https://netflixtechblog.com/open-sourcing-zuul-2-82ea476cb2b3" }
    ]
  },
  "distributed-locks": {
    organization: "Google",
    headline: "Designing Chubby as a reliable distributed lock service",
    before: "Large distributed systems need coordination primitives for tasks such as leader election and shared configuration. Ad hoc locks built on unreliable assumptions can fail under process pauses, network partitions or machine failures.",
    change: "Google described Chubby, a coarse-grained lock service with reliable storage semantics for loosely coupled distributed systems. The published paper emphasizes availability and reliability over high-throughput locking.",
    after: "Chubby provided a shared coordination service used by distributed applications, but the paper also documents real-world design and operational lessons. A lock service itself becomes a critical dependency and must be used with care.",
    lesson: "Prefer the simplest coordination mechanism that meets the requirement. A lock alone may not prevent a stale former owner from writing; fencing or conditional writes can be necessary.",
    tpmTakeaway: "Clarify the protected resource, lock ownership, expiry, failure recovery, contention SLO and whether coordination is truly required.",
    developerTakeaway: "Understand leases, session expiry, fencing tokens, consensus-backed coordination and compare with optimistic concurrency.",
    sources: [
      { label: "USENIX OSDI — The Chubby lock service for loosely-coupled distributed systems", url: "https://www.usenix.org/legacy/event/osdi06/tech/full_papers/burrows/burrows_html/" }
    ]
  },
  "service-discovery": {
    organization: "Netflix",
    headline: "Using Eureka to discover changing service instances",
    before: "In a cloud environment, service instances are created, replaced and scaled dynamically. Static host lists become stale and make client-side failover and load balancing brittle.",
    change: "Netflix open-sourced Eureka, a service registry and client used for discovery, load balancing and failover of mid-tier services in its AWS environment.",
    after: "Services can register and discover changing instances through a shared registry model. The approach introduces health propagation, registry availability, caching and stale-registration concerns.",
    lesson: "Discovery is a control-plane capability: it tells clients where instances may be found, but clients still need health-aware routing and sensible behavior when registry data is stale.",
    tpmTakeaway: "Include registration readiness, endpoint lifecycle, discovery failure behavior and ownership in deployment and migration plans.",
    developerTakeaway: "Design heartbeat/lease semantics, TTLs, health checks, client caches, DNS behavior and graceful handling of empty endpoint sets.",
    sources: [
      { label: "Netflix — Eureka repository and architecture overview", url: "https://github.com/Netflix/eureka" }
    ]
  },
  "consistency-models": {
    organization: "Amazon Dynamo",
    headline: "Trading consistency and availability for always-on shopping services",
    before: "Amazon's Dynamo paper describes the challenge of keeping customer-facing services available in the presence of failures, especially when strict consistency can make requests unavailable during partitions.",
    change: "Dynamo used a decentralized key-value architecture with techniques including object versioning, replication, quorum-like reads/writes and conflict resolution to favor availability for appropriate workloads.",
    after: "The paper presents a highly available storage design and explains how applications reconcile concurrent versions. This model is not appropriate for every data type: financial balances or inventory reservations may require stronger coordination.",
    lesson: "CAP is about behavior during network partitions, not a permanent choice between consistency and availability. Pick consistency per business operation.",
    tpmTakeaway: "Classify data by correctness needs, stale-read tolerance, conflict cost and user-visible recovery behavior before selecting a storage model.",
    developerTakeaway: "Reason about N/R/W parameters, version vectors, conflict resolution, read repair and the semantics of quorum under failures.",
    sources: [
      { label: "Amazon — Dynamo: Amazon’s Highly Available Key-value Store (PDF)", url: "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf" }
    ]
  },
  "observability": {
    organization: "Google SRE",
    headline: "Moving monitoring toward actionable signals",
    before: "Google's SRE book describes how noisy alerts and poorly chosen indicators can overwhelm on-call engineers, hide user-impacting issues and consume time in repeated triage.",
    change: "Google's published SRE guidance emphasizes latency, traffic, errors and saturation, combining black-box symptoms with white-box telemetry and keeping paging rules actionable.",
    after: "The approach gives teams a clearer service-health model and better incident diagnosis. It is guidance rather than a single product migration; teams still need instrumentation, ownership and alert tuning.",
    lesson: "Observability is not collecting every metric. It is making important system behavior explainable and directing attention to actionable user impact.",
    tpmTakeaway: "Tie dashboards and alerts to SLOs, incident actions, service ownership and launch readiness; review alert noise and gaps regularly.",
    developerTakeaway: "Instrument request boundaries, propagate trace context, use structured logs and control metric cardinality.",
    sources: [
      { label: "Google SRE Book — Monitoring Distributed Systems", url: "https://sre.google/sre-book/monitoring-distributed-systems/" },
      { label: "OpenTelemetry — What is OpenTelemetry?", url: "https://opentelemetry.io/docs/what-is-opentelemetry/" }
    ]
  },
  "authn-authz": {
    organization: "OAuth 2.0 / OpenID Connect ecosystem",
    headline: "Separating user authentication from API authorization",
    before: "As applications expose APIs to browser, mobile and third-party clients, a shared password or implicit trust in a logged-in session is insufficient for delegated access and service-to-service boundaries.",
    change: "The OAuth 2.0 framework standardizes delegated authorization using access tokens, while OpenID Connect adds an identity layer. Resource servers validate tokens and enforce scopes and resource permissions.",
    after: "Applications can grant limited access without sharing a user's password with every client. Token theft, incorrect audience checks, excessive scopes and weak revocation strategies remain significant risks.",
    lesson: "Authentication answers who the caller is; authorization answers what that caller may do on this resource. A valid token is not blanket permission.",
    tpmTakeaway: "Track identity-provider dependencies, scopes, tenant boundaries, key rotation, revocation and security review as launch requirements.",
    developerTakeaway: "Validate issuer, audience, signature and expiry; enforce resource-level authorization and use least-privilege scopes.",
    sources: [
      { label: "OpenID Foundation — OpenID Connect specifications", url: "https://openid.net/developers/specs/" },
      { label: "IETF RFC 6750 — OAuth 2.0 Bearer Token Usage", url: "https://www.rfc-editor.org/rfc/rfc6750" }
    ]
  }
};
