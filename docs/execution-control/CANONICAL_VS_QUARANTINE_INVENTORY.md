# Canonical Vs Quarantine Inventory

This inventory classifies current code families so feature work does not accidentally revive duplicate, dormant, or archived implementations.

## Operating Rules

- `canonical_keep` families are the default owners for retained behavior.
- Non-canonical families are not to be revived implicitly during feature work.
- Salvage from a non-canonical family requires an admitted slice that names the new canonical owner first.
- Archive or quarantine work does not create a product implementation lane on its own.

## Classification Legend

| Classification | Meaning |
| --- | --- |
| `canonical_keep` | Current canonical owner or required retained support surface |
| `reference_only_salvage_candidate` | Non-canonical, but may contain ideas or implementation pieces for a future admitted salvage |
| `duplicate_quarantine_candidate` | Duplicate or shadow family that should stay isolated until explicitly reviewed |
| `archive_candidate` | Non-primary runtime or archived family that should not stay active by default |
| `historical_only` | Historical lineage only; do not revive implicitly |

| Code Family / Path | Classification | Why | Reopen Rule | Recommended Next Action |
| --- | --- | --- | --- | --- |
| `src/App.tsx` | `canonical_keep` | Canonical routed shell and retained alias/archive boundary owner | Reopen only through admitted route-shell or alias work | Keep as route authority reference for all retained path changes |
| `src/services/storage/browserStorageService.ts` | `canonical_keep` | Authoritative persisted `dramatica_projects` contract | Reopen only through admitted persistence work | Keep as the only default retained persistence owner |
| `src/features/dashboard/services/canonicalSampleProjectService.ts` | `canonical_keep` | Canonical shipped-sample and copied-sample lifecycle authority | Reopen only through admitted sample lifecycle work | Keep as canonical sample owner |
| `src/features/project/services/ProjectDraftAdapter.ts` | `canonical_keep` | Canonical saved-document ingest adapter | Reopen only through admitted analysis-ingest or save-path work | Keep as saved-draft authority |
| `src/features/project/services/ProjectKnowledgeContract.ts` | `canonical_keep` | Canonical normalization and hydration contract for project knowledge, including additive `advancedAnalysis` | Reopen only through admitted contract-safe schema work | Keep additive and backward-compatible |
| `src/features/project/services/ProjectKnowledgeService.ts` | `canonical_keep` | Canonical merge and review behavior for project knowledge | Reopen only through admitted project-knowledge service work | Keep as canonical knowledge service owner |
| `src/features/project/services/ProjectKnowledgeRepository.ts` | `canonical_keep` | Canonical sidecar persistence for stored project knowledge | Reopen only through admitted repository or compatibility work | Keep as the only default project-knowledge persistence path |
| `src/features/project/hooks/useProjectKnowledge.ts` | `canonical_keep` | Canonical retained route reader for project knowledge | Reopen only through admitted route-integration work | Keep as default retained knowledge access path |
| `src/api/server.ts` | `canonical_keep` | Canonical Node API runtime for current writing-product work | Reopen only through admitted runtime work | Add new writing-product API routes here by default |
| `src/api/routes/analysis.ts` | `canonical_keep` | Canonical project-knowledge and analysis bridge mounted by `src/api/server.ts` | Reopen only through admitted analysis bridge work | Keep normalized bridge behavior and saved-document ingest authority |
| `src/nlp_backend/main.py` | `canonical_keep` | Canonical NLP sidecar for simple and optional advanced verification | Reopen only through admitted NLP/runtime work | Keep simple mode as default and advanced mode optional |
| `src/websocket-server.js` | `canonical_keep` | Current authoritative service-only websocket runtime after routed collaboration archival | Reopen only through admitted service/runtime work | Keep as the only default websocket authority today |
| `src/analysis/**` | `reference_only_salvage_candidate` | Older lower-level analysis implementation tree remains on disk but is not retained routed authority | Only reopen via explicit salvage brief naming the new canonical owner | Keep unmounted and reference-only |
| `src/features/ai/**` | `reference_only_salvage_candidate` | Non-canonical AI feature family called out by runtime authority rules as non-primary | Only reopen via explicit salvage brief into canonical owners | Keep outside default feature work |
| `src/services/analysis/**` | `reference_only_salvage_candidate` | Ambient analysis services remain non-canonical unless explicitly salvaged | Only reopen via admitted salvage review | Keep isolated from retained route work |
| `src/features/analysis/components/**` | `duplicate_quarantine_candidate` | Large older analysis component tree exists on disk but the retained route stops at `AnalysisPage.tsx` and `analysisPageModel.ts` | Only reopen with explicit retained analysis brief and component-level salvage plan | Do not treat this tree as route authority |
| `src/features/analysis/dramatica/**` | `duplicate_quarantine_candidate` | Duplicate advanced-analysis family outside the canonical retained project-knowledge and analysis bridge chain; it is not route, persistence, or review authority for the retained product surface | Only reopen through an explicit admitted salvage or reconciliation brief that names the canonical owner first and forbids route-local authority transfer | Keep quarantined; do not revive implicitly during feature work or treat it as a retained owner |
| `src/features/analytics/**` | `duplicate_quarantine_candidate` | `/analytics` is now an alias into `/analysis`; standalone analytics family is not retained route authority | Only reopen via explicit retained alias or salvage task | Keep quarantined from route ownership |
| `src/features/worldbuilding/analysis/**` | `duplicate_quarantine_candidate` | Duplicate analysis lineage under worldbuilding that is not the retained worldbuilding route authority and does not imply approved worldbuilding advanced surfacing | Only reopen through an explicit admitted salvage or reconciliation brief that names the canonical owner first and preserves the current deferred posture for worldbuilding advanced surfacing unless separately approved | Keep quarantined; do not revive implicitly during feature work or treat it as evidence of an approved advanced worldbuilding slice |
| `src/api/app.ts` | `archive_candidate` | Alternate Express runtime with mixed legacy routes and no current package-script authority | Only reopen with explicit compatibility proof and retained runtime decision | Keep non-primary and plan archive or merge later |
| `src/index.ts` | `archive_candidate` | Legacy integration runtime with no current retained startup authority | Only reopen through explicit retained runtime program | Keep out of default runtime decisions |
| `server.cjs` | `archive_candidate` | CommonJS mock/demo server overlaps canonical API surface and has no current authority | Only reopen through explicit compatibility proof | Keep out of default runtime use |
| `src/services/api/server.ts` | `archive_candidate` | Extra metrics-style Express server is present but not part of the canonical API runtime | Only reopen if a retained service runtime proves a real consumer | Keep non-primary and out of default verification |
| `src/infrastructure/websocket/server.ts` | `duplicate_quarantine_candidate` | Alternate websocket server defaults to a different port and is not the current service-only authority | Only reopen through explicit websocket consolidation task | Keep quarantined from default runtime |
| `src/collaboration/**` | `archive_candidate` | Alternate collaboration runtime family remains on disk after routed collaboration archival | Only reopen through a new retained runtime and product program | Keep archive-first and out of route work |
| `src/features/collaboration/**` | `archive_candidate` | Duplicate collaboration family has no current routed surface after `ROUTE-04` | Only reopen through a new retained collaboration program | Keep archive-first and out of default write scope |
| `src/components/collaboration/**` | `archive_candidate` | UI lineage survives on disk but no retained collaboration route exists | Only reopen through a new retained collaboration program | Keep as archive/reference only |
| `Websocket and collaboration variants` (`src/infrastructure/websocket/**`, `src/collaboration/**`, `src/features/collaboration/**`) | `duplicate_quarantine_candidate` | Mixed service and collaboration variants exist, but only `src/websocket-server.js` is currently authoritative | Reopen only through a dedicated runtime-consolidation or collaboration program | Treat all non-canonical variants as read-only inventory |
| `Dormant analysis workbench lineage` (`src/components/dashboard/AnalysisDashboard.tsx`, `src/features/analysis/components/AnalysisDashboard*.tsx`, `src/features/analytics/components/AnalysisDashboard*.tsx`) | `historical_only` | Recovery posture explicitly excludes dormant workbench revival from the active queue | Only reopen through explicit product-approved planning plus canonical owner mapping | Keep excluded from all routine feature work |
| `EmotionAnalysisPanel lineage` (exact panel file not present in the current tree; surviving emotion-analysis lineage under `src/features/analysis/components/visualization/Emotion*.tsx`, `src/analysis/emotionDetector.ts`, `src/services/analysis/nlp/EmotionDetector.ts`, `src/utils/emotionAnalyzer.ts`, `src/utils/emotionTracker.ts`) | `historical_only` | Recovery posture keeps `EmotionAnalysisPanel` revival out of scope; current lineage is not an approved retained feature family | Only reopen through explicit product-approved planning and canonical owner definition | Keep historical-only; do not infer a live feature from surviving helper files |
| `Routed collaboration workspace family` (`src/features/collaboration/**`, `src/components/collaboration/**`, `src/collaboration/**`) | `historical_only` | Routed `/collaboration` is archived and falls through to `/dashboard`; surviving code does not imply retained UI scope | Only reopen through a new explicit retained collaboration runtime and route program | Keep out of admission unless product opens a separate program |

## Default Handling Rule

If a task touches a non-canonical family and the active brief does not explicitly name that family as a reviewed salvage target, stop and treat the touch as out of scope.
