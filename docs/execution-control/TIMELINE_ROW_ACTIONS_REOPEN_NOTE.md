# Timeline Row Actions Reopen Note

## Candidate ID

`STITCH-TIMELINE-ACTIONS-02`

## Date

`2026-04-16`

## Purpose

Open a new explicit admission cycle for `STITCH-TIMELINE-ACTIONS-02` after the prior deferred outcome.

This note reopens review only.

It does not admit implementation by itself.

## Starting Posture

Current control posture before this reopen:

- candidate status: `deferred_product`
- latest recorded decision before this note: `DCC-005`
- current retained `/timeline` role: read-only chronology review backed by canonical saved-document knowledge

Implementation remains forbidden unless this reopen produces:

- an explicit admission review
- an explicit decision to `admit_bounded_slice`
- a bounded slice brief

## What "Timeline Row Actions" Means In Retained UI Terms

For this cycle, "timeline row actions" means secondary per-row affordances attached to chronology feed rows on the retained `/timeline` route.

The current retained row surface is the event card rendered by:

- [src/runtime/pages/TimelinePage.tsx](../../src/runtime/pages/TimelinePage.tsx)

Those rows are derived from canonical project knowledge through:

- [src/features/timeline/services/TimelineKnowledgeAdapter.ts](../../src/features/timeline/services/TimelineKnowledgeAdapter.ts)

The candidate therefore concerns only row-level affordances on already-rendered read-only chronology cards.

It does not mean a new timeline entity model, a new timeline workspace, or a route-local event store.

## Canonical Owner And Authority

Canonical retained owner for any admissible slice must remain:

- [src/runtime/pages/TimelinePage.tsx](../../src/runtime/pages/TimelinePage.tsx)
- [src/features/timeline/services/TimelineKnowledgeAdapter.ts](../../src/features/timeline/services/TimelineKnowledgeAdapter.ts)
- the existing canonical project-knowledge path only

Authority sources:

- [docs/runtime-state-authority-map.md](../runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](../project-knowledge-contract.md)
- [docs/feature-surface-map.md](../feature-surface-map.md)
- [docs/feature-testing-matrix.md](../feature-testing-matrix.md)
- [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md)

## Action Categories Considered In This Cycle

| Category | Example actions considered | Retained-safe today? | Current posture |
| --- | --- | --- | --- |
| Simple retained-safe navigation or drill-down | open a read-only destination that already exists, or reveal row-local provenance already carried by canonical event attribution | only in theory | no explicit destination contract or one chosen action model exists yet |
| Local UI affordances that do not change authority | expand or collapse row detail, reveal excerpt or related-entity detail, local focus treatment | only in theory | current rows already expose title, description, source, excerpt, and related chips, so the additive value is still unresolved |
| Actions that require new persistence or edit authority | `Edit Event`, `Duplicate`, `Delete`, chapter-link persistence, row mutation | no | out of scope for this cycle |
| Actions that imply broader authority expansion | reanalyze, compare/diff, collaboration or realtime actions, broader advanced rollout, cross-route authority transfer | no | out of scope for this cycle |

## Honest Retained-Safe Scope For Review

Only the following action families are even eligible for admission review in this cycle:

- one read-only navigational action structure, if every destination is already canonical and explicit
- one local transient inspect or reveal treatment, if it uses only already-loaded canonical event data

Any admissible slice would need to stay inside the current retained route and reuse only:

- canonical event attribution
- canonical related-entity data
- current saved-document knowledge outputs

## Explicitly Out Of Scope

- `Edit Event`
- `Duplicate`
- `Delete`
- chapter-link persistence
- timeline event CRUD
- route-local timeline persistence
- compare or diff behavior
- collaboration or realtime behavior
- reanalysis triggers
- broader advanced rollout
- worldbuilding or visualization reopen by implication
- any change to browser-storage, saved-document ingest, export, or project-knowledge authority

## Admission Standard For This Reopen

This candidate may be admitted only if all of the following become true in the same run:

- one retained-safe row-action model is selected
- every allowed action is explicitly read-only or navigational
- every allowed destination is already canonical and explicit in current code
- no action writes timeline state, relationship state, or route-local persistence
- the smallest matching proof plan is clear before implementation begins

If those conditions do not clear, the candidate remains deferred.
