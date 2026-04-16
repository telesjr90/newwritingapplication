# Document Reconciliation Note

## Purpose

This note reconciles stale and mixed-planning analysis documents with the current winning-source posture so they cannot steer implementation implicitly.

Use it to:

- preserve older enablement and planning documents as historical context only
- identify which current docs now win when earlier planning claims conflict
- keep future execution anchored to the active control package and current repo truth

This note does not rewrite history. It records how the older packet must now be interpreted operationally.

## Current Winning-Source Hierarchy

Use the following ranked order when documents disagree:

| Rank | Source | Current role |
| --- | --- | --- |
| 1 | current committed code and verified runtime behavior | final truth for actual behavior |
| 2 | [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md), [RELEASE_CHECKLIST.md](../../RELEASE_CHECKLIST.md), [ACCEPTANCE_TESTS.md](../../ACCEPTANCE_TESTS.md) | shipped scope and release boundary |
| 3 | [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md), [docs/project-knowledge-contract.md](../project-knowledge-contract.md), [docs/export-path-stability.md](../export-path-stability.md), [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md) | runtime, persistence, authority, contract, and proof boundary |
| 4 | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md) | current retained route behavior and feature posture |
| 5 | [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md) | current execution posture and retained-safe Stitch status |
| 6 | [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md), [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md), [docs/execution-control/CANONICAL_VS_QUARANTINE_INVENTORY.md](./CANONICAL_VS_QUARANTINE_INVENTORY.md), [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md) | current governance, admission, sequencing, and quarantine control |
| 7 | stale or mixed-planning docs | historical or reference context only; non-controlling |

## Reconciliation Rules

- Current committed code and verified runtime behavior beat stale notes.
- Stale planning docs may inform history, but they do not control execution.
- Current execution-control artifacts interpret and operationalize the winning-source docs.
- No document may reopen deferred or blocked work by implication.
- No duplicate-family or historical code presence counts as implementation permission.
- No stale plan, scorecard, or final-report claim may be used as direct next-step authority.

## Conflict And Reconciliation Table

| Topic | Stale / conflicting source | Winning source | Current decision | Reason | Execution implication |
| --- | --- | --- | --- | --- | --- |
| next advanced-analysis slice | [ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md](../../ANALYSIS_FEATURE_ENABLEMENT_MASTER_PLAN.md) claims `D2 + ADV-001 + ADV-002` as the next implementation slice; [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md) `D-004` rollout order | [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md), [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md), [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md), [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md) | the old `D2 + ADV-001 + ADV-002` queue is no longer the active execution queue; the current next candidate is `/visualization` admission review, not direct implementation | later bounded work landed, retained-safe Stitch work closed, and the current governance package replaced the older queue as execution control | do not resume the old advanced sequence or infer a live implementation slice from the enablement master plan |
| broad advanced route completion | [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md) says all primary analysis routes score `3`; [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) says all advanced-analysis integration scores were raised to `3` | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md), [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md) | advanced-analysis is live only on `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search`; broader rollout remains blocked after `ADV-003-P5` | the current winning-source docs distinguish bounded approved advanced surfacing from broader route-family completion claims | do not treat historical completion claims as permission to open new advanced routes |
| worldbuilding advanced surfacing | [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md) `D-004` places `/worldbuilding` ahead of `/search`; [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md) marks `/worldbuilding` strong | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md), [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md) | `/worldbuilding` advanced surfacing is not currently approved or live | later winning-source docs froze broader advanced rollout and did not promote retained worldbuilding advanced surfacing | do not reopen worldbuilding advanced work through old rollout plans, matrices, or surviving code families |
| `/visualization` advanced status | [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md) treats `/visualization` as strong; [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) leaves `/visualization` at `3` | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md), [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md), [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md) | `/visualization` remains knowledge-backed only and deferred for advanced surfacing; it requires admission review before any implementation | baseline route strength is not the same thing as approved advanced surfacing | `/visualization` may be reviewed, but no coding begins from historical route scores or availability claims |
| D-011 gating rule | [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md) `D-011` says broader route surfacing may be revisited once `D2 + ADV-001 + ADV-002` are complete and duplicate-family posture is frozen | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md), [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md) | `D-011` is no longer sufficient by itself; broader advanced rollout still remains blocked after `ADV-003-P5` | the current control package imposes a stricter post-`ADV-003-P5` gate than the older decision log | do not use `D-011` alone as execution permission for `/visualization`, `/worldbuilding`, or any broader route reopen |
| search vs worldbuilding rollout order | [ANALYSIS_PRODUCT_DECISION_LOG.md](../../ANALYSIS_PRODUCT_DECISION_LOG.md) `D-004`; [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) repeat the order `analysis -> plot -> chapters -> characters -> locations -> worldbuilding -> search` | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md) | `/search` bounded advanced surfacing is implemented; `/worldbuilding` advanced surfacing remains deferred | later bounded approvals superseded the older order and current retained behavior reflects search before any worldbuilding advanced reopen | do not infer that worldbuilding is next because older planning placed it ahead of search |
| Stitch work remaining | [POST_RC_IMPLEMENTATION_MASTER_PLAN.md](../../POST_RC_IMPLEMENTATION_MASTER_PLAN.md) remains a mixed planning guide for implementation-phase work | [docs/recovery/codex-recovery-execution-plan.md](../recovery/codex-recovery-execution-plan.md), [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md) | retained-safe Stitch work is complete and there is no generic new Stitch task to open by default | the current recovery posture shows no active retained-safe Stitch candidate and no default implementation lane | do not use the mixed implementation plan as permission to start a new Stitch slice |
| route completion status | [ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md](../../ANALYSIS_FEATURE_AVAILABILITY_MATRIX.md) says all 15 slices are complete; [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) says all slices are complete | [docs/feature-testing-matrix.md](../feature-testing-matrix.md), [docs/feature-surface-map.md](../feature-surface-map.md), [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md) | route baseline completion does not mean broad advanced-route completion or implementation readiness | the older packet collapsed retained baseline completion and broader advanced readiness into a single closure story | do not admit future work from global completion claims |
| route-sweep status | [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) records `npm run test:routes` as partial because of earlier infrastructure timeouts | [RELEASE_CHECKLIST.md](../../RELEASE_CHECKLIST.md), [docs/dev-test-gate-and-startup.md](../dev-test-gate-and-startup.md), [docs/feature-testing-matrix.md](../feature-testing-matrix.md) | the current canonical proof posture treats `npm run test:routes` as part of the passing retained proof set | later release-control and proof docs supersede the older partial route-sweep note | use current proof docs when planning future verification, not the stale freeze-era sweep note |
| availability matrix alignment claim | [docs/analysis-feature-enablement-final-report.md](../analysis-feature-enablement-final-report.md) says the availability matrix is complete and all decisions are resolved | [docs/execution-control/MASTER_EXECUTION_CONTROL.md](./MASTER_EXECUTION_CONTROL.md), [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md), [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md) | the availability matrix remains a historical snapshot, not a controlling execution document | the current control package explicitly demotes it to stale or mixed-planning status | use the availability matrix for historical rationale only, never as current admission or implementation authority |

## Current Controlling Posture Summary

- retained-safe Stitch work is complete
- no broad new Stitch implementation lane is open
- advanced-analysis is currently live only on `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search`
- `/visualization` remains knowledge-backed only and deferred for advanced surfacing
- broader advanced rollout beyond the bounded six-route set is blocked after `ADV-003-P5`
- governance closure comes before implementation
- the completed `/visualization` admission review recorded `keep_deferred` and did not open direct coding

## Stale-Doc Handling Rules

- use stale docs for historical rationale only
- use stale docs for drift detection only
- do not use stale docs as direct next-step authority
- do not use stale docs to admit implementation
- do not use stale docs to broaden route scope
- do not use stale docs to reopen dormant, duplicate, or historical families

## Immediate Execution Implication

The current `/visualization` admission review and `DCC-001` decision are now complete.

The repo should follow this operational sequence next:

1. keep this reconciliation note as the non-controlling-stale-doc boundary
2. treat the completed `/visualization` admission review and `DCC-001` as the controlling outcome for that candidate
3. keep the readiness matrix and dependency/gate map aligned to the deferred decision
4. do not create a slice brief or begin implementation unless a later explicit product reopen supersedes `DCC-001`
