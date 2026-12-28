# System Design Academy

An interactive system design learning platform for anyone who designs, builds, or operates software systems. Learn by exploring architecture, tracing requests, injecting failures, and comparing design trade-offs.

## What is implemented

- Responsive light-theme learning dashboard with one unified learning path.
- Five interactive architecture labs: load balancing, database replication/sharding, message queues, caching/CDN, and microservices/API gateways.
- Reusable, data-driven Three.js / React Three Fiber architecture renderer.
- Animated request/event packets, selectable components, component explanations, and failure injection.
- Trace, Simulate, Compare, and Design learning modes.
- Topic-specific examples, alternatives, failure scenarios, and design prompts.
- Deterministic simulator for load distribution, instance failure, queue growth, and cache-origin traffic.
- Extended operational model for retry amplification, estimated p50/p95/p99 latency, database saturation, correlated zone failures, and autoscaling reaction-delay backlog.
- Visible model assumptions and limitations beside simulation results.
- Knowledge checks and browser-local lesson completion progress.
- Installable PWA manifest, app icon, and service worker with an offline home-shell fallback.
- Security response headers, sitemap/robots routes, and GitHub Actions validation workflow.

## Interview Simulation (M13)\n\nOpen `/interview` to practice timed system design interviews for payment ledgers, multi-channel notifications, and real-time collaboration. Each scenario includes a five-phase interview flow, realistic interviewer follow-ups, note-taking, a weighted self-assessment rubric, calibration guidance, and browser-local session history. See `docs/m13-interview-simulation-engine.md`. Scores are self-assessments, not automated interviewer grades.\n\n## Tech stack

- Next.js 15 App Router, React 19, TypeScript
- Three.js, React Three Fiber 9, Drei 10
- Vitest unit tests
- GitHub Actions: typecheck, lint, tests, and production build

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validate

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Environment

No secrets are required for the current learning prototype. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS URL when deploying to generate the production sitemap. Never commit credentials or private API keys.

## Deployment

Deploy as a Node.js Next.js application (for example, Vercel or a managed container platform). Configure the production domain and HTTPS. The current prototype does not require a database or authentication provider.

Learner progress is stored in the current browser's local storage only. It is not synced across devices and can be cleared by the learner. Authentication, cloud persistence, analytics, and cloud-backed simulation should be added only with an explicit data and security design.

## Simulation limitations

The simulator is a deterministic educational model, not a production capacity planner. It uses simplified steady-state rates and homogeneous instance assumptions. It does not model latency distributions, queueing theory, autoscaling delay, database contention, retries, correlated failures, or provider-specific behavior. Do not use its outputs as production capacity forecasts or SLO measurements.

## Security baseline

- Security headers include content-type sniffing protection, frame denial, referrer policy, and a restrictive permissions policy.
- No credentials, API keys, or user data are required by the current application.
- Progress remains client-side and no server-side account data is collected.
- CI validates static types, lint, unit tests, and production build on pushes and pull requests.

## Operational simulation model (next phase)

The current simulator adds an explainable, deterministic approximation for:
- Effective arrival rate after a fixed retry fraction.
- Serving-pool utilization and sustainable modeled capacity.
- Illustrative p50/p95/p99 response-time estimates using an M/M/1-style bottleneck approximation.
- Database utilization as a downstream capacity constraint; cache hit rate reduces modeled database load.
- Backlog accumulated during an autoscaling reaction delay, plus a simplified estimate after new capacity arrives.
- Correlated zone failure that removes a group of remaining modeled instances.

Important interpretation:
- Tail-latency values are teaching estimates, not statistically sampled percentiles or load-test results.
- The autoscaling model assumes an added capacity increment equal to half of the current modeled capacity after the configured delay.
- Retry behavior is represented as a fixed extra-attempt fraction. Real retry systems need timeouts, exponential backoff, jitter, budgets, and idempotency.
- Correlated failure is represented by removing half of the remaining modeled instances; real zone/region failure domains must be modeled from deployment topology.
- Database operations per request and database capacity are simplified constants. Query mix, locks, connection pools, replication lag, and storage I/O are not simulated.

## Architecture Playground

Open `/playground` to build a learner-authored service graph:
- Drag or click components from the library: clients, CDN, API gateway, rate limiter, authentication, services, circuit breakers, cache, idempotency store, queue, workers, database, and object storage.
- Reposition nodes, connect directed edges, inspect and rename components, inject failures, and remove nodes.
- Configure incoming traffic, rate-limit quota, duplicate retry share, and cache hit rate.
- Run a deterministic teaching model showing accepted and rejected requests, deduplicated operations, origin load, queue backlog, estimated response time, and failure state.
- Save the current graph to browser-local storage. No account or server-side persistence is required.

The playground simulation is intentionally a learning approximation. It does not yet infer execution order from graph topology, simulate packet-level network behavior, or produce deployment-ready infrastructure. The graph communicates intended architecture; the current model uses component presence and configured workload to illustrate selected bottlenecks and failure semantics.

## Expanded curriculum

The academy now includes additional guided labs for:
- Rate limiting and traffic shaping (token bucket, quotas, burst control).
- Idempotency and safe retries (idempotency keys, atomic claims, replay behavior).
- Retries, timeouts and backpressure (deadlines, exponential backoff, jitter, retry budgets).
- Circuit breakers and bulkheads (closed/open/half-open, isolation, fallbacks).
- Distributed locks and leases (expiry, fencing tokens, stale owners).
- Service discovery and configuration (registries, DNS caching, health propagation).
- Consistency, quorum and CAP trade-offs (strong, eventual, read-your-writes).
- Observability (logs, metrics, distributed traces, SLIs and SLOs).
- Authentication, authorization and tokens (OAuth/OIDC, scopes, issuer/audience validation, least privilege).

Each concept includes a visual architecture, real-world example, alternatives, failure modes, and a design prompt with integrated architecture, delivery, operational, and implementation learning outcomes.


## Advanced Systems and AI Infrastructure (M12)\n\nOpen `/advanced` for five advanced modules covering consensus/leader election, event streaming, multi-region architecture, vector search/RAG and agent orchestration. Each includes architecture components, failure modes, trade-offs, a design exercise and knowledge checkpoints. See `docs/m12-advanced-systems-curriculum.md`.\n\n## Learning Progress Dashboard (M11)\n\nOpen `/progress` to review curriculum completion by topic, see the next incomplete lesson, and track M8 challenge stage/score progress. It reads existing local completion data and signed-in cloud challenge progress; it does not collect behavioral analytics or page-view events. See `docs/m11-learning-progress-dashboard.md`.\n\n## Learner Accounts and Cloud Progress (M9)\n\nOpen `/account` to sign in using a Supabase email magic link and maintain a private learner profile. M8 challenge progress is synchronized to Supabase for signed-in learners and remains available locally for guests. Apply `docs/m9-supabase-migration.sql`, configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and add the account callback URL to Supabase Auth redirect settings. Never expose a service-role key. See `docs/m9-learner-accounts.md`.\n\n## Progressive System Design Challenges (M8)\n\nOpen `/challenges` for staged practice across URL shorteners, notification platforms and payment ledgers. Each challenge progresses through requirements, scale, architecture and resilience, with knowledge checks and explanations. Challenges unlock sequentially, and scores/progress are stored in browser local storage only. See `docs/m8-progressive-challenges.md`.\n\n## AI System Design Mentor (M7)

Open `/mentor` for guided coaching across requirements, scale estimates, architecture, deep dives and design review. Configure `OPENAI_API_KEY` as a server-side Vercel environment variable to enable live coaching; optionally set `OPENAI_MODEL` (defaults to `gpt-4.1-mini`). The key is never exposed to the browser. Learner notes are sent to the provider only when feedback is requested and are not stored in an academy account. See `docs/m7-ai-system-design-mentor.md` for security and deployment details.

## Advanced Design Studio (M1–M5)

Open `/studio` for the first integrated advanced-learning experience:
- Mechanism labs for queueing/tail latency, caching, database replication, and retries/resilience.
- Interview practice prompts with requirement clarification, progressive hints, learner notes, and evaluation rubrics.
- Operations tabletop scenarios for canary rollouts, database saturation, SLO/error budgets, and datastore migration.

The Architecture Playground now executes a directed acyclic request-flow graph:
- Exactly one Client source, at least one application service, and a downstream data store, queue, or object store are required.
- Directed edges propagate traffic; disconnected components and cycles are rejected with validation messages.
- Component failures stop traffic on affected paths. Rate limiters, idempotency stores, caches, queues, workers, and service/database capacity have explicit teaching semantics.
- A hop-by-hop execution trace shows incoming and outgoing request rates per component.
- Fan-out divides traffic evenly. Node capacities are fixed illustrative defaults. No network jitter, stochastic arrival process, provider-specific failover, or production query-cost model is implied.

All labs and exercises are educational prototypes. Their values are not production capacity forecasts, SLO measurements, or a substitute for workload testing.
