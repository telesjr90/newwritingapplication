# Deeper Plot-Analysis Admission Review

## Candidate ID

`ADV-PLOT-DEEPER-01`

## Date

`2026-04-16`

## Purpose

Review whether deeper retained `/plot` advanced-analysis surfacing should move from deferred status into one new bounded implementation slice.

## Current Status

`not_implementation_ready`

At the start of this review, the deeper plot candidate remains deferred after the already-landed bounded `ADV-003-P1` `Advanced Plot Signals` slice.

It is not implementation-ready by default.

## Why This Candidate Is Being Reviewed Now

This cycle explicitly reopens deeper plot-analysis surfacing as one named candidate family.

The question is not whether `/plot` should become a broader advanced-analysis route.

The question is whether the existing retained plot page already has a route-bounded interaction where canonical advanced analysis can deepen the retained experience honestly without expanding authority.

## Current Canonical Code Truth

Current retained `/plot` already owns:

- the canonical retained plot destination through [src/features/plot/pages/PlotPage.tsx](../../src/features/plot/pages/PlotPage.tsx)
- saved-document fallback for sparse knowledge cases
- `Advanced Plot Signals` from canonical normalized `advancedAnalysis`
- the `Outline Snapshot` section
- the selected-beat outline drawer detail

Current retained plot inputs already include:

- `knowledge.sceneSummaries`
- `knowledge.timelineSignals`
- `knowledge.validationIssues`
- `summary.topThemes`
- `knowledge.advancedAnalysis.storyStructure`

The drawer detail is the clearest bounded retained interaction that can deepen without creating a second route or a new advanced family.

## User / Job Served

Serve active-project users who are already browsing retained structural beats on `/plot` and need more context about why a selected beat matters in the stored story structure.

This value remains plot-scoped and does not require broader route rollout.

## Canonical Owner

If admitted, the canonical retained owner remains:

- [src/features/plot/pages/PlotPage.tsx](../../src/features/plot/pages/PlotPage.tsx)
- the existing project-knowledge chain through `useProjectKnowledge`, `ProjectKnowledgeService`, `ProjectKnowledgeRepository`, and saved-document ingestion

No new persistence path, no route-local advanced store, and no raw endpoint payload mounting are allowed.

## Authority Sources

- [docs/execution-control/MASTER_EXECUTION_CONTROL.md](../../docs/execution-control/MASTER_EXECUTION_CONTROL.md)
- [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](../../docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](../../docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](../../docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)
- [docs/runtime-state-authority-map.md](../../docs/runtime-state-authority-map.md)
- [docs/project-knowledge-contract.md](../../docs/project-knowledge-contract.md)
- [docs/recovery/codex-recovery-execution-plan.md](../../docs/recovery/codex-recovery-execution-plan.md)

## Dependencies And Gates

Dependencies:

- active control package must stay authoritative
- broader advanced rollout must remain blocked as a broad lane
- the slice must stay inside retained `/plot`

Required gates before implementation readiness:

- `current_state_reconciled`
- `admission_review_required`
- `bounded_scope_required`
- `proof_plan_required`
- `implementation_brief_required`

## Quarantine Review

Non-canonical owners that must remain excluded:

- [src/features/plot/usePlotAnalysis.ts](../../src/features/plot/usePlotAnalysis.ts)
- dormant ambient analysis and duplicate-family helpers referenced only in historical planning docs

Quarantine result:

- no salvage is needed
- no duplicate-family transfer is allowed
- the candidate stands only on current retained `/plot` plus canonical project knowledge

## Retained Meaning Of “Deeper”

For this cycle, “deeper” means one route-bounded retained interaction only:

- add related advanced plot context inside the selected-beat drawer detail when retained beat coverage overlaps canonical normalized `advancedAnalysis.storyStructure`

It does not mean:

- a broader advanced plot redesign
- more advanced families on `/plot`
- a new plot-specific persistence model
- an implied reopen for `/timeline`, `/visualization`, or `/worldbuilding`

## Scope In

If admitted, scope in is limited to:

- selected-beat drawer detail on retained `/plot`
- canonical `knowledge.sceneSummaries` for beat-level character and theme coverage
- canonical `knowledge.advancedAnalysis.storyStructure` for related structure rows
- honest absent, unavailable, and unrelated states

## Scope Out / Non-Goals

- changes to the route shell or route topology
- changes to the existing `Advanced Plot Signals` section
- changes to `/analysis`, `/timeline`, `/worldbuilding`, `/visualization`, `/search`, `/chapters`, `/characters`, or `/locations`
- new persistence, compare, or review taxonomy
- raw Dramatica payload mounting
- use of dormant or historical plot helpers as route authority

## Proof Plan

If admitted, the smallest matching proof surface is:

- targeted `PlotPage` unit coverage
- `npm run verify:retained-pages:unit`

Not required unless the slice broadens unexpectedly:

- `npm run test:routes`
- `npm run test:e2e:smoke`
- `npm run verify:project-knowledge`
- `npm run verify:nlp:advanced`

## Risks

- letting a `/plot`-bounded drawer enhancement imply broader advanced rollout
- inventing beat-to-structure persistence instead of reusing current canonical overlap inputs
- widening the slice beyond the selected-beat retained drawer detail
- reviving older plot-analysis helper families by convenience

## Recommendation

`admit_bounded_slice`

## Decision

`admit_bounded_slice`

Decision rationale:

- the retained plot page already owns the exact interaction surface that needs deepening
- the slice can reuse canonical `sceneSummaries` and canonical `advancedAnalysis.storyStructure` without new authority
- the change stays inside one retained route and one retained interaction
- the slice does not require a broader advanced rollout program

This decision is recorded in `DCC-004`.

## Next Step

Create one bounded slice brief for the selected-beat retained drawer context, then implement that slice only.
