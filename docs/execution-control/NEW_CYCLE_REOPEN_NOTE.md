# New Cycle Reopen Note

## Date

`2026-04-16`

## Purpose

Start a new explicit admission-and-implementation cycle after governance-phase closeout for four named candidate families:

- deeper plot-analysis surfacing
- broader advanced rollout
- timeline row actions
- version-history compare/diff

This note does not reopen any candidate by default.

It reopens review only.

Implementation remains allowed only through explicit admission, a bounded slice brief, and the smallest matching proof.

## Operational Authority Used For This Cycle

Active control package:

- [MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md)
- [DOCUMENT_RECONCILIATION_NOTE.md](./DOCUMENT_RECONCILIATION_NOTE.md)
- [IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
- [CANONICAL_VS_QUARANTINE_INVENTORY.md](./CANONICAL_VS_QUARANTINE_INVENTORY.md)
- [DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
- [DECISION_AND_CHANGE_CONTROL_LOG.md](./DECISION_AND_CHANGE_CONTROL_LOG.md)
- [GOVERNANCE_PHASE_CLOSEOUT_NOTE.md](./GOVERNANCE_PHASE_CLOSEOUT_NOTE.md)

Higher-level product and runtime authority:

- [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md)
- [RELEASE_CHECKLIST.md](../../RELEASE_CHECKLIST.md)
- [ACCEPTANCE_TESTS.md](../../ACCEPTANCE_TESTS.md)
- [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](../project-knowledge-contract.md)
- [docs/export-path-stability.md](../export-path-stability.md)
- [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md)
- [docs/feature-testing-matrix.md](../feature-testing-matrix.md)
- [docs/feature-surface-map.md](../feature-surface-map.md)
- [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md)
- [PRODUCT_COMPLETION_MASTER_PLAN.md](../../PRODUCT_COMPLETION_MASTER_PLAN.md)
- [README.md](../../README.md)

Historical or mixed-planning context reviewed but not treated as implementation authority:

- [ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md](../../ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md)
- [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md)
- [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md)
- [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md)
- [POST_RC_IMPLEMENTATION_MASTER_PLAN.md](../../POST_RC_IMPLEMENTATION_MASTER_PLAN.md)

## Cycle Rules

- this is a candidate-by-candidate cycle, not a blanket reopen
- no implementation may start from stale planning docs
- no deferred or blocked candidate may begin without an explicit reopen and admission decision
- no broad new Stitch lane opens by default
- broader advanced rollout cannot reopen as one broad lane by implication
- version-history compare/diff cannot move past review until canonical compare authority is defined explicitly
- only one write-enabled implementation slice may be active at a time
- duplicate, dormant, and historical families remain non-canonical unless a separate approved salvage track names them explicitly

## Candidate Families Reopened For Review

| Candidate Family | Starting Posture | Review Scope In This Cycle | Implementation Allowed Now? |
| --- | --- | --- | --- |
| deeper plot-analysis surfacing | deferred candidate after `ADV-003-P1` | assess whether retained `/plot` can support a tighter route-bounded reuse slice beyond `Advanced Plot Signals` | only if explicitly admitted |
| broader advanced rollout | blocked as a broad lane | split the lane into route-specific candidates only | no broad lane; route-specific only after review |
| timeline row actions | deferred product candidate | reopen the product decision and test whether a read-only retained action model can be defined honestly | only if explicitly admitted |
| version-history compare/diff | authority-blocked | define canonical compare authority first, then test whether admission is possible at all | not until authority exists and a later admission succeeds |

## Route-Specific Advanced Rollout Handling

The blocked broader advanced rollout lane is not reopened as a single program.

This cycle handles it through explicit route-specific candidates only:

- `/visualization` remains governed by the existing route-specific review and `DCC-001`
- `/worldbuilding` is the new route-specific candidate reviewed in this cycle because product-completion intent still references the retained route family, even though current control docs already treat the baseline route as complete

No other advanced retained route candidate is opened by implication in this note.

## Required Artifacts For This Cycle

This cycle must produce all of the following before any code starts:

- route- and candidate-specific admission reviews
- a canonical version-history compare authority note
- explicit decision-log entries for every candidate or route-candidate reviewed
- control-doc updates that reflect the reviewed posture
- a bounded slice brief only for any admitted candidate

## Execution Constraint

The only candidate allowed to become implementation-ready in this cycle is the one that clears all of the following:

- canonical owner is already present in committed code
- authority remains inside the current storage and project-knowledge contract
- the slice is route-bounded
- duplicate-family quarantine remains intact
- the smallest matching proof is clear before code starts

If a candidate does not clear those conditions, it remains deferred or blocked with a durable repo record.
