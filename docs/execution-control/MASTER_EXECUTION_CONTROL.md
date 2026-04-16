# Master Execution Control

## Purpose

This document is the top-level execution-control guide for the current repository state.

Use it to:

- keep implementation aligned to current canonical authority
- prevent stale planning documents from reopening deferred or historical work implicitly
- require admission, bounded scope, and matching proof before any new implementation slice starts
- preserve the repo's governance-first posture while execution-control docs are established

## Scope

This document governs:

- admission and sequencing for future implementation slices
- the interpretation of current retained-safe Stitch posture
- the interpretation of advanced-analysis scope after `ADV-003-P5`
- execution handling for deferred, blocked, quarantined, and historical-only families
- proof expectations for any future admitted slice

This document does not expand product scope. It records the current execution posture already supported by the winning-source docs and current committed code.

## Precedence And Winning Sources

Use the following hierarchy when deciding what is true, what is allowed, and what may execute next.

| Rank | Source | Controls |
| --- | --- | --- |
| 1 | Current committed code and verified runtime behavior | Actual behavior and final conflict resolution when docs drift |
| 2 | [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md), [RELEASE_CHECKLIST.md](../../RELEASE_CHECKLIST.md), [ACCEPTANCE_TESTS.md](../../ACCEPTANCE_TESTS.md) | Shipped scope, release blockers, acceptance boundaries |
| 3 | [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md), [docs/project-knowledge-contract.md](../project-knowledge-contract.md), [docs/export-path-stability.md](../export-path-stability.md), [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md) | Runtime, persistence, ingestion, export, and proof authority |
| 4 | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md) | Current retained surface, implemented route posture, and proof mapping |
| 5 | [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md) | Current execution posture, deferred-lane protection, retained-safe Stitch completion state |
| 6 | `docs/execution-control/*` | Current execution control derived from the winning sources above |
| 7 | `ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md`, `ANALYSIS_PRODUCT_DECISION_LOG.md`, `ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md`, [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md), `POST_RC_IMPLEMENTATION_MASTER_PLAN.md` | Historical or mixed-planning context only; not controlling until reconciled against ranks 1-6 |

### Precedence Rule

- If current code and the winning-source docs conflict, current code wins for actual behavior.
- If stale planning docs conflict with the winning-source docs, stale planning docs do not control execution.
- This document controls execution posture only insofar as it stays aligned to the higher-ranked sources.

## Current Execution Posture

The current repo posture is:

- retained-safe Stitch work is complete for its intended scope
- there is no active retained-safe Stitch implementation candidate
- no broad new Stitch implementation lane should begin by default
- authoritative persistence remains browser storage under `dramatica_projects`
- analysis and knowledge ingestion continue to use saved project documents, not the unsaved editor buffer
- export remains legacy-first through `currentProject.content`, with aggregated saved documents only as fallback
- advanced-analysis is implemented only on `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search`
- `/visualization` remains knowledge-backed only; no approved advanced-analysis slice exists there
- broader advanced-analysis rollout beyond the bounded six-route set remains blocked after `ADV-003-P5`
- no authority-dependent candidate is implementation-ready by default
- version-history compare/diff remains blocked by missing canonical compare authority
- timeline row actions remain deferred pending explicit product decision
- dormant analysis workbench families, `EmotionAnalysisPanel`, and routed collaboration revival remain historical-only or excluded lanes

## Explicit No-Go Rules

Do not do any of the following without a fresh admitted slice:

- open a broad new Stitch implementation lane
- begin advanced-analysis work on any route beyond `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search`
- begin `/visualization` advanced-analysis work by default
- treat absence of canonical code alone as permission to implement an older designed feature
- revive duplicate or dormant analysis families as interim owners
- create a second analysis authority outside the canonical project-knowledge chain
- add route-local advanced-analysis persistence
- switch analysis ingestion to the unsaved editor buffer
- migrate export away from legacy-first behavior
- treat alternate Node runtimes such as `src/api/app.ts`, `src/index.ts`, `src/services/api/server.ts`, or `server.cjs` as canonical writing-product authority
- revive routed collaboration UI or treat websocket health as evidence that collaboration has returned
- run multiple write-enabled implementation slices against this repo at the same time

## Admission Rules For Future Slices

A future slice may enter execution only if all of the following are true:

1. The candidate has a named canonical owner.
2. The candidate cites its authority source and proof source explicitly.
3. The candidate is bounded to one route, one subsystem, or one clearly-scoped governance task.
4. The candidate does not rely on stale planning docs as controlling authority.
5. The candidate does not require reopening deferred, blocked, quarantined, or historical-only work implicitly.
6. Any duplicate-family or salvage touchpoint is identified before implementation starts.
7. A smallest-matching proof plan exists using the commands recognized in [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md).
8. The candidate has been marked `admitted` in the readiness matrix.
9. A short implementation brief exists before code changes begin.

## Status Vocabulary

Use the following controlled vocabulary in execution-control artifacts.

| Status | Meaning |
| --- | --- |
| `implemented` | Already landed and not awaiting a new implementation pass |
| `implementation_ready` | Explicitly approved, bounded, and ready to brief |
| `deferred_product` | Intentionally deferred pending explicit product choice |
| `blocked_authority` | Cannot proceed because canonical authority is missing or would need expansion |
| `historical_only` | Historical context only; not an active candidate |
| `quarantine_only` | Exists only for quarantine, inventory, or salvage control; not an implementation lane |
| `governance_required` | Must be reconciled, documented, or admitted before implementation can begin |

## State Flow

Primary execution flow:

`candidate -> reconciled -> admitted -> briefed -> in_progress -> proof_pending -> complete`

Allowed non-execution exits:

- `candidate -> deferred`
- `candidate -> blocked`
- `candidate -> historical_only`
- `candidate -> quarantine`

## One-Slice-At-A-Time Rule

Only one write-enabled implementation slice may be active in this repo at a time.

Operationally, that means:

- one admitted slice
- one brief
- one implementation thread
- one proof pass matched to that slice
- one completion decision before the next slice opens

Research, reconciliation, or proof-prep work may happen in parallel only if it does not create a second write-enabled implementation lane.

## Proof Requirements

Every admitted slice must name the smallest matching proof set before implementation starts.

Recognized proof commands include:

- `npm run verify:bootstrap-runtime-closure`
- `npm run verify:default-gate`
- `npm run verify:retained-pages:unit`
- `npm run test:routes`
- `npm run test:e2e:smoke`
- `npm run verify:project-knowledge`
- `npm run verify:nlp:simple`
- `npm run verify:nlp:advanced` as optional only

Proof rules:

- use the smallest matching gate from [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md)
- passing unrelated tests is not proof
- optional advanced NLP proof does not become a default pass requirement unless a future admitted slice explicitly makes it relevant
- a slice is not complete until its proof result is recorded

## Relationship To Stale Historical Docs

The following documents are not execution authority by default:

- [ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md](../../ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md)
- [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md)
- [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md)
- [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md)
- [POST_RC_IMPLEMENTATION_MASTER_PLAN.md](../../POST_RC_IMPLEMENTATION_MASTER_PLAN.md)

Use them only for:

- historical rationale
- older task lineage
- salvage context
- drift detection

Do not use them to:

- declare new implementation lanes open
- treat `/visualization` advanced-analysis as approved
- treat broader advanced rollout as unblocked
- reopen dormant workbench, `EmotionAnalysisPanel`, or collaboration families
- overrule the current winning-source docs

## Immediate Next-Step Policy

The immediate execution priority is governance closure, not new feature work.

Execute in this order:

1. Finish the execution-control docs package.
2. Reconcile stale analysis planning docs against the winning-source posture.
3. Create the dependency-and-gate map for future admission reviews.
4. Only then consider whether any candidate can become `implementation_ready`.

No new feature or UI slice should start simply because a candidate exists in historical planning.

## Go / No-Go For New Stitch UI Work

### Current Decision

`NO-GO`

### Why

- current retained-safe Stitch work is complete
- no active retained-safe Stitch candidate remains
- deferred or authority-dependent work still requires admission review first
- no advanced route beyond the six bounded routes may begin without a fresh bounded approval
- `/visualization` advanced work remains deferred unless explicitly admitted

### Go Criteria

New Stitch UI work may begin only if all of the following are true:

- the candidate is not deferred, blocked, historical-only, or quarantine-only
- the candidate has a canonical owner and explicit authority source
- the candidate has an explicit proof source
- the candidate has passed admission review and is marked `admitted`
- the candidate does not reopen blocked advanced rollout implicitly
- the candidate does not depend on duplicate-family revival

Until then, stay in governance-first mode.
