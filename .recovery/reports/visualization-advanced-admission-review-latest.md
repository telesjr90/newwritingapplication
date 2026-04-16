# Visualization Advanced Admission Review

## Candidate ID

`ADV-004-VIS`

## Date

`2026-04-16`

## Purpose

Review whether bounded advanced-analysis surfacing on retained `/visualization` should move from deferred status into an admitted implementation slice.

## Current Status

`not_implementation_ready`

`/visualization` remains deferred for advanced-analysis surfacing at the start of this review.

It is not implementation-ready today.

## Why This Candidate Is Being Reviewed Now

The current control package identifies `/visualization` advanced-analysis surfacing as the clearest deferred next candidate after governance closure, while still stating that it is not implementation-ready by default.

This review exists because `/visualization` is the current likely next candidate for review, not because it is already approved.

This review exists to decide whether that candidate should remain deferred or be admitted as a strictly bounded slice.

## User / Job Served

Potentially serve active-project users who want richer visual synthesis on `/visualization` without leaving the canonical retained project-knowledge path.

That potential value is not, by itself, implementation permission.

## Canonical Owner

If ever admitted, the canonical retained owner must remain:

- the retained `/visualization` route surface through `src/runtime/pages/VisualizationPage.tsx`
- the existing canonical project-knowledge chain through `useProjectKnowledge`, `ProjectKnowledgeService`, `ProjectKnowledgeRepository`, `ProjectDraftAdapter`, and the canonical analysis bridge

No route-local advanced-analysis authority or persistence may be created.

## Authority Sources

- [docs/execution-control/MASTER_EXECUTION_CONTROL.md](../../docs/execution-control/MASTER_EXECUTION_CONTROL.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](../../docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/CANONICAL_VS_QUARANTINE_INVENTORY.md](../../docs/execution-control/CANONICAL_VS_QUARANTINE_INVENTORY.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](../../docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/runtime-state-authority-map.md](../../docs/runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](../../docs/project-knowledge-contract.md)
- [docs/recovery/codex-recovery-execution-plan.md](../../docs/recovery/codex-recovery-execution-plan.md)
- [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md)

## Dependencies And Gates

Dependencies:

- stale-doc reconciliation must be complete
- dependency and gate map must exist
- duplicate-family posture must remain frozen

Bridge foundation status:

- `D2 + ADV-001 + ADV-002` are already implemented through canonical `ProjectKnowledge`
- broader retained advanced surfacing remains blocked unless a bounded reopen is explicitly admitted

Required gates before implementation readiness could ever be considered:

- `current_state_reconciled`
- `admission_review_required`
- `bounded_scope_required`
- `quarantine_review_required`
- `proof_plan_required`
- `implementation_brief_required`

## Quarantine Review

Non-canonical families that must not become interim owners:

- `src/features/analysis/components/**`
- `src/features/analysis/dramatica/**`
- `src/features/worldbuilding/analysis/**`
- `src/analysis/**`

Quarantine result:

- no salvage is authorized by this review
- no duplicate-family transfer of route, persistence, or review authority is allowed
- the candidate must stand or fall on the current canonical retained owner path only

## Scope In

If ever admitted, scope in would be limited to:

- retained `/visualization` only
- additive route-level surfacing that reads canonical normalized project knowledge already owned by the current chain
- honest absent-state behavior when canonical `advancedAnalysis` is missing or unrelated

## Scope Out / Non-Goals

- broader advanced rollout beyond `/visualization`
- worldbuilding advanced surfacing
- any new route-local advanced persistence
- raw endpoint payload mounting at the route boundary
- any second analysis authority
- reopening duplicate or dormant analysis families
- any generic new Stitch lane

## Proof Plan

If this candidate were reopened later, the smallest matching proof surface would be:

- `npm run verify:retained-pages:unit`
- `npm run test:routes`
- `npm run verify:project-knowledge`

Additional proof only if a future admitted slice explicitly makes advanced runtime verification relevant:

- `npm run verify:nlp:advanced` as optional only

## Risks

- implying broader advanced rollout beyond the bounded six-route set
- implying approved worldbuilding advanced surfacing
- leaking duplicate-family behavior into canonical route ownership
- creating route-local advanced persistence or route-local authority
- widening proof scope without a bounded slice
- reopening work from stale planning docs by implication

## Recommendation

`keep_deferred`

## Decision

`keep_deferred`

Decision rationale:

- the current winning-source posture still says `/visualization` is deferred and not implementation-ready today
- no explicit product reopen exists
- admitting now would risk implying broader advanced rollout and worldbuilding advanced surfacing before a stronger bounded case exists
- the control package defaults to conservative admission unless there is a strong bounded case with clear proof and canonical ownership

This decision is recorded in `DCC-001`.

## Next Step

No slice brief is created and no implementation begins from this candidate unless a later explicit product reopen supersedes this decision.
