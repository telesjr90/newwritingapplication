# Feature Testing Matrix

This matrix turns the current clean-branch feature surface into explicit verification bands and baseline expectations for product-completion work.

## Baseline Rules

- Use only this worktree as the implementation and testing baseline.
- Current code and runtime behavior override docs when they conflict.
- Placeholder and shell route checks record the current committed baseline only. They do not satisfy product-complete acceptance on their own.
- `NLP_BACKEND_MODE=simple` remains the default expected path.
- Advanced NLP is now surfaced through the canonical `useNlpStatus` hook and `/api/analysis/nlp-status` proxy. The `/analysis` route displays the active NLP mode. Advanced NLP verification is informational until it proves stable over repeated runs.
- Current proof now establishes the retained `ProjectKnowledge.advancedAnalysis` contract, the narrow retained advanced-analysis bridge foundation, the `/analysis`-only advanced cards-plus-review/filters surfacing slice, the bounded `/plot` advanced plot-signals slice, the bounded `/characters` advanced character-lens slice, the bounded `/chapters` advanced chapter-context slice, the bounded `/locations` advanced location-context slice, and the bounded `/search` advanced search-result-model slice. Broader advanced route surfacing beyond `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search` remains blocked until a later bounded slice explicitly reopens it.
- Blank and template-backed project creation now share the same canonical project shell and saved-document persistence path; retained unit coverage is the default proof surface until a broader browser smoke is intentionally added.

## Command Coverage

| Command | Purpose | Expected Outcome |
| --- | --- | --- |
| `npm run verify:default-gate` | Targeted unit and integration baseline gate | Passes before and after feature-specific testing changes |
| `npm run verify:bootstrap-runtime-closure` | Proves bootstrap and canonical runtime closure | Passes without ambient-file dependency |
| `npm run verify:retained-pages:unit` | Packaged retained page and page-model unit coverage | Passes dashboard/project lifecycle, blank and template-backed project creation, canonical sample lifecycle and canonical-source unit coverage, retained utility pages, chapters plus characters and locations, and retained analysis or summary-route page coverage |
| `npm run routes:status` | Prints the current committed route tree from `src/App.tsx` | Passes and reports the routed surface mapped to each current path |
| `npm run test:routes` | Stable Band 2 browser route sweep on the real port `3001` | Passes retained utility-route coverage plus the retained plot, progress, and worldbuilding topology and the archived `/collaboration` fallback |
| `npm run test:e2e:smoke` | Frontend browser smoke on the real port `3001` | Passes dashboard, shipped sample explore and copy/reset lifecycle, editor, saved-draft knowledge, export legacy path, and export fallback |
| `npm run verify:nlp:simple` | Default Node API plus simple NLP verification | Passes health, configured fixture auth, text, and themes flows |
| `npm run verify:nlp:advanced` | Optional advanced-mode Node API verification | Passes themes, dramatica, and direct NLP complete-analysis flows |
| `npm run verify:project-knowledge` | Project knowledge API smoke against the canonical Node API runtime | Passes ingest, stored knowledge, and review-queue flows using saved-document input |

## Product-Completion Route Disposition Overlay

| Route Family | Current Baseline Coverage | Locked Disposition | Current Status |
| --- | --- | --- | --- |
| Dashboard and router fallback | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; unmatched-route manual check | retain | complete |
| Core authored routes: `/editor`, `/characters`, `/chapters`, `/locations`, `/timeline`, `/project-settings`, `/version-history`, `/visualization`, `/export` | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; `npm run test:routes`; targeted API checks | retain and complete | complete |
| `/search`, `/help`, `/settings` alias | targeted `SearchPage` unit coverage; `npm run test:routes`; manual `/search` validation | `/search` and `/help` retain; `/settings` merges into `/project-settings` | complete |
| `/analysis`, `/analytics`, `/themes` | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run verify:project-knowledge` | `/analysis` retain; `/analytics` and `/themes` merge into `/analysis` alias views | complete |
| `/plot`, `/plot-outline` | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke` | `/plot` retain; `/plot-outline` merge into `/plot` | complete |
| Worldbuilding family and aliases: `/history`, `/cultures`, `/politics`, `/geography`, `/worldbuilding`, `/worldbuilding/*`, `/economy`, `/religion`, `/belief-system`, `/systems` | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke` | `/worldbuilding` and retained `/worldbuilding/*` routes retain; alias routes merge into retained worldbuilding destinations | complete |
| `/goals`, `/progress` | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke` | `/progress` retain; `/goals` merge into `/progress` | complete |
| `/collaboration` | archived-route redirect sweep; websocket health check | archive/remove | archive complete |

## Post-RC Audit Freeze Baseline (2026-03-27)

Freeze proof set:

| Command | Final result | Notes |
| --- | --- | --- |
| `npm run verify:retained-pages:unit` | pass | Packaged retained-page unit coverage passed at 14 files / 40 tests. |
| `npm run verify:default-gate` | pass | Head-runtime closure plus the targeted retained unit and integration default-gate checks stayed green. |
| `npm run test:routes` | pass | Utility-route assertions were aligned to the current retained `/project-settings`, `/version-history`, and `/visualization` contracts during the freeze pass. |

Status alignment:

| Surface class | Final status |
| --- | --- |
| Primary retained routes | complete |
| Advanced-analysis supporting-only routes | `/dashboard`, `/editor`, `/progress`, `/export`, `/version-history` |
| Alias-only routes | `/analytics`, `/themes`, `/plot-outline`, `/goals`, `/settings`, top-level worldbuilding aliases |
| Archived fallback | `/collaboration` -> `/dashboard` |

Final UI/UX score snapshot:

| Route | Score |
| --- | --- |
| `/dashboard` | 3 |
| `/editor` | 3 |
| `/analysis` | 3 |
| `/characters` | 3 |
| `/chapters` | 3 |
| `/locations` | 3 |
| `/timeline` | 3 |
| `/plot` | 3 |
| `/progress` | 3 |
| `/worldbuilding` | 3 |
| `/visualization` | 3 |
| `/search` | 3 |
| `/project-settings` | 3 |
| `/export` | 3 |
| `/version-history` | 3 |
| `/help` | 3 |

Corrected advanced-analysis posture snapshot (2026-04-15, foundation plus bounded `/analysis`, `/plot`, `/characters`, `/chapters`, `/locations`, and `/search` surfacing implemented):

- The retained baseline now proves `D1` runtime-mode reporting, the narrow `D2 + ADV-001 + ADV-002` contract-and-bridge foundation, `D3-A1` `/analysis` advanced retained surfacing, `ADV-003-P1` bounded `/plot` advanced plot signals, `ADV-003-P2` bounded `/characters` advanced character lens, `ADV-003-P3` bounded `/chapters` advanced chapter context, `ADV-003-P4` bounded `/locations` advanced location context, and `ADV-003-P5` bounded `/search` advanced search-result model.
- It does not prove broader retained advanced route surfacing beyond `/analysis`, the bounded `/plot` slice, the bounded `/characters` slice, the bounded `/chapters` slice, the bounded `/locations` slice, and the bounded `/search` slice, `D4`, full `ADV-003`, or broader cross-route advanced reuse.
- Broader advanced route surfacing stays blocked after `ADV-003-P5` until a later bounded task explicitly reopens it.

| Route | Corrected posture |
| --- | --- |
| `/dashboard` | supporting only |
| `/editor` | supporting only |
| `/analysis` | mode reporting plus existing knowledge-backed retained analysis with canonical `advancedAnalysis` cards and review filters sourced only from normalized `ProjectKnowledge` |
| `/characters` | knowledge-backed retained characters surface with a bounded `Advanced Character Lens` in `CharacterEditor` sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.characterArchetypes` for the matched selected character; honest compact states preserve the baseline detail flow when advanced data is absent or unmatched |
| `/chapters` | knowledge-backed retained chapters surface with a bounded `Advanced Chapter Context` subsection in `ChaptersPage` selected-summary only, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.storyStructure` by retained character/theme overlap; honest compact absent and unrelated states preserve the baseline chapter summary workspace |
| `/locations` | knowledge-backed retained locations surface with bounded `Advanced Location Context` inside each atlas card, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.storyStructure` when present; baseline atlas evidence stays the honest default when advanced data is absent and unrelated rows show a compact card-local state |
| `/timeline` | knowledge-backed only; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced |
| `/plot` | knowledge-backed retained plot surface with bounded `Advanced Plot Signals` sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis` when present; baseline plot sections remain the honest default when advanced data is absent |
| `/progress` | supporting only |
| `/worldbuilding` | knowledge-backed only; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced |
| `/visualization` | knowledge-backed visualization surface only; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced and no bounded `/visualization` advanced slice is approved |
| `/search` | knowledge-backed retained search surface with one bounded secondary `Advanced Search Signals` section in `All Sources` only, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.characterArchetypes` and `ProjectKnowledge.advancedAnalysis.storyStructure`; baseline grouped retained results, popup scopes, `Top Match`, and `Match Snapshot` stay unchanged when advanced data is present, absent, or unmatched |
| `/project-settings` | N/A |
| `/export` | supporting only |
| `/version-history` | supporting only |
| `/help` | N/A |

## Band 1: Frontend-Only Proven Smoke

| Feature Area | User Flow | Prerequisite Runtime | Test Source | Expected Result | Evidence Or Fixture Source | Pass/Fail Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Dashboard sample routing | Open `/dashboard`, explore a shipped sample, route into retained analysis flow | frontend | existing automated | Sample selection creates or opens a canonical persisted read-only sample project and routes into retained analysis rather than opening the shipped sample itself in `/editor`. | `npm run test:e2e:smoke`; dashboard sample integration spec | Fail only if selection, routing, or persisted sample bootstrap breaks |
| Sample copy and reset lifecycle | Copy a shipped sample, edit the duplicate locally, then reset the copied sample | frontend | existing automated plus retained unit | Shipped samples stay read-only, copied samples become editable local projects, and copied samples can reset to pristine without changing the shipped sample. | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; `src/__tests__/unit/features/dashboard/services/canonicalSampleProjectService.test.ts`; `src/__tests__/unit/runtime/pages/ProjectSettingsPage.sampleBehavior.test.tsx` | Fail if copy/remap/reset semantics drift from the canonical sample lifecycle contract |
| New project creation | Create a blank or template-backed project from `/dashboard` | frontend | existing automated plus retained unit | Blank creation stays first-class, template-backed creation persists the selected template plus starter documents, and the new project becomes current. | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; `src/__tests__/unit/features/project/services/UnifiedProjectService.test.ts`; `src/__tests__/unit/features/project/components/NewProjectModal.test.tsx` | Fail if project creation stops using the canonical project shell, loses template metadata/documents, or current-project selection is not updated |
| Editor save and reload | Edit text, save draft, reload `/editor` | frontend | existing automated | Saved text is persisted into project documents and reloads correctly. | `npm run test:e2e:smoke` | Fail if text only exists in memory or reload loses the draft |
| Characters knowledge surface | Open `/characters` with an active saved-draft or canonical sample project | frontend | existing automated plus retained unit | Characters loads the retained knowledge-backed management surface, keeps a valid empty state when accepted characters are absent, and surfaces the bounded `Advanced Character Lens` in selected character detail only when canonical normalized `characterArchetypes` contains a matched entry. Honest compact states preserve the baseline detail flow when advanced data is absent or unmatched. | `npm run verify:retained-pages:unit`; targeted `CharacterEditor` unit coverage; manual `/characters` validation | Fail if the route crashes, loses the retained knowledge-backed framing, leaks raw payload text, or regresses the selected-character detail flow |
| Chapters knowledge surface | Open `/chapters` after saving a draft | frontend | existing automated plus retained unit | Saved-document knowledge appears on the Chapters page and remains reviewable through the retained selected-summary workspace. When canonical normalized `advancedAnalysis.storyStructure` is present, the selected-summary workspace now surfaces the bounded `Advanced Chapter Context` subsection only when retained chapter character or theme coverage overlaps stored structure rows, while honest compact absent and unrelated states preserve the baseline chapter summary, chronology, and coverage flow. | `npm run verify:retained-pages:unit`; targeted `ChaptersPage` unit coverage; manual `/chapters` validation; [src/components/pages/ChaptersPage.tsx](../src/components/pages/ChaptersPage.tsx) | Pass based on saved-draft knowledge, not old sample data |
| Locations knowledge surface | Open `/locations` after saving a draft | frontend | existing automated plus retained unit | Saved-document knowledge appears on the Locations page. When canonical normalized `advancedAnalysis.storyStructure` is present, each atlas card can also surface the bounded `Advanced Location Context` subsection with only approved related rows, a two-row cap, stored-order preservation, and separate `Character matches` plus `Theme matches` chips. When advanced data is absent, the atlas stays unchanged. | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; manual `/locations` validation | Pass based on saved-draft knowledge, not Hogwarts-style sample data |
| Timeline knowledge surface | Open `/timeline` after saving a draft | frontend | existing automated plus retained unit | Saved-document time cues appear on the Timeline page. | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke` | Pass if time cues render from saved project documents |
| Export legacy path | Open `/export` for a project with legacy content | frontend | existing automated | Export page labels the source as `legacy_content` and downloads matching payload content. | `npm run test:e2e:smoke` | Fail only if legacy-first export behavior changes |
| Export fallback path | Open `/export` for a project with documents but no legacy content | frontend | existing automated | Export page labels the source as `aggregated_documents` and downloads concatenated saved-document content. | `npm run test:e2e:smoke` | Fail only if fallback no longer works when legacy content is absent |

## Band 2: Frontend Route Sweep For Retained Utility And Promoted Topology Routes

| Feature Area | User Flow | Prerequisite Runtime | Test Source | Expected Result | Evidence Or Fixture Source | Pass/Fail Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Project settings | Open `/project-settings` with an active project | frontend | existing automated plus retained unit | Route loads the retained project settings workspace with editable metadata, settings summary, route-impact guidance, and correct read-only sample rules. | `npm run verify:retained-pages:unit`; `npm run test:routes`; [src/runtime/pages/ProjectSettingsPage.tsx](../src/runtime/pages/ProjectSettingsPage.tsx) | Fail if the route stops reflecting canonical project metadata or sample editability rules |
| Version history | Open `/version-history` with an active project | frontend | existing automated plus retained unit | Route presents the retained saved-document snapshot audit surface or the honest empty-state message. | `npm run verify:retained-pages:unit`; `npm run test:routes`; [src/runtime/pages/VersionHistoryPage.tsx](../src/runtime/pages/VersionHistoryPage.tsx) | Preview and restore buttons are expected to remain disabled |
| Visualization | Open `/visualization` with an active project | frontend | existing automated plus retained unit | Route loads the retained visualization surface with entity focus, scene signal maps, and timeline cue maps, or an honest refresh/empty state. It remains knowledge-backed only and does not surface a retained advanced-analysis bundle. | `npm run verify:retained-pages:unit`; `npm run test:routes`; [src/runtime/pages/VisualizationPage.tsx](../src/runtime/pages/VisualizationPage.tsx) | Fail only if the route crashes, the retained intelligence surface disappears, or the route begins implying an unapproved advanced-analysis slice |
| Settings alias | Open `/settings` | frontend | existing automated | Route redirects to `/project-settings` and lands on the retained project settings editor. | `npm run test:routes` | This is the final retained topology for the old standalone settings path |
| Search surface | Open `/search`, submit a retained saved-draft query | frontend | existing automated | Search loads the retained local-first surface and returns saved-document or knowledge-backed results for the active project. In `All Sources` only, it can also surface bounded `Advanced Search Signals` from canonical normalized `characterArchetypes` and `storyStructure` without changing popup scopes or the grouped retained taxonomy. | `npm run test:routes`; `npm run test:e2e:smoke` | Fail if the route falls back to placeholder messaging, stops reading saved project state, leaks excluded advanced families, or changes scope behavior outside the approved bounded slice |
| Help surface | Open `/help` | frontend | existing automated | Help loads the retained searchable guidance surface without reviving ambient analysis or collaboration trees. | `npm run test:routes`; `npm run test:e2e:smoke` | Fail if the route regresses to shell-only messaging |
| Analysis surface and aliases | Open `/analysis`, `/analytics`, `/themes` | frontend | existing automated plus retained unit | `/analysis` loads the retained analysis overview for the active project, keeps the baseline sections honest when `advancedAnalysis` is absent, and surfaces normalized advanced-analysis cards plus review filters when canonical `advancedAnalysis` is present. `/analytics` redirects into the analytics view, and `/themes` redirects into the themes view without falling back to placeholder messaging. | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run verify:project-knowledge`; [src/features/analysis/AnalysisPage.tsx](../src/features/analysis/AnalysisPage.tsx) | Fail if the retained route regresses to placeholder messaging, stops reading saved project state, mounts raw endpoint payloads, or the aliases stop redirecting into `/analysis` |
| Plot surface and alias | Open `/plot`, `/plot-outline` | frontend | existing automated plus retained unit | `/plot` loads the retained plot summary surface with `Plot Overview`, `Story Signals`, `Outline Snapshot`, and `Timeline Beats`; when canonical normalized `advancedAnalysis` is present it also surfaces bounded `Advanced Plot Signals`, and the selected-beat outline drawer may surface bounded `Related Advanced Plot Context` when canonical story-structure rows overlap retained beat coverage. When advanced data is absent, when the drawer is running on document fallback only, or when no overlap exists, the route keeps honest compact states without disturbing the baseline sections. `/plot-outline` redirects to `/plot?view=outline` and shows the alias messaging. The retained page must also fall back to saved documents when knowledge summaries are still sparse. | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke`; [src/features/plot/pages/PlotPage.tsx](../src/features/plot/pages/PlotPage.tsx) | Fail if `/plot` regresses to placeholder messaging, loses saved-document fallback, mounts raw endpoint payloads, or the alias stops redirecting into the retained destination |
| Progress surface and alias | Open `/progress`, `/goals` | frontend | existing automated plus retained unit | `/progress` loads the retained progress workflow with `Goals Snapshot`, `Milestone Tracking`, `Recent Activity`, `Current Focus`, and `Story Momentum`; `/goals` redirects to `/progress?view=goals` and shows the alias messaging. | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke`; [src/features/progress/ProgressPage.tsx](../src/features/progress/ProgressPage.tsx) | Fail if `/progress` regresses to placeholder messaging, loses saved-document progress metrics, or the alias stops redirecting into the retained destination |
| Worldbuilding retained surfaces | Open `/worldbuilding`, `/worldbuilding/cultures`, `/worldbuilding/politics`, `/worldbuilding/history`, `/worldbuilding/geography`, `/worldbuilding/systems`, `/worldbuilding/economy`, `/worldbuilding/religion` | frontend | existing automated plus retained unit | Each retained route loads the current worldbuilding overview or section summary surface with saved-document-backed summary cards instead of placeholder messaging. Section-specific highlights must keep reading canonical retained knowledge rather than the older ambient worldbuilding trees. | `npm run verify:retained-pages:unit`; `npm run test:routes`; `npm run test:e2e:smoke`; [src/features/worldbuilding/WorldbuildingPage.tsx](../src/features/worldbuilding/WorldbuildingPage.tsx) | Fail if any retained section route falls back to placeholder messaging, stops loading the retained section title, or stops surfacing the canonical saved-document-backed highlight rows |
| Worldbuilding alias redirects | Open `/history`, `/cultures`, `/politics`, `/geography`, `/economy`, `/religion`, `/belief-system`, `/systems` | frontend | existing automated | Each alias redirects into the matching retained `/worldbuilding/*` destination, and `/belief-system` lands on `/worldbuilding/religion?view=belief-system` with the alias messaging visible. | `npm run test:routes`; [src/App.tsx](../src/App.tsx); [src/features/worldbuilding/WorldbuildingPage.tsx](../src/features/worldbuilding/WorldbuildingPage.tsx) | Fail if the aliases stop redirecting or revive standalone placeholder destinations |
| Collaboration route archive boundary | Open `/collaboration` | frontend | existing automated | `/collaboration` no longer resolves to a first-class route and falls through to `/dashboard`. | `npm run test:routes`; [src/App.tsx](../src/App.tsx) | Fail if the placeholder route revives or stops falling back to `/dashboard` |

## Band 3: Node API Plus Simple NLP

| Feature Area | User Flow | Prerequisite Runtime | Test Source | Expected Result | Evidence Or Fixture Source | Pass/Fail Notes |
| --- | --- | --- | --- | --- | --- | --- |
| API health and auth | Start frontend, Node API, and simple NLP, then hit health and login routes | frontend; node-api; simple-nlp | existing automated | `GET /api/health`, `GET /api/analysis/health`, `GET /api/analysis/types`, and `POST /api/auth/login` succeed with the configured local fixture credentials. | `npm run verify:nlp:simple`; direct API verification | Fail only if canonical Node API runtime on `src/api/server.ts` breaks |
| Authenticated text analysis | Call `POST /api/analysis/text` with auth token | node-api | existing automated | Returns mock text-analysis payload. | `npm run verify:nlp:simple` | This remains a stable mock-backed API contract |
| Theme analysis | Call `POST /api/analysis/themes` | node-api; simple-nlp | existing automated | Returns successful theme analysis from the simple NLP backend. | `npm run verify:nlp:simple` | This is the default NLP-backed expectation |
| Project knowledge ingest | Call `POST /api/analysis/projects/:projectId/ingest-draft` using saved project documents | node-api; simple-nlp | existing automated | Returns candidate knowledge extracted from saved documents. | `npm run verify:project-knowledge`; project knowledge contract docs | Fail if ingestion starts reading the unsaved editor buffer or cannot process saved docs |
| Project knowledge and review queue | Call `GET /api/analysis/projects/:projectId/knowledge` and `GET /api/analysis/projects/:projectId/review-queue` | node-api; simple-nlp | existing automated | Returns stored knowledge and a review queue for below-threshold candidates. | `npm run verify:project-knowledge` | Review queue is part of the current supported behavior, not future scope |

## Band 4: WebSocket And Realtime Boundary

| Feature Area | User Flow | Prerequisite Runtime | Test Source | Expected Result | Evidence Or Fixture Source | Pass/Fail Notes |
| --- | --- | --- | --- | --- | --- | --- |
| WebSocket health | Call `GET http://localhost:8080/health` | websocket | manual now | Returns healthy status plus connection and room counts. | Direct WebSocket verification | `localhost` is authoritative on this workstation |
| WebSocket connection | Connect to `ws://localhost:8080` and receive welcome behavior | websocket | manual now | Server accepts connection and supports the current message types. | Direct WebSocket verification; [src/websocket-server.js](../src/websocket-server.js) | Do not treat `127.0.0.1:8080` as authoritative on this machine |
| Collaboration boundary | Open `/collaboration` after websocket is healthy | frontend; websocket optional | manual now | The websocket runtime can remain healthy, but `/collaboration` still falls through to `/dashboard` because no routed collaboration UI is retained. | Manual route sweep; old collaboration demo is reference only | Fail only if the archived route revives unexpectedly or websocket liveness breaks when directly checked |

## Band 5: Optional Advanced NLP Verification

| Feature Area | User Flow | Prerequisite Runtime | Test Source | Expected Result | Evidence Or Fixture Source | Pass/Fail Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Advanced theme and Dramatica analysis | Start advanced NLP explicitly and run Node API verifiers | node-api; advanced-nlp | existing automated | `POST /api/analysis/themes` and `POST /api/analysis/dramatica` succeed in advanced mode. | `npm run verify:nlp:advanced` | Advanced mode remains optional and must not become the default pass requirement |
| Complete-analysis NLP route | Call direct advanced NLP complete-analysis flow | advanced-nlp | existing automated | Direct NLP analysis succeeds when advanced mode is running. | `npm run verify:nlp:advanced` | Informational until advanced mode is promoted |
| Advanced-analysis foundation bridge | Start advanced NLP explicitly, ingest a saved-draft project through the canonical Node API, and load the retained `/analysis` route against the normalized knowledge response | frontend; node-api; advanced-nlp | targeted unit plus manual runtime validation | Canonical project knowledge persists optional normalized `advancedAnalysis` while retained consumers keep reading normalized `ProjectKnowledge` without raw Dramatica payloads at the route boundary. | `.recovery/reports/d2-adv-001-adv-002-implementation-report-latest.md`; `src/__tests__/unit/api/analysisRouteBridge.test.ts`; `npm run verify:project-knowledge` | Pass only if advanced data persists additively, older records still hydrate, and no retained route mounts raw endpoint payloads |
| `/analysis` advanced retained surfacing | Load `/analysis` with canonical normalized `advancedAnalysis` present and absent | frontend | targeted unit plus manual runtime validation | `/analysis` keeps its baseline retained sections honest when `advancedAnalysis` is absent, and when present it surfaces all currently normalized advanced families through cards plus review filters without introducing route-local persistence or raw payload mounting. | `.recovery/reports/d3-a1-analysis-advanced-surfacing-implementation-report-latest.md`; `src/__tests__/unit/features/analysis/pages/AnalysisPage.test.tsx`; `src/__tests__/unit/features/analysis/pages/analysisPageModel.test.ts`; `npm run verify:retained-pages:unit` | Pass only if the advanced cards come from normalized `ProjectKnowledge.advancedAnalysis`, filters behave, baseline sections still render, and broader route rollout stays untouched |
| `/plot` advanced plot signals and drawer context | Load `/plot` with canonical normalized `advancedAnalysis` present, absent, unrelated, and scene-summary-sparse | frontend | targeted unit plus manual runtime validation | `/plot` keeps `Plot Overview`, `Story Signals`, `Outline Snapshot`, and `Timeline Beats` intact when `advancedAnalysis` is absent, and when present it surfaces the bounded `Advanced Plot Signals` section with the approved summary cards, family filters, reset action, and retained expandable detail rows sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis`. The selected outline-beat drawer may also surface bounded `Related Advanced Plot Context` sourced only from retained beat character or theme overlap against canonical normalized `storyStructure`, with honest absent, document-fallback, and unrelated states that do not change the baseline drawer detail. | `.recovery/reports/adv-003-p1-plot-advanced-signals-implementation-report-latest.md`; `.recovery/reports/deeper-plot-analysis-implementation-report-latest.md`; `src/__tests__/unit/features/plot/pages/PlotPage.test.tsx`; `npm run verify:retained-pages:unit` | Pass only if only the approved advanced families surface, filters and reset behave, retained expandable evidence still works, selected-beat context stays route-bounded and honest, no raw endpoint payloads are mounted, and broader route rollout stays untouched |
| `/characters` advanced character lens | Load `/characters` with canonical normalized `advancedAnalysis` present and absent | frontend | targeted unit plus manual runtime validation | `/characters` keeps the baseline retained list and canonical evidence-driven character detail surface intact when `advancedAnalysis` is absent, and when present it surfaces the bounded `Advanced Character Lens` section in `CharacterEditor` for the matched selected character only. The section must use only canonical normalized `characterArchetypes`, show honest compact states when advanced data is absent or unmatched, and keep `CharacterList` unchanged. | `.recovery/reports/adv-003-p2-characters-advanced-character-lens-implementation-report-latest.md`; `src/__tests__/unit/features/characters/components/CharacterEditor.test.tsx`; `npm run verify:retained-pages:unit` | Pass only if only the approved matched-character fields surface, absent and unmatched states stay honest, baseline list/detail behavior remains intact, no raw endpoint payloads are mounted, and broader route rollout stays untouched |
| `/chapters` advanced chapter context | Load `/chapters` with canonical normalized `advancedAnalysis.storyStructure` present, absent, and unrelated | frontend | targeted unit plus manual runtime validation | `/chapters` keeps the baseline retained chapter feed plus selected-summary workspace intact when `advancedAnalysis` is absent, and when canonical normalized `storyStructure` is present it surfaces the bounded `Advanced Chapter Context` subsection in `ChaptersPage` selected-summary only. The section must use only the approved `storyStructure` fields, compute related rows only from retained chapter character/theme overlap, cap rows at `3` in stored order, show separate `Character matches` and `Theme matches` chips, and keep honest compact absent and unrelated states without changing the chapter feed. | `.recovery/reports/adv-003-p3-chapters-advanced-chapter-context-implementation-report-latest.md`; `src/__tests__/unit/components/pages/ChaptersPage.test.tsx`; `npm run verify:retained-pages:unit` | Pass only if only the approved `storyStructure` fields surface, absent and unrelated states stay honest, row cap/order are preserved, the chapter feed remains unchanged, no raw endpoint payloads are mounted, and broader route rollout stays untouched |
| `/locations` advanced location context | Load `/locations` with canonical normalized `advancedAnalysis.storyStructure` present, absent, and unrelated | frontend | targeted unit plus manual runtime validation | `/locations` keeps the baseline retained atlas intact when `advancedAnalysis` is absent, and when canonical normalized `storyStructure` is present it surfaces the bounded `Advanced Location Context` subsection inside each atlas card only. The section must use only the approved `storyStructure` fields, compute related rows only from retained connected-character overlap or deduped accepted-scene theme overlap, cap rows at `2` in stored order, show separate `Character matches` and `Theme matches` chips, and keep honest absent and unrelated handling without redesigning the route. | `.recovery/reports/adv-003-p4-locations-advanced-location-context-implementation-report-latest.md`; `src/__tests__/unit/features/locations/pages/EnhancedLocationsPage.test.tsx`; `npm run verify:retained-pages:unit` | Pass only if only the approved `storyStructure` fields surface, absent and unrelated states stay honest, row cap/order are preserved, baseline atlas behavior remains intact, no raw endpoint payloads are mounted, and broader route rollout stays untouched |
| Advanced character-analysis pytest | Run advanced-only NLP pytest path | advanced-nlp | existing automated | `pytest src/nlp_backend/test_character_analysis.py -v` passes. | Advanced pytest run | This validates the optional advanced stack only |

## Archived Or Non-Authoritative Test Surfaces

| Path Or Command | Disposition | Why |
| --- | --- | --- |
| `e2e/*.spec.ts`; `e2e/tests/**/*` | archived/reference-only | [playwright.config.ts](../playwright.config.ts) scopes the active browser suite to `e2e/smoke`, so these older browser specs are outside retained product-complete proof |
| `npm run test:unit`; `npm run test:integration` | mixed legacy inventory | These commands still sweep broad historical test trees and are useful only case-by-case until a smaller retained subset is explicitly adopted |
| `tests/**/*`; `src/tests/**/*`; `src/__tests__/integration/**/*`; `src/__tests__/e2e/**/*` | mixed legacy/reference inventory | These trees contain broad historical coverage, duplicated migrated tests, and backup-style inventories that are not part of the retained verification authority today |

## Old-Branch Fixtures And References

| Reference | Current Use In Testing |
| --- | --- |
| Casablanca sample project | Current canonical retained sample fixture for dashboard exploration; old-branch material remains reference-only |
| Star Wars worldbuilding sample | Current canonical retained sample fixture for worldbuilding-oriented sample exploration; old-branch material remains reference-only |
| Multi-Project Analytics sample | Current canonical retained sample fixture as a single-project analytics-flavored sample; old-branch analytics demo remains reference-only |
| Harry Potter Chamber sample | Current canonical retained sample fixture for narrative-structure exploration and promoted-legacy sample verification; legacy chamber assets remain reference-only |
| Harry Potter analysis component and mock data | Future analysis fixture reference only after analysis routes are promoted |
| Collaboration demo | Behavior reference only; not a current UI pass target |
| Old locations and worldbuilding specs | Reference for future richer flows, not current clean-branch acceptance |

## Next Automation Candidates

- Dedicated `/characters` browser smoke on a saved-draft project
- Deeper retained search-to-editor workflow smoke
- Broader alias and archived-route redirect sweep
- Broader shipped-sample retained-page smoke beyond the dashboard, editor, and project-settings lifecycle proof
- Browser smoke that exercises template-backed project creation beyond the retained unit proof

Do not automate yet:

- Old worldbuilding behaviors beyond the current retained summary routes
- Collaboration demo behavior beyond websocket liveness
- Any old search or analysis flow that depends on ambient or unpromoted runtime trees

## Release-Proof Set Lock (2026-03-27)

The final required release-proof set is:

| Command | Required | Purpose |
| --- | --- | --- |
| `npm run verify:retained-pages:unit` | yes | Retained-page unit coverage: dashboard, samples, characters, chapters, locations, analysis, plot, progress, worldbuilding, visualization, project-settings, version-history |
| `npm run verify:default-gate` | yes | Head-runtime closure, targeted unit gate, retained integration workflow gate |
| `npm run test:routes` | yes | Browser route sweep: 5 specs covering characters, plot-outline alias, retained topology, utility routes, worldbuilding routes |
| `npm run test:e2e:smoke` | yes (when frontend available) | Full browser smoke: 8 specs covering saved-draft knowledge, legacy export, export fallback, sample lifecycle, and all route sweeps |

This proof set was verified green on 2026-03-27 after STABILITY-02 timeout fixes.

Infra-only exceptions documented with evidence:
- Dart Sass `legacy-js-api` deprecation warnings appear during Vite startup but have no runtime impact and do not block any proof command.
- Dashboard MUI `act(...)` warnings remain monitor-only — pre-existing, from MUI ButtonBase/TouchRipple, no product regression.
- React Router v6 future-flag warnings remain monitor-only — pre-existing, from MemoryRouter in tests, no product regression.
