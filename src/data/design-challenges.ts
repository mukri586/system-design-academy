export type ChallengeQuestion = { prompt: string; options: string[]; answer: number; explanation: string };
export type ChallengeStage = { id: string; title: string; brief: string; deliverable: string; questions: ChallengeQuestion[] };
export type DesignChallenge = { id: string; title: string; level: "Foundation" | "Intermediate" | "Advanced"; category: string; summary: string; objective: string; stages: ChallengeStage[] };

export const designChallenges: DesignChallenge[] = [
  {
    id: "url-shortener", title: "Build a URL shortener", level: "Foundation", category: "API design",
    summary: "Design a read-heavy service that creates short links and redirects users reliably.",
    objective: "Separate the write and redirect paths, choose a collision-safe identifier strategy, and protect hot links with caching.",
    stages: [
      { id: "requirements", title: "Clarify the problem", brief: "Product wants shareable short links. Traffic is expected to be read-heavy, and some links may expire.", deliverable: "Write down core user actions, link lifecycle, abuse controls, and availability/latency expectations.", questions: [
        { prompt: "Which requirement most directly changes the data model?", options: ["The landing page uses a blue theme", "Links can expire and custom aliases can be reserved", "The team prefers TypeScript", "The logo should be animated"], answer: 1, explanation: "Expiry and alias reservation affect uniqueness, lifecycle state, indexing and cleanup. UI styling and implementation preference do not shape the core model." },
        { prompt: "What is the best first step before choosing a database?", options: ["Pick the most popular database", "Clarify traffic mix, consistency needs, expiry and alias rules", "Start with ten microservices", "Assume all links have identical traffic"], answer: 1, explanation: "Requirements and access patterns should drive storage and indexing decisions, not technology popularity." }
      ]},
      { id: "scale", title: "Estimate scale", brief: "Assume 2,000 link creations/s at peak and 40,000 redirects/s, with a small fraction of links receiving most traffic.", deliverable: "Estimate read/write ratio, storage growth, hot-key risk and cache value. State your assumptions.", questions: [
        { prompt: "What is the approximate peak redirect-to-create ratio?", options: ["2:1", "10:1", "20:1", "200:1"], answer: 2, explanation: "40,000 redirects/s divided by 2,000 creates/s is 20:1. This suggests a read-optimized redirect path." },
        { prompt: "Which workload characteristic most strongly motivates caching?", options: ["Uniformly cold links", "A small number of very hot links", "No repeated reads", "A write-only workload"], answer: 1, explanation: "Skewed popularity creates hot keys. A cache can absorb repeated redirect lookups, with stampede and invalidation controls." }
      ]},
      { id: "architecture", title: "Design the architecture", brief: "Design create and redirect APIs, identifier generation, storage and cache behavior.", deliverable: "Sketch the request paths, key data fields, uniqueness strategy and cache key/TTL.", questions: [
        { prompt: "Where should a redirect cache miss go?", options: ["Directly to the browser's local storage", "To the authoritative link store, then populate cache", "To the analytics warehouse", "To a random application instance's memory only"], answer: 1, explanation: "The authoritative store resolves misses. Cache population improves subsequent reads while durable storage remains the source of truth." },
        { prompt: "How should custom aliases be protected from concurrent claims?", options: ["Check availability only in the UI", "Use a unique constraint or atomic conditional write", "Generate aliases from current time only", "Allow duplicates and pick one at random"], answer: 1, explanation: "A database uniqueness invariant or atomic claim prevents race conditions across concurrent writers." }
      ]},
      { id: "resilience", title: "Handle failures", brief: "A popular link goes viral while the cache cluster is partially unavailable.", deliverable: "Describe overload protection, cache failure behavior, abuse controls and observability.", questions: [
        { prompt: "What is a sensible response to cache failure?", options: ["Let every request hit the database without limits", "Use bounded fallback, origin protection and load shedding", "Return random destinations", "Disable all writes permanently"], answer: 1, explanation: "Unbounded cache bypass can overwhelm the origin. Bound concurrency, protect hot keys and shed excess load where needed." },
        { prompt: "Which metric best exposes redirect user impact?", options: ["Number of CSS files", "Redirect success rate and p95/p99 latency", "Developer laptop CPU", "Number of code comments"], answer: 1, explanation: "Success rate and tail latency directly reflect redirect experience and service health." }
      ]}
    ]
  },
  {
    id: "notification-platform", title: "Design a notification platform", level: "Intermediate", category: "Distributed systems",
    summary: "Deliver email, push and SMS while handling preferences, retries and provider failures.",
    objective: "Build an asynchronous pipeline with consent checks, idempotent delivery and provider isolation.",
    stages: [
      { id: "requirements", title: "Define guarantees", brief: "Product teams submit notifications with priority, channel preferences and delivery deadlines.", deliverable: "Define consent, ordering, delivery semantics, priority and retention requirements.", questions: [
        { prompt: "Where should channel consent be enforced?", options: ["Only in the mobile UI", "In the trusted server-side delivery path before dispatch", "After sending the message", "Only in analytics"], answer: 1, explanation: "Enforce current consent and preferences in a trusted backend path immediately before dispatch." },
        { prompt: "What is a realistic delivery guarantee for external providers?", options: ["Exactly once end-to-end is always guaranteed", "At-least-once attempts with idempotency and duplicate-aware handling", "No retries under any condition", "Guaranteed delivery regardless of provider outages"], answer: 1, explanation: "External delivery has ambiguous timeouts and provider limits. Design duplicate-aware attempts and reconcile provider receipts." }
      ]},
      { id: "scale", title: "Model the workload", brief: "Traffic has predictable daily peaks and sudden campaign bursts. Providers impose different rate limits.", deliverable: "Estimate queue partitions, consumer concurrency, provider quotas and backlog recovery time.", questions: [
        { prompt: "What is a useful partitioning key for preserving per-recipient ordering?", options: ["Random UUID per message", "Recipient or conversation identity", "Current CPU temperature", "One global partition for all traffic"], answer: 1, explanation: "A stable recipient key can preserve local ordering while allowing parallelism across recipients." },
        { prompt: "A provider quota is reached. What should happen?", options: ["Retry immediately in a tight loop", "Apply provider-specific throttling and delayed retry with jitter", "Drop all queued notifications", "Increase concurrency without limit"], answer: 1, explanation: "Respect provider limits, use scheduled retries and jitter, and isolate the affected provider from other channels." }
      ]},
      { id: "architecture", title: "Build the pipeline", brief: "Separate ingestion from channel delivery and support templates, preferences and receipts.", deliverable: "Describe API, durable queue, preference store, workers, provider adapters and delivery state.", questions: [
        { prompt: "Why place a durable queue between ingestion and delivery workers?", options: ["To hide all failures", "To absorb bursts and decouple producer availability from provider throughput", "To make messages exactly once", "To avoid tracking message state"], answer: 1, explanation: "A queue buffers bursts and separates request acceptance from slower external provider delivery." },
        { prompt: "What makes a retry safe?", options: ["A fresh random payload each time", "A stable idempotency identity and durable attempt state", "No record of previous attempts", "A new recipient on each retry"], answer: 1, explanation: "Stable identity and durable state allow duplicate attempts to be recognized and reconciled." }
      ]},
      { id: "resilience", title: "Operate the system", brief: "One SMS provider is failing while email and push are healthy.", deliverable: "Design isolation, retry budgets, dead-letter handling and operational dashboards.", questions: [
        { prompt: "How should the failure be contained?", options: ["Pause every notification channel", "Use per-provider bulkheads, circuit breakers and bounded retry queues", "Replay the entire queue continuously", "Route SMS to the email provider"], answer: 1, explanation: "Isolate the failing provider so its outage does not consume resources for healthy channels." },
        { prompt: "Which signal best reveals a growing delivery backlog?", options: ["Queue age and oldest-message age", "Number of UI buttons", "Git commit count", "Average worker process uptime alone"], answer: 0, explanation: "Queue depth and age show both backlog volume and how long users have been waiting." }
      ]}
    ]
  },
  {
    id: "payment-ledger", title: "Design a payment ledger", level: "Advanced", category: "Data correctness",
    summary: "Record money movement with auditability, safe retries and reconciliation.",
    objective: "Preserve financial invariants through atomic ledger posting, idempotency and recovery workflows.",
    stages: [
      { id: "requirements", title: "Define invariants", brief: "A payment workflow may time out after a provider has accepted a charge.", deliverable: "Define balance correctness, auditability, duplicate prevention and reconciliation requirements.", questions: [
        { prompt: "Which ledger invariant is fundamental?", options: ["Every entry must be editable in place", "Each posted transaction balances debits and credits", "Balances may silently drift", "Only successful HTTP responses are recorded"], answer: 1, explanation: "A double-entry ledger requires balanced postings and immutable audit history." },
        { prompt: "What should a timeout after provider acceptance trigger?", options: ["Blindly create another charge", "Resolve ambiguous outcome through idempotent lookup/reconciliation", "Delete the payment record", "Assume the charge failed"], answer: 1, explanation: "Timeouts are ambiguous. Query by stable provider/idempotency identity and reconcile before retrying a financial side effect." }
      ]},
      { id: "scale", title: "Estimate and partition", brief: "The platform has high write correctness requirements and read-heavy balance queries.", deliverable: "Estimate write/read patterns, partition boundaries and reconciliation throughput.", questions: [
        { prompt: "Which partitioning choice deserves special scrutiny?", options: ["Partition by a key that preserves required account-level transaction ordering", "Randomly split the debit and credit legs", "Use current wall-clock second as the only key", "Store all records only in application memory"], answer: 0, explanation: "Partitioning must preserve atomicity and ordering requirements for related ledger entries." },
        { prompt: "How should balance read models be treated?", options: ["As the only audit record", "As derived or reconciled projections backed by the authoritative ledger", "As mutable truth with no lineage", "As a cache that can invent entries"], answer: 1, explanation: "Projections can optimize reads, but the append-only ledger remains the auditable source of truth." }
      ]},
      { id: "architecture", title: "Design posting", brief: "Separate payment orchestration, provider adapters and ledger posting.", deliverable: "Define idempotency claim, transaction boundary, balanced posting and outbox/reconciliation flow.", questions: [
        { prompt: "Where should the idempotency claim be made?", options: ["Atomically with durable operation state before side effects", "Only in browser memory", "After all retries are exhausted", "In an unrelated analytics pipeline"], answer: 0, explanation: "An atomic durable claim prevents concurrent duplicate operations and links retries to the same logical request." },
        { prompt: "Why use an outbox for downstream ledger events?", options: ["To make database transactions unnecessary", "To atomically persist state and the intent to publish", "To guarantee consumers never fail", "To replace the ledger"], answer: 1, explanation: "The outbox closes the database-commit/message-publish gap; consumers still need idempotency." }
      ]},
      { id: "resilience", title: "Recover and reconcile", brief: "A provider response is lost and a downstream event consumer is unavailable.", deliverable: "Explain replay safety, reconciliation, audit trails and alerting.", questions: [
        { prompt: "What is the safest recovery for an ambiguous payment?", options: ["Issue a second charge with a new key", "Reconcile against provider state using the original operation identity", "Delete pending state", "Trust a client retry without checking"], answer: 1, explanation: "Preserve the original identity and resolve provider state before any new financial side effect." },
        { prompt: "What should a ledger correction look like?", options: ["Overwrite historical entries", "Append compensating entries with an auditable reason", "Edit old timestamps", "Remove the audit log"], answer: 1, explanation: "Append-only compensating entries preserve the history and make corrections traceable." }
      ]}
    ]
  }
];

export const challengeStageLabels = ["requirements", "scale", "architecture", "resilience"] as const;
