# M8 — Progressive System Design Challenges

## Scope
M8 adds a staged challenge engine to convert passive learning into deliberate practice. The learner works through requirements, scale, architecture and resilience stages, with knowledge checks and explanations.

## Challenge set
1. URL shortener — Foundation: read/write paths, hot links, cache, alias uniqueness.
2. Notification platform — Intermediate: consent, asynchronous delivery, provider quotas, retries and isolation.
3. Payment ledger — Advanced: double-entry invariants, idempotency, outbox, reconciliation and auditability.

## Progression
- Challenges unlock sequentially after completing the preceding challenge.
- Stages unlock in order; completed stages can be revisited.
- Each stage contains two multiple-choice knowledge checks with immediate explanations.
- Progress and best score are stored in browser local storage only.
- Reset clears progress for the selected challenge.

## Quality and limitations
- Scores measure knowledge-check accuracy, not full design quality.
- Learner deliverables are written prompts, not automatically graded architecture diagrams.
- No account sync, server-side progress storage or leaderboard is introduced.
- This is a learning scaffold; real designs still require workload evidence, threat modeling and operational validation.
