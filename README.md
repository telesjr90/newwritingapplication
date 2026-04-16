# Project Test Readiness

This repository is a migration-state local-first writing application. The current release candidate is defined by committed code plus [RELEASE_SCOPE.md](RELEASE_SCOPE.md), [ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

## Current Source Of Truth And Coordination

This repo currently uses a docs-first execution-control system. New implementation must follow the active control package and current winning-source docs, not stale planning materials.

### Current Source-Of-Truth Docs

- [RELEASE_SCOPE.md](RELEASE_SCOPE.md)
- [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)
- [ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md)
- [docs/runtime-state-authority-map.md](docs/runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](docs/project-knowledge-contract.md)
- [docs/export-path-stability.md](docs/export-path-stability.md)
- [docs/dev-test-gate-and-startup.md](docs/dev-test-gate-and-startup.md)
- [docs/feature-testing-matrix.md](docs/feature-testing-matrix.md)
- [docs/feature-surface-map.md](docs/feature-surface-map.md)
- [docs/feature-test-results.md](docs/feature-test-results.md)
- [docs/recovery/codex-recovery-execution-plan.md](docs/recovery/codex-recovery-execution-plan.md)
- [PRODUCT_COMPLETION_MASTER_PLAN.md](PRODUCT_COMPLETION_MASTER_PLAN.md)

These files define the current shipped scope, authority model, runtime and persistence rules, proof posture, and retained route behavior.

### Current Execution-Control / Coordination Docs

- [docs/execution-control/MASTER_EXECUTION_CONTROL.md](docs/execution-control/MASTER_EXECUTION_CONTROL.md)
- [docs/execution-control/DOCUMENT_RECONCILIATION_NOTE.md](docs/execution-control/DOCUMENT_RECONCILIATION_NOTE.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/CANONICAL_VS_QUARANTINE_INVENTORY.md](docs/execution-control/CANONICAL_VS_QUARANTINE_INVENTORY.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/execution-control/DECISION_AND_CHANGE_CONTROL_LOG.md](docs/execution-control/DECISION_AND_CHANGE_CONTROL_LOG.md)
- [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md)
- [docs/execution-control/NEW_CYCLE_CLOSEOUT_NOTE.md](docs/execution-control/NEW_CYCLE_CLOSEOUT_NOTE.md)
- [docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md](docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md)
- [docs/execution-control/VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md](docs/execution-control/VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md)
- [docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md](docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md)
- [docs/execution-control/REOPENED_CANDIDATES_PHASE_CLOSEOUT_NOTE.md](docs/execution-control/REOPENED_CANDIDATES_PHASE_CLOSEOUT_NOTE.md)

These files govern admission, sequencing, quarantine handling, and what may happen next.

### Historical / Non-Controlling Planning Docs

- [ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md](ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md)
- [ANALYSIS_PRODUCT_DECISION_LOG.md](ANALYSIS_PRODUCT_DECISION_LOG.md)
- [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md)
- [docs/analysis-feature-enablement-final-report.md](docs/analysis-feature-enablement-final-report.md)
- [POST_RC_IMPLEMENTATION_MASTER_PLAN.md](POST_RC_IMPLEMENTATION_MASTER_PLAN.md)

These may still be useful for historical rationale and drift detection, but they do not control current execution unless they are reconciled against the active source-of-truth docs.

### Practical Execution Rule

- no new implementation begins from stale planning docs
- no deferred or blocked item starts without admission review
- no broad new Stitch lane opens by default
- `/visualization` advanced work remains deferred unless explicitly admitted
- only one write-enabled implementation slice may be active at a time
- at the conclusion of every completed task or cycle, the active truth-source and coordination docs must be reviewed and updated to match the actual outcome
- no task is fully closed until the relevant control docs, feature/testing docs, and product-completion planning docs reflect the result

## Current Runtime Defaults

- Frontend: `npm run dev` on `http://localhost:3001`
- Node API: `npm run dev:api` on `http://localhost:3000`
- Simple NLP: `npm run dev:nlp:simple` on `http://127.0.0.1:8000`
- WebSocket: optional `npm run ws-server` on `ws://localhost:8080`

The shipped frontend surface includes live local-first routes plus tracked-safe placeholder and shell routes. Placeholder routes are valid shipped states, but they are not promoted product features. Optional service-backed surfaces such as advanced NLP, Dramatica analysis, and WebSocket liveness are not release blockers unless [RELEASE_SCOPE.md](RELEASE_SCOPE.md) explicitly promotes them.

## Prerequisites

- Node.js and npm
- Python on `PATH` if you need the NLP backend
- PowerShell for the packaged NLP setup script on Windows

## Environment

A tracked [.env.example](.env.example) documents the current runtime assumptions.

Use those values in the shell that launches each process. Do not assume every runtime auto-loads `.env` files:

- frontend terminal: `VITE_API_BASE_URL` when the frontend should call the Node API
- Node API terminal: `NLP_BACKEND_URL`
- optional frontend or websocket terminals: websocket URL vars when explicit socket wiring is needed

## Startup

### Frontend Only

```powershell
npm install
npm run dev
```

Open `http://localhost:3001`.

### Frontend + Node API + Simple NLP

One-time NLP setup:

```powershell
npm install
powershell -File .\setup_nlp_backend.ps1 -Mode simple
```

Terminal 1:

```powershell
$env:VITE_API_BASE_URL='http://localhost:3000'
npm run dev
```

Terminal 2:

```powershell
$env:NLP_BACKEND_URL='http://127.0.0.1:8000'
npm run dev:api
```

Terminal 3:

```powershell
npm run dev:nlp:simple
```

### Optional WebSocket

Terminal 4:

```powershell
npm run ws-server
```

If the frontend session needs explicit socket URLs, restart the frontend terminal with:

```powershell
$env:VITE_API_BASE_URL='http://localhost:3000'
$env:VITE_WEBSOCKET_URL='ws://localhost:8080'
$env:VITE_COLLABORATION_URL='ws://localhost:8080'
$env:VITE_ANALYSIS_WEBSOCKET_URL='ws://localhost:8080'
npm run dev
```

## Verification

- `npm run verify:default-gate`
- `npm run verify:bootstrap-runtime-closure`
- `npm run test:e2e:smoke`
- `npm run test:routes`
- `npm run verify:nlp:simple`
- `npm run verify:project-knowledge`

Use [docs/dev-test-gate-and-startup.md](docs/dev-test-gate-and-startup.md) for the authoritative gate selection, startup recipes, and manual smoke details.
