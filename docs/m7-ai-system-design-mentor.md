# M7 — AI System Design Mentor

## Goal
Add a guided, Socratic mentor that helps learners reason about a complete system design instead of generating an unexplained architecture for them.

## Learner experience
- Choose a system prompt or bring a custom system.
- Work through five checkpoints: requirements, scale, architecture, deep dive, and review.
- Keep a learner-authored design outline and ask focused questions.
- Receive structured feedback: assessment, strengths, gaps/risks, follow-up questions, and one concrete improvement.
- Continue a short conversation within the current page session.

## Backend and security
- Server-side Next.js route at `POST /api/mentor`.
- Calls the OpenAI Chat Completions API using a server-only `OPENAI_API_KEY`.
- Model is configurable with `OPENAI_MODEL` and defaults to `gpt-4.1-mini`.
- API key is never sent to the browser or stored in source control.
- Request validation and bounded input sizes; only the last six short conversation messages are forwarded.
- A 30-second upstream timeout and generic provider error responses avoid exposing provider internals.
- Learner notes are treated as untrusted content in the mentor system instructions.
- No database, user accounts, server-side transcript storage or application analytics are introduced.

## Deployment configuration
Set `OPENAI_API_KEY` in Vercel Project Settings → Environment Variables for the intended environments. Optionally set `OPENAI_MODEL`. Redeploy after adding or changing variables. Do not put the key in a `NEXT_PUBLIC_*` variable or commit it to Git.

Without a configured key, the API returns a clear `MENTOR_NOT_CONFIGURED` response and the UI explains the setup requirement.

## Limitations and follow-up
- This release uses a single provider endpoint; provider abstraction, quotas, persistent sessions, streaming, evaluation telemetry and retrieval-grounded lesson context are future work.
- The UI keeps conversation state only for the current page session.
- Production deployments should add distributed rate limiting and abuse monitoring before opening the endpoint broadly.
- The mentor's output is educational feedback, not a correctness guarantee or a substitute for expert review.
