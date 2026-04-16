# Dependency And Gate Map

## Purpose

This document maps the dependencies, blockers, and gate conditions for non-complete work that remains after the retained-safe Stitch lane.

Use it to:

- separate governance-only work from deferred, blocked, and quarantine-only items
- show which candidates require admission review before they can ever become implementation-ready
- make the execution order explicit before any future admission review starts
- prevent stale planning docs, implied backlog items, or duplicate-family revival from becoming feature work by implication

This map does not open new scope. It records the current control posture already established by the execution-control package and the winning-source authority docs.

## How To Read The Map

| Term | Meaning |
| --- | --- |
| `dependency` | A prior artifact, decision, or state that must already exist before an item can advance |
| `gate` | A formal condition that must be satisfied before the item may change state |
| `blocker` | The current reason the item cannot advance today |
| `unblock condition` | The minimum event, decision, or artifact needed to remove the blocker |
| `admission prerequisite` | The governance condition that must be true before a candidate can be reviewed for admission |
| `implementation prerequisite` | The condition that must be true before an admitted candidate may start code work |

Operational rule:

- dependencies describe order
- gates describe allowed state changes
- blockers describe why an item is not moving now
- unblock conditions describe what must happen before the item can move again

## Gate Definitions

| Gate Type | Meaning |
| --- | --- |
| `current_state_reconciled` | Current code and the winning-source docs are aligned enough to use as execution truth |
| `governance_artifact_complete` | The required control artifact exists and is current enough to be used operationally |
| `product_decision_required` | Product must explicitly choose to reopen or pursue the item |
| `authority_expansion_required` | Canonical authority is missing and must be defined before implementation can be considered |
| `admission_review_required` | The item must go through an explicit repo-local admission review before implementation readiness is possible |
| `bounded_scope_required` | The item must be limited to one route, one subsystem, or one tightly-scoped admitted slice |
| `quarantine_review_required` | Duplicate-family or salvage touchpoints must be reviewed before any canonical owner can be named |
| `proof_plan_required` | The smallest matching proof surface must be declared before implementation starts |
| `implementation_brief_required` | An admitted item must have a bounded implementation brief before code work begins |

## Dependency-And-Gate Table

| Item ID | Item | Current State | Depends On | Required Gate | Blocker | Unblock Condition | Can Become Implementation-Ready? | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `EC-002` | stale analysis-doc reconciliation | `implemented` | `EC-001` master execution control; winning-source hierarchy; `EC-003` quarantine inventory | `current_state_reconciled`; `governance_artifact_complete` | none in current state | already complete through `DOCUMENT_RECONCILIATION_NOTE.md` | `No - governance-only` | Stale and mixed-planning analysis docs are now explicitly frozen as non-controlling context. |
| `EC-004` | dependency-and-gate map | `implemented` | `EC-001`; `EC-003` | `governance_artifact_complete` | none in current state | already complete in current state | `No - governance-only` | This artifact now exists and pairs with the reconciliation note and readiness matrix as the admission-control baseline. |
| `EC-006` | new candidate cycle reopen and admission package | `implemented` | `EC-002`; `EC-004`; current winning-source authority docs | `current_state_reconciled`; `governance_artifact_complete` | none in current state | already complete through the reopen note, new admission reviews, compare-authority note, and decision entries | `No - governance-only` | This cycle reopens only named candidates and does not grant blanket implementation permission. |
| `ADV-004-VIS-REVIEW` | `/visualization` advanced-analysis admission review | `implemented` | `EC-002`; `EC-004`; `EC-005` | `current_state_reconciled`; `admission_review_required`; `bounded_scope_required`; `quarantine_review_required`; `proof_plan_required` | none in current state | already complete through the `2026-04-16` admission review and `DCC-001` | `No - review artifact only` | The review completed and recommended `keep_deferred`; it did not admit an implementation slice. |
| `ADV-004-VIS-IMPL` | `/visualization` advanced-analysis implementation candidate | `deferred_product` | `ADV-004-VIS-REVIEW`; a future product reopen decision | `product_decision_required`; `admission_review_required`; `bounded_scope_required`; `proof_plan_required`; `implementation_brief_required` | `DCC-001` keeps the candidate deferred and no bounded slice is admitted | a later explicit product reopen supersedes `DCC-001`, a new admission review admits the candidate, the proof plan is named, and a bounded implementation brief exists | `Yes - only after a new reopen, review, decision, and brief` | Any future slice must stay inside canonical project-knowledge ownership and must not imply broader advanced rollout or worldbuilding advanced surfacing. |
| `ADV-ROLL-01` | broader advanced rollout lane split into route-specific candidates | `implemented` | `EC-006`; existing route-specific reviews | `current_state_reconciled`; `admission_review_required`; `bounded_scope_required`; `quarantine_review_required` | none in current state | already complete through `DCC-002` | `No - governance-only` | The broad lane remains closed; only route-specific reviews can move candidates further. |
| `ADV-ROLL-WB-REVIEW` | `/worldbuilding` route-specific advanced review | `implemented` | `ADV-ROLL-01`; `EC-005` duplicate-family posture | `admission_review_required`; `bounded_scope_required`; `quarantine_review_required`; `proof_plan_required` | none in current state | already complete through the route-specific review and `DCC-003` | `No - review artifact only` | The review completed and kept the route deferred. |
| `ADV-ROLL-WB-IMPL` | `/worldbuilding` route-specific advanced candidate | `deferred_product` | `ADV-ROLL-WB-REVIEW`; future product reopen | `product_decision_required`; `admission_review_required`; `bounded_scope_required`; `proof_plan_required`; `implementation_brief_required` | `DCC-003` keeps the candidate deferred and no bounded retained interaction is admitted | a later explicit route-specific reopen plus a new review, proof plan, and brief | `Yes - only after a new route-specific reopen and gates` | `/worldbuilding` cannot reopen through broader rollout by implication. |
| `STITCH-TIMELINE-ACTIONS-02-REVIEW` | timeline row actions admission review | `implemented` | `EC-006`; [TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md](./TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md) | `admission_review_required`; `bounded_scope_required`; `proof_plan_required` | none in current state | already complete through the refreshed admission review and `DCC-007` | `No - review artifact only` | The explicit reopen was completed and the refreshed review again kept the candidate deferred. |
| `STITCH-TIMELINE-ACTIONS-02-IMPL` | timeline row actions candidate | `deferred_product` | `STITCH-TIMELINE-ACTIONS-02-REVIEW`; future product reopen | `product_decision_required`; `admission_review_required`; `bounded_scope_required`; `proof_plan_required`; `implementation_brief_required` | `DCC-007` keeps the candidate deferred and there is still no single explicit retained-safe action model or destination contract | explicit product reopen plus one chosen retained-safe action model, explicit destinations or transient inspect behavior for every allowed action, and a bounded brief | `Yes - only after product reopen and gates` | Do not reopen this through the completed retained-safe Stitch lane by implication. |
| `VH-COMPARE-AUTH-01` | version-history compare authority definition | `implemented` | `EC-006`; current version-history route and browser-storage contract | `authority_expansion_required`; `governance_artifact_complete` | none in current state | already complete through `VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md` | `No - governance-only` | The note records that only current saved-document audit authority exists today. |
| `STITCH-VERSION-HISTORY-DIFF-02-REVIEW` | version-history compare admission review | `implemented` | `VH-COMPARE-AUTH-01`; [VERSION_HISTORY_COMPARE_REOPEN_NOTE.md](./VERSION_HISTORY_COMPARE_REOPEN_NOTE.md) | `admission_review_required`; `bounded_scope_required` | none in current state | already complete through the refreshed admission review and `DCC-008` | `No - review artifact only` | The explicit reopen confirmed that the authority note remains sufficient and the candidate remains blocked. |
| `STITCH-VERSION-HISTORY-DIFF-02-IMPL` | version-history compare/diff candidate | `blocked_authority` | `VH-COMPARE-AUTH-01`; future authority-expansion program | `authority_expansion_required`; `product_decision_required`; `admission_review_required`; `bounded_scope_required` | no canonical historical snapshot-content compare source exists and no smaller honest compare slice exists inside current retained authority | define historical compare authority first, then reopen through a separate bounded program | `No - not in current posture` | The current retained route remains snapshot audit only. |
| `ADV-PLOT-DEEPER-01-REVIEW` | deeper plot-analysis admission review | `implemented` | `EC-006`; post-`ADV-003-P5` explicit reopen | `admission_review_required`; `bounded_scope_required`; `proof_plan_required` | none in current state | already complete through the admission review and `DCC-004` | `No - review artifact only` | The deeper plot candidate is now explicitly admitted as one bounded retained slice. |
| `ADV-PLOT-DEEPER-01-IMPL` | deeper plot-analysis implementation slice | `implemented` | `ADV-PLOT-DEEPER-01-REVIEW`; bounded slice brief | `proof_plan_required`; `implementation_brief_required` | none in current state | already complete through the bounded implementation and proof results | `No - already complete` | The bounded `/plot` drawer-context slice is landed and no longer blocks the cycle. |
| `PROOF-ADV-REPEAT-01` | optional repeated advanced-runtime proof | `governance_required` | a future admitted slice that explicitly needs advanced runtime confidence | `proof_plan_required` | optional advanced proof is not a default gate and no current admitted slice requires it | a future admitted slice explicitly names advanced runtime verification as needed | `No - proof support only` | `npm run verify:nlp:advanced` remains optional unless a future admitted slice makes it relevant. |
| `STITCH-RETAINED-SAFE-01` | retained-safe Stitch lane | `implemented` | none | `current_state_reconciled` | none in current state | already complete in current state | `No - already complete` | There is no generic new Stitch task to open by default. |
| `EC-005` | duplicate-family quarantine maintenance | `quarantine_only` | `EC-003`; any candidate that touches non-canonical families | `quarantine_review_required` | duplicate and dormant families remain non-canonical and cannot transfer authority implicitly | a future admitted salvage or reconciliation brief names the canonical owner first and keeps authority transfer explicit | `No - quarantine/control only` | This is control work, not a feature lane. Duplicate-family presence is never implementation permission on its own. |

## Dependency Ordering

Use the following order before any future implementation begins:

1. Governance docs exist and reflect the current winning-source posture.
2. Stale-doc reconciliation is completed so mixed-planning docs cannot steer execution implicitly.
3. The dependency and gate map exists and is current enough to be used operationally.
4. Admission review occurs for a named candidate.
5. A decision is recorded to keep the candidate deferred, block it, or admit it.
6. Only then can a bounded slice brief exist.
7. Only then can implementation begin.

Practical rule:

- governance artifacts come first
- admission comes before implementation
- a bounded brief comes before code
- proof planning comes before implementation, not after it

## Current Cycle Handling

The admitted `/plot` slice is complete.

No implementation-ready candidate remains open in the current cycle.

The remaining named candidates stay constrained as follows:

- broader advanced rollout stays split into route-specific candidates only
- `/visualization` remains deferred under `DCC-001`
- `/worldbuilding` advanced surfacing remains deferred under `DCC-003`
- timeline row actions remain deferred under `DCC-007`
- version-history compare/diff remains blocked under `DCC-008`

Any future write-enabled slice would require a new explicit admission and a new bounded brief.

## No-Go Reminders

- no broad new Stitch implementation lane
- no broader advanced rollout beyond the six bounded retained routes
- no implicit revival of duplicate or historical families
- no code work from a deferred or blocked item without admission and a brief
- no route-local advanced-analysis authority or persistence
- no authority transfer from quarantine families into retained owners by implication
