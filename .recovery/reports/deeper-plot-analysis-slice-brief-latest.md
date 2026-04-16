# Deeper Plot-Analysis Slice Brief

## Goal

Deepen retained `/plot` without reopening broader advanced rollout by adding one bounded `Related Advanced Plot Context` subsection inside the selected-beat outline drawer detail.

The subsection must surface only related canonical `advancedAnalysis.storyStructure` rows when the selected retained beat overlaps by character or theme coverage.

## Candidate ID

`ADV-PLOT-DEEPER-01`

## Admission Source

- [.recovery/reports/deeper-plot-analysis-admission-review-latest.md](./deeper-plot-analysis-admission-review-latest.md)
- `DCC-004`

## Canonical Owner

- [src/features/plot/pages/PlotPage.tsx](../../src/features/plot/pages/PlotPage.tsx)
- the canonical project-knowledge chain through `useProjectKnowledge`

## Exact Files To Inspect

- [src/features/plot/pages/PlotPage.tsx](../../src/features/plot/pages/PlotPage.tsx)
- [src/__tests__/unit/features/plot/pages/PlotPage.test.tsx](../../src/__tests__/unit/features/plot/pages/PlotPage.test.tsx)
- [src/features/project/types/ProjectKnowledge.ts](../../src/features/project/types/ProjectKnowledge.ts)
- [src/components/pages/ChaptersPage.tsx](../../src/components/pages/ChaptersPage.tsx)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)

## Exact Files Allowed To Edit

- [src/features/plot/pages/PlotPage.tsx](../../src/features/plot/pages/PlotPage.tsx)
- [src/__tests__/unit/features/plot/pages/PlotPage.test.tsx](../../src/__tests__/unit/features/plot/pages/PlotPage.test.tsx)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)
- [.recovery/reports/deeper-plot-analysis-implementation-report-latest.md](./deeper-plot-analysis-implementation-report-latest.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](../../docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](../../docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/execution-control/NEW_CYCLE_CLOSEOUT_NOTE.md](../../docs/execution-control/NEW_CYCLE_CLOSEOUT_NOTE.md)

## Intended Behavior

- preserve the current `Advanced Plot Signals` section exactly as approved
- preserve the current outline drawer structure and selection model
- add one selected-beat subsection only:
  - `Related Advanced Plot Context`
- derive related rows only from:
  - selected retained beat character names
  - selected retained beat theme names
  - canonical `advancedAnalysis.storyStructure`
- show honest compact states for:
  - no stored advanced story structure
  - selected beat derived from saved documents only and lacking retained scene coverage
  - stored story structure present but unrelated to the selected beat

## Authority Check

- selected-beat context must remain derived from canonical `sceneSummaries`
- related advanced rows must remain derived from canonical normalized `advancedAnalysis.storyStructure`
- no new beat-to-structure persistence may be introduced
- no raw endpoint payload may reach the route boundary
- no unsaved editor buffer may become analysis input

## Quarantine Check

Do not use:

- [src/features/plot/usePlotAnalysis.ts](../../src/features/plot/usePlotAnalysis.ts)
- dormant ambient analysis families
- duplicate or historical worldbuilding or Dramatica route families

## Explicit Non-Goals

- no broader advanced rollout
- no new plot cards or filters
- no `/analysis`, `/timeline`, `/worldbuilding`, `/visualization`, `/search`, `/chapters`, `/characters`, or `/locations` changes
- no route-shell redesign
- no storage or export authority changes
- no route-local persistence

## Proof Commands

- `npm.cmd exec -- vitest --config vitest.config.unit.ts run src/__tests__/unit/features/plot/pages/PlotPage.test.tsx`
- `npm.cmd run verify:retained-pages:unit`

## Stop Condition

Stop immediately if any of the following becomes necessary:

- a new persistence field
- a broader advanced route family reopen
- a change outside retained `/plot`
- a dependency on raw endpoint payloads
- a need to reinterpret document-fallback rows as canonical scene-to-structure matches
