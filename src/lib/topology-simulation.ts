import type { PlaygroundEdge, PlaygroundInputs, PlaygroundKind, PlaygroundNode } from "./topology-types";

export type NodeExecution = { incoming: number; outgoing: number; dropped: number; status: "healthy" | "failed" | "bypassed" };
export type TopologyResult = {
  valid: boolean; errors: string[]; order: string[]; byNode: Record<string, NodeExecution>;
  accepted: number; processed: number; rejected: number; deduplicated: number;
  origin: number; queueBacklog: number; capacity: number; latency: number | null;
  state: "healthy" | "degraded" | "blocked" | "invalid"; explanation: string;
};
const capacity: Partial<Record<PlaygroundKind, number>> = {
  gateway: 5000, "rate-limiter": 1200, service: 2500, cache: 7000,
  queue: 6000, worker: 900, database: 1800, auth: 3000,
  "circuit-breaker": 5000, cdn: 12000, "object-store": 2200,
};
const finite = (v: number, fallback: number) => Number.isFinite(v) ? v : fallback;

/** Deterministic DAG execution model. Each directed edge carries the upstream node's output rate. */
export function simulateTopology(nodes: PlaygroundNode[], edges: PlaygroundEdge[], input: PlaygroundInputs): TopologyResult {
  const errors: string[] = [];
  const ids = new Set(nodes.map(n => n.id));
  if (ids.size !== nodes.length) errors.push("Every component must have a unique ID.");
  for (const edge of edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) errors.push("A connection references a component that no longer exists.");
    if (edge.from === edge.to) errors.push("A component cannot connect to itself.");
  }
  const uniqueEdges = new Set(edges.map(e => e.from + ">" + e.to));
  if (uniqueEdges.size !== edges.length) errors.push("Duplicate connections are not allowed.");
  const indegree = new Map(nodes.map(n => [n.id, 0]));
  const outgoing = new Map(nodes.map(n => [n.id, [] as string[]]));
  for (const e of edges) if (ids.has(e.from) && ids.has(e.to) && e.from !== e.to) {
    outgoing.get(e.from)!.push(e.to); indegree.set(e.to, (indegree.get(e.to) ?? 0) + 1);
  }
  const queue = nodes.filter(n => indegree.get(n.id) === 0).map(n => n.id);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!; order.push(id);
    for (const next of outgoing.get(id) ?? []) {
      const degree = (indegree.get(next) ?? 0) - 1; indegree.set(next, degree);
      if (degree === 0) queue.push(next);
    }
  }
  if (order.length !== nodes.length) errors.push("Cycles are not supported yet. Break the loop or model retries as a workload input.");
  const sources = nodes.filter(n => n.kind === "client");
  if (sources.length !== 1) errors.push("Add exactly one Client as the traffic source.");
  if (!nodes.some(n => n.kind === "service")) errors.push("Add at least one Application Service.");
  if (!nodes.some(n => n.kind === "database" || n.kind === "object-store" || n.kind === "queue")) errors.push("Add a downstream data store, queue, or object store.");
  if (sources.length === 1) {
    const reachable = new Set<string>([sources[0].id]);
    const pending = [sources[0].id];
    while (pending.length) for (const next of outgoing.get(pending.shift()!) ?? []) {
      if (!reachable.has(next)) { reachable.add(next); pending.push(next); }
    }
    const unreachable = nodes.filter(n => !reachable.has(n.id));
    if (unreachable.length) errors.push("Connect every component to the Client request path or remove unused components: " + unreachable.map(n => n.label).join(", ") + ".");
  }
  if (errors.length) return { valid:false, errors, order, byNode:{}, accepted:0, processed:0, rejected:0, deduplicated:0, origin:0, queueBacklog:0, capacity:0, latency:null, state:"invalid", explanation:"Fix graph validation errors before running the simulation." };

  const byId = new Map(nodes.map(n => [n.id, n]));
  const byNode: Record<string, NodeExecution> = {};
  const arrivals = new Map(nodes.map(n => [n.id, 0]));
  const traffic = Math.max(0, finite(input.traffic, 0));
  arrivals.set(sources[0].id, traffic);
  let accepted = traffic, rejected = 0, deduplicated = 0, origin = 0, queueBacklog = 0, processed = 0;
  let bottleneckCapacity = Number.POSITIVE_INFINITY;
  let anyFailed = false;
  for (const id of order) {
    const node = byId.get(id)!;
    const incoming = arrivals.get(id) ?? 0;
    if (node.failed) {
      anyFailed = true;
      byNode[id] = { incoming, outgoing:0, dropped:incoming, status:"failed" };
      rejected += incoming;
      continue;
    }
    let output = incoming, dropped = 0, status: NodeExecution["status"] = "healthy";
    if (node.kind === "rate-limiter") {
      const quota = Math.max(0, finite(input.quota, 1200));
      output = Math.min(incoming, quota); dropped = incoming - output; rejected += dropped; accepted -= dropped;
      bottleneckCapacity = Math.min(bottleneckCapacity, quota);
    } else if (node.kind === "idempotency") {
      const duplicate = output * Math.max(0, Math.min(100, input.duplicateRate)) / 100;
      deduplicated += duplicate; output -= duplicate;
    } else if (node.kind === "cache" || node.kind === "cdn") {
      const hitRate = Math.max(0, Math.min(100, input.cacheHit)) / 100;
      const hit = output * hitRate;
      origin += output - hit;
      output = output - hit;
      status = "bypassed";
    } else if (node.kind === "queue") {
      const worker = nodes.filter(n => n.kind === "worker" && !n.failed);
      const workerCap = worker.length * (capacity.worker ?? 900);
      queueBacklog += Math.max(0, output - workerCap);
      bottleneckCapacity = Math.min(bottleneckCapacity, workerCap);
    } else if (node.kind === "worker") {
      const cap = capacity.worker ?? 900;
      output = Math.min(output, cap); bottleneckCapacity = Math.min(bottleneckCapacity, cap);
    } else if (capacity[node.kind] !== undefined) {
      const cap = capacity[node.kind]!;
      output = Math.min(output, cap); bottleneckCapacity = Math.min(bottleneckCapacity, cap);
    }
    byNode[id] = { incoming, outgoing:output, dropped, status };
    const next = outgoing.get(id) ?? [];
    if (next.length === 0 && node.kind !== "client") processed += output;
    for (const target of next) arrivals.set(target, (arrivals.get(target) ?? 0) + output / next.length);
  }
  if (origin === 0) origin = processed;
  const serviceNodes = nodes.filter(n => n.kind === "service" && !n.failed);
  const dbNodes = nodes.filter(n => n.kind === "database" && !n.failed);
  const capacityEstimate = Math.min(serviceNodes.length * 2500 || Number.POSITIVE_INFINITY, dbNodes.length * 1800 || Number.POSITIVE_INFINITY, bottleneckCapacity);
  const queueGrowth = Math.max(0, traffic - (Number.isFinite(capacityEstimate) ? capacityEstimate : traffic));
  const breaker = nodes.some(n => n.kind === "circuit-breaker" && !n.failed) && nodes.some(n => n.failed && ["service","database","worker"].includes(n.kind));
  const blocked = breaker || (nodes.some(n => n.kind === "database" && n.failed) && !nodes.some(n => n.kind === "database" && !n.failed));
  const latency = blocked ? null : Math.round(35 + nodes.length * 8 + (queueBacklog + queueGrowth) / Math.max(1, traffic) * 90);
  const state = blocked ? "blocked" : anyFailed || rejected > 0 || queueBacklog > 0 || queueGrowth > 0 ? "degraded" : "healthy";
  return { valid:true, errors:[], order, byNode, accepted:Math.max(0,accepted), processed, rejected, deduplicated, origin, queueBacklog, capacity:Number.isFinite(capacityEstimate)?capacityEstimate:0, latency, state, explanation:blocked?"A required downstream dependency is unavailable or a circuit breaker has opened.":state==="degraded"?"A component failure, rate limit, or capacity constraint is affecting the request path.":"All modeled paths are operating within the configured teaching capacity." };
}
