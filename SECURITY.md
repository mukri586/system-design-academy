# Security policy

## Current security posture

This repository currently contains a browser-based learning prototype. It does not implement user accounts, server-side learner records, payment processing, or privileged external API integrations.

- Do not commit credentials, API keys, access tokens, or production data.
- Keep learner progress in browser storage until a reviewed account/persistence design exists.
- Validate and constrain any future user-provided content before rendering it.
- Keep dependency updates and CI checks enabled.
- Review any future authentication, database, analytics, or AI integration for least privilege, data minimization, and explicit retention rules.

## Reporting a vulnerability

Please report suspected vulnerabilities privately to the repository owner rather than opening a public issue with exploit details. Include affected version/commit, impact, and reproducible steps. Do not include real user data or secrets.
