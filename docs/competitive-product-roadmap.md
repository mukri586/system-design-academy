# System Design Academy — Competitive Product Roadmap

**Status:** Proposed product direction  
**Benchmark reviewed:** sysdojo (learnsystem.design)  
**Decision:** Compete through a deeper end-to-end learning and engineering workflow, not by cloning another curriculum.

## 1. Executive summary

System Design Academy and sysdojo address the same broad learner problem: teaching system design through structured content and interactive experiences. sysdojo demonstrates strong breadth in dedicated simulators and interview preparation. System Design Academy already has a useful foundation in 3D architecture visualization, guided lessons, documented case studies, failure injection, and a visual playground.

The opportunity is to connect these strengths into one coherent learning loop:

**Understand → Explore → Design → Simulate → Break → Operate → Defend**

This roadmap is based on a public product-page review, not a source-code or internal-product audit of sysdojo. Feature availability and counts can change; recheck the competitor before making external claims.

## 2. Current product baseline

The repository currently describes:
- 14 core lesson topics with a unified learning path.
- Topic primers and 70 concept modules.
- React Three Fiber architecture visualizations and a reactive load-balancing simulator.
- Architecture Lab modes for Explore, Trace, Simulate, Compare, and Design.
- Failure injection and deterministic educational operational approximations.
- 14 publicly documented case studies and before/after architecture comparisons.
- A visual Architecture Playground with component placement, connections, failure toggles, workload controls, and browser-local save/restore.
- Knowledge checks and browser-local lesson completion.

Important current limitations:
- The playground graph is not topology-aware: connections do not yet determine execution or propagate traffic.
- The operational simulator is an explainable teaching approximation, not a production capacity planner or statistically validated latency model.
- Learner progress is browser-local, not synced across devices.
- Interview preparation is not yet a first-class, structured product area.

## 3. Competitive gap assessment

| Area | Current academy | Benchmark signal | Product decision |
|---|---|---|---|
| Curriculum breadth | 14 lessons, 70 concept modules | sysdojo presents a broader lesson catalogue | Expand selectively around high-value mechanisms; do not chase lesson count alone |
| Interactive labs | Shared architecture lab plus dedicated load-balancing experience | Many topic-specific simulators | Add focused simulators where interaction teaches a mechanism better than prose |
| 3D visualization | A core strength | Less central to benchmark positioning | Preserve and improve; make visuals explain state and flow, not decorate |
| Playground | Visual graph editor, simulation not topology-aware | Visual system builder | Make graph semantics real; this is a high-priority differentiator |
| Case studies | 14 public case studies and comparisons | Not a prominent differentiator in reviewed public pages | Keep and deepen with explicit constraints, decision records, failure modes, and source links |
| Interview preparation | Knowledge checks, no comprehensive bank | Benchmark advertises a large sourced question bank | Add structured prompts, rubrics, hints, and model answers |
| Operations and delivery | Some reliability concepts and delivery takeaways | Strong mechanism-level technical emphasis | Differentiate with operational readiness, rollout, incident response, and program execution |
| Progress and personalization | Browser-local progress | Sync/personalization features may be available | Defer accounts until privacy, data model, and value are clear |

## 4. Strategic positioning

**Positioning:** A hands-on system design academy that teaches engineers to reason about architecture, validate trade-offs, and operate and deliver reliable systems.

Do not compete on:
- Raw lesson count.
- Copying another site's UI, wording, diagrams, or exact simulator behavior.
- Unsupported claims that simulations predict production performance.

Compete on:
- Causal, topology-aware simulation.
- Visual explanation of distributed-system state transitions.
- Real-world design decisions grounded in public sources.
- The connection between architecture, reliability, delivery, and operations.
- Repeatable design challenges with transparent evaluation rubrics.

## 5. Prioritized roadmap

### P0 — Make the existing playground truthful and topology-aware

**Why first:** The playground is a major product promise, but its current graph does not affect simulation execution. Fixing this closes a credibility gap and creates a platform for future labs.

Scope:
1. Define a typed graph model: nodes, directed edges, ports, component configuration, health, and workload.
2. Validate graph structure: missing endpoints, cycles where unsupported, unreachable sinks, disconnected components, and invalid component combinations.
3. Define execution semantics for a deliberately small first set: Client, Gateway, Rate Limiter, Service, Cache, Queue, Worker, Database.
4. Propagate request/message rates along edges. Model fan-out, cache hit/miss, queue enqueue/dequeue, worker throughput, and database operation demand.
5. Make node failure and edge removal affect reachable paths and downstream load.
6. Show an execution trace and explain why a request was accepted, rejected, queued, served, or failed.
7. Keep assumptions visible and deterministic. Label outputs as teaching estimates.

Acceptance criteria:
- Changing an edge changes the modeled path and downstream metrics.
- A disconnected database cannot serve a request path.
- A failed node affects only paths that depend on it, subject to explicitly modeled failover.
- Queue backlog grows when arrival exceeds consumer throughput and drains when capacity exceeds arrival.
- Cache hit rate changes origin/database load through the graph.
- Invalid graphs receive actionable validation messages.
- Unit tests cover routing, reachability, failure propagation, queue stability, cache behavior, and graph validation.
- UI explains every modeled assumption; no output is described as a production forecast.

### P1 — Build a reusable simulator framework and focused labs

Create a common simulator contract rather than one-off state logic in each React component.

Initial dedicated labs, in this order:
1. **Queueing and tail latency:** arrival/service rates, utilization, queue depth, p50/p95/p99 teaching model, saturation.
2. **Caching:** hit/miss, TTL, eviction, stampede, hot keys, origin protection.
3. **Database replication and sharding:** leader/follower, replication lag, read routing, shard key distribution, hot partitions.
4. **Retries and resilience:** deadlines, exponential backoff, jitter, retry budgets, idempotency, circuit breaker, bulkheads.
5. **Distributed coordination:** leases, fencing tokens, quorum, leader election, split-brain and stale-owner scenarios.
6. **Messaging and event processing:** delivery semantics, consumer lag, partitioning, ordering, poison messages, DLQ, replay.

Each lab should include:
- A clear learning objective and baseline scenario.
- 3–6 meaningful controls.
- At least three scenarios or failure injections.
- A visual state/flow representation.
- Live metrics with units and explicit assumptions.
- A guided interpretation: what changed, why, and what trade-off was introduced.
- Tests for core simulation behavior.

### P2 — Structured system design interview studio

Build an interview area around problem-solving quality rather than a large uncurated question count.

Core capabilities:
- Question catalogue grouped by domain and difficulty.
- Prompt with functional and non-functional requirements.
- Interactive requirement clarification and capacity estimation.
- Architecture canvas linked to the playground.
- Sections for APIs, data model, scaling, reliability, security, observability, and trade-offs.
- Progressive hints; do not reveal a full answer immediately.
- Worked reference solution and alternative designs.
- Evaluation rubric: requirements, decomposition, bottlenecks, data correctness, failure handling, trade-offs, communication.
- Save and revisit attempts locally in the first release.

Initial question set: 30 carefully reviewed prompts across social feed, URL shortener, notification service, file storage, chat, rate limiter, payment ledger, metrics platform, search autocomplete, and event ingestion. Expand based on learner feedback.

### P3 — Case-study and design-decision studio

Upgrade the existing 14 case studies without replacing their source-grounded narratives.

Add to each:
- Problem constraints and workload characteristics, only when supported by sources.
- Decision alternatives and why they differ.
- Failure modes and operational implications.
- Migration/rollout considerations.
- Metrics and signals to validate success.
- A short design exercise asking the learner to adapt the pattern to a new workload.

Keep a clear distinction between documented facts, conceptual teaching abstractions, and our own hypothetical scenarios. Cite public primary sources wherever possible.

### P4 — Operations and delivery simulations

Make operations and delivery a distinctive learning layer:
- SLO and error-budget trade-off simulator.
- Canary rollout and rollback decision simulator.
- Capacity planning and demand forecasting exercise (clearly labeled estimates).
- Incident command and dependency-failure tabletop exercise.
- Observability drill: infer a bottleneck from logs, metrics, and traces.
- Migration planning: dual-write, backfill, validation, cutover, rollback.
- Security and abuse scenarios: rate-limit bypass, credential leakage, privilege boundaries, replay.

This layer should connect technical choices to ownership, launch criteria, risk, and operational readiness.

### P5 — Learner progression and cloud sync

Defer authentication until there is a clear reason to persist learner data remotely.

First define:
- What progress data is collected.
- Whether notes and design artifacts are private by default.
- Retention and deletion behavior.
- Export and portability.
- Account recovery and cross-device sync.
- Threat model and access-control requirements.

Do not introduce analytics or account collection without an explicit privacy design.

## 6. Delivery sequence

| Milestone | Deliverable | Exit condition |
|---|---|---|
| M1 | Topology-aware playground foundation | Graph semantics, validation, and tests pass |
| M2 | End-to-end execution traces | Learner can see request/message path and failure cause |
| M3 | Queueing and caching labs | Two focused labs ship on shared simulator framework |
| M4 | Database and resilience labs | Replication, sharding, retry, and circuit-breaker scenarios are testable |
| M5 | Interview studio MVP | 30 prompts, hints, rubric, and reference solutions |
| M6 | Case-study studio | Existing case studies include structured decision exercises |
| M7 | Operations and delivery labs | SLO, rollout, incident, and migration exercises |
| M8 | Progress/sync decision | Privacy and product requirements approved before implementation |

## 7. Success metrics

Measure learning outcomes, not only page views.

Product engagement:
- Lesson start-to-completion rate.
- Simulator interaction rate per lesson.
- Percentage of learners completing a full design challenge.
- Repeat sessions and return rate.
- Interview prompt completion and retry rate.

Learning effectiveness:
- Pre/post knowledge-check improvement.
- Ability to identify the bottleneck in a scenario.
- Quality rubric score on design submissions.
- Correct failure-mode identification.
- Ability to explain why a trade-off was chosen.

Product quality:
- Simulator correctness test coverage.
- UI task completion across desktop, tablet, and mobile.
- Accessibility checks for keyboard and screen-reader flows.
- Performance budgets for lesson loading and 3D rendering.
- No unqualified production-performance claims.

## 8. Non-goals and guardrails

- Do not reproduce sysdojo's proprietary content, wording, visual assets, or exact lesson implementation.
- Do not claim public case studies reveal confidential internal architectures.
- Do not present deterministic teaching outputs as real-world capacity predictions.
- Do not add sign-in, cloud persistence, or tracking before a privacy and security review.
- Do not expand the curriculum faster than the quality bar for explanations, tests, and exercises can support.

## 9. Immediate next implementation milestone

Start with **P0: topology-aware Architecture Playground**.

Before UI work, produce and review:
1. Graph and component type definitions.
2. Execution semantics and supported component contracts.
3. Simulation pipeline and metric definitions.
4. Failure and recovery semantics.
5. Unit-test matrix and example scenarios.

Then implement the simulator engine independently from React and connect the UI to its typed results. This reduces UI coupling and gives every future dedicated lab a reusable foundation.
