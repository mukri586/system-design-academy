# M10 — Simulator fidelity and operational signals

## Changes
- Cache/CDN hits are counted as served traffic; only misses propagate to origin dependencies.
- Report per-node capacity and utilization, bottleneck identity, peak modeled saturation, failed components and cache-served traffic.
- Restrict the simplified graph model to one rate limiter so accepted/rejected accounting is unambiguous.
- Queue backlog uses reachable, healthy workers instead of every worker in the graph.
- Circuit-breaker evaluation is scoped to downstream dependencies of the breaker rather than unrelated failures elsewhere in the graph.
- Add regression tests for cache accounting, bottleneck/saturation, worker reachability and limiter validation.

## Interpretation
This remains a deterministic educational approximation. Capacities are illustrative request rates and are not derived from benchmarks. It does not model request distributions, service time variance, concurrency limits, database query mix, retries with timers/jitter, replication lag, network partitions, multi-region failover or real queue scheduling. Do not use it for production capacity commitments or SLO forecasts.

## Validation coverage
Regression tests assert cache hit/miss accounting, bottleneck selection, saturation reporting, single-limiter enforcement and request-flow behavior under component failure.

M10 validation is run against the rebased release branch head.
