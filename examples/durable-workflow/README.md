# Durable workflow replay (P1 vertical slice)

An isolated TypeScript integration lab for Pentarch, not an installed agent feature. Two synthetic event sources map to one local ticket adapter. Signed input is verified before parsing and writes. The SQLite inbox persists approval, retry scheduling, terminal failure and audit events. No external service, token, customer data or AI call is needed.

## Run

Requires Node 22.16+ with experimental built-in SQLite and TypeScript stripping. Runtime and tests need no npm dependencies. From this directory, run

```sh
node --experimental-strip-types --test workflow.test.ts
node --experimental-strip-types demo.ts
```

For the same checks as CI, run the following from this directory. The lockfile pins the local TypeScript compiler and Node definitions. The strict check covers the workflow, tests and demo with `noUncheckedIndexedAccess` enabled.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
```

Open `demo.html` for the actual generated trace; inspect `demo-result.json` for raw evidence. The demo uses synthetic fixtures and an in-memory database; the tests use real temporary SQLite files.

## ADR: commit the effect with its state

`raw body + HMAC/timestamp → schema validation → durable inbox → local reviewer → queued → retry/completed/dead`

One transaction records the mock ticket, run transition and audit entry. An injected exception rolls all three back. A retry is persisted and can resume after reopening the database; an event ID with a different body is rejected instead of silently reused. A rejected or pending run cannot execute. The test suite covers both sources, signature/timestamp, schema, duplicate delivery, approval replay, simulated 429, permanent failure and transaction rollback.

Why SQLite? It gives an inexpensive single-machine transactional boundary without external infrastructure. A real external HTTP side effect cannot be in the same SQLite transaction: use a transactional outbox plus downstream idempotency keys and reconciliation. This prototype does not demonstrate cross-service exactly-once, a real GitHub/HTTP adapter, reviewer authentication, tenant isolation, true process-kill recovery, or a public deployment. Before wiring into Pentarch, add an authenticated reviewer boundary, explicit configuration and integration tests with existing approval code. Never expose this fixture as a production webhook.

## Review / interview

- Follow `ingest`, `decide`, `tick` and `snapshot` in that order. Why check the signature on the raw bytes?
- Why does `BEGIN IMMEDIATE` serialize competing writes, and what would a lease-based queue add?
- Explain the difference between a duplicate delivery and an ID conflict. What happens when an HTTP call succeeds but its response is lost?
- Reproduce an injected failure and inspect the audit after retry. What remains unsafe until reviewer identity and real adapters are implemented?

Candidate review pending. Do not claim real customer integrations or professional TypeScript experience from this lab alone.
