export type Track = "TPM" | "Developer";

export type Lesson = {
  id: string;
  title: string;
  category: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  tpmOutcome: string;
  developerOutcome: string;
  accent: string;
};

export const lessons: Lesson[] = [
  {
    id: "load-balancing",
    title: "Load balancing & horizontal scaling",
    category: "Scalability",
    duration: "25 min",
    level: "Beginner",
    description: "Distribute incoming traffic across healthy application instances and understand capacity planning.",
    tpmOutcome: "Reason about capacity, resilience, rollout risk, and service-level objectives.",
    developerOutcome: "Understand health checks, routing algorithms, connection handling, and autoscaling signals.",
    accent: "blue",
  },
  {
    id: "replication-sharding",
    title: "Database replication & sharding",
    category: "Data systems",
    duration: "35 min",
    level: "Intermediate",
    description: "Explore read replicas, partition keys, replication lag, and data distribution.",
    tpmOutcome: "Identify consistency decisions, migration risks, and operational dependencies.",
    developerOutcome: "Compare partition strategies, replication modes, and query patterns.",
    accent: "violet",
  },
  {
    id: "message-queues",
    title: "Message queues & event-driven systems",
    category: "Distributed systems",
    duration: "30 min",
    level: "Intermediate",
    description: "Trace asynchronous workflows and see how buffering changes system behavior.",
    tpmOutcome: "Plan ownership boundaries, delivery guarantees, and failure recovery.",
    developerOutcome: "Design consumers, retries, dead-letter queues, and idempotent handlers.",
    accent: "amber",
  },
  {
    id: "caching-cdn",
    title: "Caching & content delivery networks",
    category: "Performance",
    duration: "28 min",
    level: "Beginner",
    description: "Follow cache hits and misses from the edge to the origin and model invalidation.",
    tpmOutcome: "Evaluate latency, cost, freshness, and user experience trade-offs.",
    developerOutcome: "Choose cache keys, TTLs, invalidation strategies, and cache-control policies.",
    accent: "cyan",
  },
  {
    id: "microservices",
    title: "Microservices & API gateways",
    category: "Architecture",
    duration: "40 min",
    level: "Advanced",
    description: "Explore service boundaries, gateway responsibilities, and distributed failure modes.",
    tpmOutcome: "Coordinate dependencies, service ownership, and cross-team launch readiness.",
    developerOutcome: "Design service contracts, timeouts, versioning, and resilience patterns.",
    accent: "rose",
  },
];

export const labModes = ["Explore", "Trace", "Simulate", "Compare", "Design"] as const;
export type LabMode = (typeof labModes)[number];
