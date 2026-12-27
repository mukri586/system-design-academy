# System Design Academy

An interactive system design learning platform for TPMs and developers. Learn by exploring architecture, tracing requests, injecting failures, and comparing design trade-offs.

## What is implemented

- Responsive light-theme learning dashboard with TPM and Developer learning tracks.
- Five interactive architecture labs: load balancing, database replication/sharding, message queues, caching/CDN, and microservices/API gateways.
- Reusable, data-driven Three.js / React Three Fiber architecture renderer.
- Animated request/event packets, selectable components, component explanations, and failure injection.
- Trace, Simulate, Compare, and Design learning modes.
- Topic-specific examples, alternatives, failure scenarios, and design prompts.
- Deterministic simulator for load distribution, instance failure, queue growth, and cache-origin traffic.
- Knowledge checks and browser-local lesson completion progress.
- Installable PWA manifest, app icon, and service worker with an offline home-shell fallback.
- Security response headers, sitemap/robots routes, and GitHub Actions validation workflow.

## Tech stack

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
