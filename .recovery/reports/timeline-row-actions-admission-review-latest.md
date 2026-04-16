# Timeline Row Actions Admission Review

## Candidate ID

`STITCH-TIMELINE-ACTIONS-02`

## Date

`2026-04-16`

## Purpose

Run a new explicit admission review for timeline row actions after the prior deferred outcome and decide whether one bounded retained-safe slice can honestly be admitted now.

## Current Status

`not_implementation_ready`

At the start of this review, timeline row actions remain `deferred_product`.

The candidate is not implementation-ready until a retained-safe action model, proof plan, and bounded brief all exist.

## Why This Candidate Is Being Reviewed Now

This run explicitly reopens `STITCH-TIMELINE-ACTIONS-02` through:

- [docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md](../../docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md)

That reopen requires a fresh repo-local admission decision instead of relying on:

- the earlier retained-safe re-scope note
- the earlier deferred decision in `DCC-005`
- historical Stitch visibility alone

## User / Job Served

The candidate would serve users who want more efficient interaction with retained chronology rows, such as:

- read-only drill-down into already-known provenance
- bounded navigation to already-retained destinations
- a cleaner way to review one timeline row without changing chronology authority

That user value is only admissible if the action model stays read-only, route-bounded, and explicit.

## Canonical Owner

Any admissible slice must stay owned by:

- [src/runtime/pages/TimelinePage.tsx](../../src/runtime/pages/TimelinePage.tsx)
- [src/features/timeline/services/TimelineKnowledgeAdapter.ts](../../src/features/timeline/services/TimelineKnowledgeAdapter.ts)
- the existing canonical project-knowledge chain only

Current retained `/timeline` truth:

- the route is mounted by [src/App.tsx](../../src/App.tsx) at `/timeline`
- the route renders a read-only chronology feed
- chronology rows are derived from canonical `sceneSummaries` and `timelineSignals`
- the route does not own timeline entities, edit flows, delete flows, duplicate flows, or chapter-link persistence

## Authority Sources

- [docs/execution-control/MASTER_EXECUTION_CONTROL.md](../../docs/execution-control/MASTER_EXECUTION_CONTROL.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](../../docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](../../docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md](../../docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md)
- [.recovery/reports/stitch-timeline-actions-02-rescope-note-latest.md](./stitch-timeline-actions-02-rescope-note-latest.md)
- [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md)
- [docs/runtime-state-authority-map.md](../../docs/runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](../../docs/project-knowledge-contract.md)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)

## Dependencies And Gates

Dependencies:

- this explicit reopen note
- one chosen retained-safe action structure
- explicit retained destinations or transient inspect behavior for every allowed action
- route ownership staying read-only and knowledge-derived

Required gates before implementation readiness:

- `product_decision_required`
- `admission_review_required`
- `bounded_scope_required`
- `proof_plan_required`
- `implementation_brief_required`

## Quarantine Review

No duplicate, dormant, or historical family is allowed to become the owner here.

The candidate must stay on the current retained runtime page and its canonical knowledge adapter only.

Older timeline surfaces, dormant analysis families, and any salvage path outside the retained route remain non-canonical for this candidate.

## Scope In

Only the following are eligible for admission in this cycle:

- one single read-only row affordance on retained chronology cards
- a bounded navigational or transient inspect treatment only
- reuse of existing canonical event attribution, excerpts, and related-entity inputs only

## Scope Out / Non-Goals

- `Edit Event`
- `Duplicate`
- `Delete`
- chapter-link persistence
- timeline event CRUD
- route-local timeline persistence
- reanalysis triggers
- compare or diff behavior
- collaboration or realtime behavior
- broader advanced rollout
- worldbuilding or visualization reopen by implication
- any change to browser-storage, saved-document ingest, export, or project-knowledge authority

## Proof Plan

If a slice were admitted, the smallest likely proof surface would be:

- targeted `RuntimeTimelinePage` unit coverage
- `npm run verify:retained-pages:unit`

No proof commands are run in this governance-only review because no slice is admitted yet.

## Risks

- admitting the Stitch menu as shown would imply edit, duplicate, delete, or relationship authority the route does not own
- admitting a navigation or inspect variant without one explicit model would let ambiguous product intent choose implementation by convenience
- the current route already shows title, description, excerpt, source attribution, and related chips inline, so a weakly justified local affordance could add UI churn without clear retained value
- hidden authority expansion here would risk leaking into compare/diff, collaboration, reanalysis, or broader advanced-route reopen

## Recommendation

`keep_deferred`

Recommendation rationale:

- the retained route already satisfies its current read-only chronology job
- the current repo still does not define one explicit retained-safe row-action model with exact destinations
- the safest theoretical variants remain plausible but unresolved, which is not enough for admission

## Decision

`keep_deferred`

Decision rationale:

- current retained `/timeline` remains an honest read-only chronology surface
- surviving Stitch-visible actions still imply authority the route does not own
- no single retained-safe action structure is defined tightly enough to admit without optimism

This decision is recorded in `DCC-007`.

## Next Step

Keep the candidate deferred.

Do not create a slice brief.

Do not edit application code.

If product later wants this candidate reopened again, the next reopen must name one explicit retained-safe row-action model and explicit behavior for every allowed action before admission is reconsidered.
