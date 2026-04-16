# Feature Surface Map

This document locks the current routed feature surface for post-release-candidate product-completion work. It separates current committed behavior from the required product-completion disposition so later tasks do not treat tracked-safe placeholders or shells as acceptable end states.

## Source Of Truth

- Current expected behavior comes from committed code in this worktree, especially [src/App.tsx](../src/App.tsx), the tracked runtime pages, and the active service runtimes.
- [PRODUCT_COMPLETION_MASTER_PLAN.md](../PRODUCT_COMPLETION_MASTER_PLAN.md) defines the product-completion route dispositions that this document now mirrors.
- [E:\project - Copy](/E:/project%20-%20Copy) is reference-only. Old-branch examples can inform fixtures, richer intent, and future tests, but they do not redefine current code or post-RC route scope.
- Placeholder and shell routes describe the current committed baseline only. They are not accepted product-complete resting states unless the product-completion plan explicitly promotes them.
- Export remains legacy-first. `currentProject.content` is still the primary export source, with `aggregated_documents` as the fallback.
- Draft-to-knowledge ingestion reads saved project documents, not the unsaved editor buffer.
- Sample and demo data are not assumed isolated from live flows.

## Status Legend

- `complete`: retained route already verified to the current release-candidate baseline.
- `partial`: retained route with real implementation that still needs product-complete closure.
- `archived`: route removed from the current routed product surface and covered only by router fallback or documentation.
- `shell`: intentionally shallow routed surface with committed UI, but not yet product-complete.
- `placeholder`: routed fallback using [src/runtime/pages/FeatureSurfacePage.tsx](../src/runtime/pages/FeatureSurfacePage.tsx).
- `service-only`: non-page runtime surface reached through HTTP or WebSocket.

## Product-Completion Disposition Legend

- `retain`: keep the route as-is unless a new regression is proven.
- `retain and complete`: the route stays in the product surface and must reach product-complete behavior.
- `promote and complete`: the current shell or placeholder is only a baseline; the route must become a real retained feature.
- `merge into ...`: the current alias route is not a retained destination and must disappear into the named destination route.
- `archive/remove`: the route is not retained in the routed product surface.

## Runtime Defaults

- Frontend: `npm run dev` on port `3001`
- Node API: `npm run dev:api` on port `3000`
- Simple NLP default: `python main.py` in `src/nlp_backend` on port `8000`
- Advanced NLP: opt-in with `NLP_BACKEND_MODE=advanced`
- WebSocket: `npm run ws-server` on `localhost:8080`

## Product-Completion Route Disposition Inventory

| Route | Current Owner | Current Status | Product-Completion Disposition | Execution Track |
| --- | --- | --- | --- | --- |
| `/` | `DashboardPage` | complete | retain | baseline retained |
| `/dashboard` | `DashboardPage` | complete | retain | baseline retained |
| `/editor` | `RuntimeEditorPage` | partial | retain and complete | `FEAT-01` |
| `/characters` | `EnhancedCharactersPage` | partial | retain and complete | `FEAT-01` |
| `/chapters` | `ChaptersPage` | partial | retain and complete | `FEAT-01` |
| `/locations` | `EnhancedLocationsPage` | partial | retain and complete | `FEAT-01` |
| `/timeline` | `RuntimeTimelinePage` | partial | retain and complete | `FEAT-01` |
| `/project-settings` | `RuntimeProjectSettingsPage` | partial | retain and complete | `FEAT-01` |
| `/settings` | `Settings` redirect alias | complete | merge into `/project-settings` | `ROUTE-01` |
| `/export` | `RuntimeExportPage` | complete | retain | baseline retained |
| `/version-history` | `RuntimeVersionHistoryPage` | partial | retain and complete | `FEAT-01` |
| `/visualization` | `RuntimeVisualizationPage` | partial | retain and complete | `FEAT-01` |
| `/search` | `SearchPage` | complete | retain | `ROUTE-01` |
| `/help` | `HelpPage` | complete | retain | `ROUTE-01` |
| `/analysis` | `AnalysisPage` | complete | retain | `ROUTE-02`, `FEAT-02` |
| `/analytics` | `Navigate` redirect alias | complete | merge into `/analysis` | `ROUTE-02` |
| `/themes` | `Navigate` redirect alias | complete | merge into `/analysis` | `ROUTE-02` |
| `/plot` | `PlotPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/plot-outline` | `Navigate` redirect alias | complete | merge into `/plot` | `ROUTE-03` |
| `/history` | `Navigate` redirect alias | complete | merge into `/worldbuilding/history` | `ROUTE-03` |
| `/cultures` | `Navigate` redirect alias | complete | merge into `/worldbuilding/cultures` | `ROUTE-03` |
| `/politics` | `Navigate` redirect alias | complete | merge into `/worldbuilding/politics` | `ROUTE-03` |
| `/geography` | `Navigate` redirect alias | complete | merge into `/worldbuilding/geography` | `ROUTE-03` |
| `/worldbuilding` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/cultures` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/politics` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/history` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/geography` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/systems` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/economy` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/worldbuilding/religion` | `WorldbuildingPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/economy` | `Navigate` redirect alias | complete | merge into `/worldbuilding/economy` | `ROUTE-03` |
| `/religion` | `Navigate` redirect alias | complete | merge into `/worldbuilding/religion` | `ROUTE-03` |
| `/belief-system` | `Navigate` redirect alias | complete | merge into `/worldbuilding/religion` | `ROUTE-03` |
| `/systems` | `Navigate` redirect alias | complete | merge into `/worldbuilding/systems` | `ROUTE-03` |
| `/goals` | `Navigate` redirect alias | complete | merge into `/progress` | `ROUTE-03` |
| `/progress` | `ProgressPage` | complete | retain | `ROUTE-03`, `FEAT-02` |
| `/collaboration` | router fallback | archived | archive/remove | `ROUTE-04` |
| `*` | router redirect | complete | retain | baseline retained |

## Current Committed Route Inventory

### Dashboard And Project Lifecycle

| Route | Owner | Status | Project Required | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | `DashboardPage` | complete | No | frontend | Dashboard loads, shows user and sample projects, supports blank and template-backed project creation, opens shipped samples as read-only retained analysis projects, and supports copying samples into editable local projects. | Playwright smoke; dashboard integration spec; targeted sample lifecycle plus project-creation unit coverage |
| `/dashboard` | `DashboardPage` | complete | No | frontend | Same as `/`; current project selection is preserved through local storage bootstrap, and the dashboard remains the canonical entrypoint for blank/template-backed creation plus shipped sample open/copy behavior. | Playwright smoke; dashboard integration spec; targeted sample lifecycle plus project-creation unit coverage |
| `/editor` | `RuntimeEditorPage` | partial | Yes | frontend | Opens the active project, allows editing, and persists saved draft content into project documents and legacy content. | Playwright smoke |
| `/project-settings` | `RuntimeProjectSettingsPage` | partial | Yes | frontend | Loads tracked-safe metadata and export settings editor for the active project, keeps shipped samples read-only, and exposes reset-to-pristine for copied samples only. | Manual route sweep; code-backed save path; targeted sample lifecycle unit coverage |
| `/export` | `RuntimeExportPage` | complete | Yes | frontend | Shows export preview, identifies `legacy_content` or `aggregated_documents`, and downloads the export payload. | Playwright smoke |
| `/version-history` | `RuntimeVersionHistoryPage` | partial | Yes | frontend | Lists saved document snapshots from persisted project documents. Preview and restore remain disabled. | Manual route sweep |
| `/settings` | `Settings` redirect alias | complete | No | frontend | Redirects to `/project-settings` and lands on the retained project settings editor instead of maintaining a separate stale settings runtime. | `npm run test:routes` |

### Story Surfaces

| Route | Owner | Status | Project Required | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/characters` | `EnhancedCharactersPage` | partial | Yes | frontend; node-api + simple-nlp optional | Renders knowledge-backed character summaries derived from saved project documents when knowledge is available. The selected character detail surface now includes a bounded `Advanced Character Lens` in `CharacterEditor` when canonical normalized `advancedAnalysis.characterArchetypes` contains a matched entry, while honest compact states preserve the baseline detail flow when advanced data is absent or unmatched. | `npm run verify:retained-pages:unit`; targeted `CharacterEditor` unit coverage; manual `/characters` validation |
| `/chapters` | `ChaptersPage` | partial | Yes | frontend; node-api + simple-nlp optional | Renders chapter-oriented knowledge summaries from saved project documents. The selected-summary workspace now includes a bounded `Advanced Chapter Context` subsection sourced only from canonical normalized `advancedAnalysis.storyStructure` when retained chapter character or theme coverage overlaps stored structure rows, while honest compact absent and unrelated states preserve the baseline chapter summary, chronology, and coverage flow. | `npm run verify:retained-pages:unit`; targeted `ChaptersPage` unit coverage; manual `/chapters` validation |
| `/locations` | `EnhancedLocationsPage` | partial | Yes | frontend; node-api + simple-nlp optional | Renders knowledge-backed locations from saved project documents. When canonical normalized `advancedAnalysis.storyStructure` is present, each atlas card now includes a bounded `Advanced Location Context` subsection that surfaces only related rows by retained character or theme overlap, with honest absent and unrelated handling that preserves the baseline card content. | `npm run verify:retained-pages:unit`; `npm run test:e2e:smoke`; manual `/locations` validation |
| `/timeline` | `RuntimeTimelinePage` | partial | Yes | frontend; node-api + simple-nlp optional | Renders time cues and timeline summaries from saved project documents. | Playwright smoke |
| `/visualization` | `RuntimeVisualizationPage` | partial | Yes | frontend; node-api + simple-nlp optional | Shows a retained visualization surface with `Inspect Focus`, `Entity Focus`, `Scene Signal Map`, and `Timeline Cue Map` built from canonical project knowledge. It remains knowledge-backed only; no bounded advanced-analysis surface is approved on this route. | Manual route sweep |
| `/search` | `SearchPage` | complete | No | frontend; saved project knowledge optional | Searches the active project's saved documents, retained knowledge entities, scene summaries, and timeline signals. In `All Sources` only, it now adds a bounded secondary `Advanced Search Signals` section sourced only from canonical normalized `advancedAnalysis.characterArchetypes` and `advancedAnalysis.storyStructure`, while leaving `Top Match`, `Match Snapshot`, popup scopes, and the grouped retained taxonomy unchanged. Without an active project, it presents a local-first guidance state and dashboard CTA. | targeted `SearchPage` unit coverage; `npm run test:routes`; manual `/search` validation |
| `/analysis` | `AnalysisPage` | complete | Yes | frontend; node-api + simple-nlp optional | Loads the retained analysis overview for the active project from saved documents and retained project knowledge, surfaces analytics and theme summaries, and now renders normalized advanced-analysis cards plus review filters on `/analysis` only when canonical `advancedAnalysis` is present. When `advancedAnalysis` is absent, the retained baseline sections remain the honest default. | `npm run test:routes`; `npm run verify:project-knowledge`; targeted retained analysis page and model unit coverage |
| `/analytics` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/analysis?view=analytics` and lands on the retained analysis surface instead of a standalone placeholder route. | `npm run test:routes` |
| `/themes` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/analysis?view=themes` and lands on the retained analysis surface instead of a standalone placeholder route. | `npm run test:routes` |

### Help Surface And Router Fallback

| Route | Owner | Status | Project Required | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/help` | `HelpPage` | complete | No | frontend | Loads the retained help surface with searchable guidance for dashboard, editor, search, export, and project settings workflows. It does not revive ambient analysis or collaboration trees. | `npm run test:routes`; `npm run test:e2e:smoke` |
| `*` | Router redirect | complete | No | frontend | Any unmatched route redirects to `/dashboard`. | Code-only from route definition |

### Promoted Plot, Progress, And Worldbuilding Surfaces

| Route | Owner | Status | Project Required | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/plot` | `PlotPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained plot surface with `Plot Overview`, `Story Signals`, bounded `Advanced Plot Signals`, `Outline Snapshot`, and `Timeline Beats` derived from saved project documents and retained project knowledge. When canonical normalized `advancedAnalysis.storyStructure` is present, the selected outline-beat drawer now also surfaces a bounded `Related Advanced Plot Context` subsection sourced only from retained beat character or theme overlap with stored structure rows, while honest absent, document-fallback, and unrelated states preserve the baseline plot flow. | `npm run test:routes`; `npm run test:e2e:smoke`; targeted retained plot page unit coverage |
| `/plot-outline` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/plot?view=outline` and lands on the retained plot surface with the outline-specific alias messaging visible. | `npm run test:routes` |
| `/progress` | `ProgressPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained progress surface with `Progress Overview`, `Goals Snapshot`, `Milestone Tracking`, and `Recent Activity` derived from saved project documents and retained project knowledge. | `npm run test:routes`; `npm run test:e2e:smoke`; targeted retained progress page unit coverage |
| `/goals` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/progress?view=goals` and lands on the retained progress surface with the goals-specific alias messaging visible. | `npm run test:routes` |
| `/worldbuilding` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained worldbuilding overview with summary metrics, section highlights, and recent context from saved project documents and retained project knowledge. | `npm run test:routes`; `npm run test:e2e:smoke`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/cultures` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Cultures` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/politics` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Politics` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/history` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding History` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/geography` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Geography` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/systems` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Systems` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/economy` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Economy` section surface and section-specific summary cards. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/worldbuilding/religion` | `WorldbuildingPage` | complete | Yes | frontend; saved project knowledge optional | Loads the retained `Worldbuilding Religion` section surface and belief-system alias messaging when requested. | `npm run test:routes`; targeted retained worldbuilding page unit coverage |
| `/history` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/history` and lands on the retained history section instead of a standalone placeholder route. | `npm run test:routes` |
| `/cultures` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/cultures` and lands on the retained cultures section instead of a standalone placeholder route. | `npm run test:routes` |
| `/politics` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/politics` and lands on the retained politics section instead of a standalone placeholder route. | `npm run test:routes` |
| `/geography` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/geography` and lands on the retained geography section instead of a standalone placeholder route. | `npm run test:routes` |
| `/economy` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/economy` and lands on the retained economy section instead of a standalone placeholder route. | `npm run test:routes` |
| `/religion` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/religion` and lands on the retained religion section instead of a standalone placeholder route. | `npm run test:routes` |
| `/belief-system` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/religion?view=belief-system` and lands on the retained religion section with belief-system alias messaging visible. | `npm run test:routes` |
| `/systems` | `Navigate` redirect alias | complete | Yes | frontend | Redirects to `/worldbuilding/systems` and lands on the retained systems section instead of a standalone placeholder route. | `npm run test:routes` |
 
### Archived Routed Surfaces

| Route | Owner | Status | Project Required | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `/collaboration` | Router fallback | archived | No | frontend | No standalone collaboration route remains. Navigating to `/collaboration` falls through to the wildcard router redirect and lands on `/dashboard`. | `npm run test:routes` |

## Service-Only Runtime Surfaces

| Surface | Status | Runtime Dependencies | Expected Result Now | Evidence |
| --- | --- | --- | --- | --- |
| `GET /api/health` | service-only | node-api | Returns API health, timestamp, and uptime. | Direct API verification |
| `POST /api/auth/login` | service-only | node-api | Accepts the configured local fixture credentials when `AUTH_ENABLE_FIXTURE_LOGIN=true` and returns a mock token and user payload. | Direct API verification |
| `POST /api/analysis/text` | service-only | node-api | Returns authenticated mock text-analysis payload. | Direct API verification |
| `GET /api/analysis/health` | service-only | node-api | Returns analysis subrouter health. | Direct API verification |
| `GET /api/analysis/types` | service-only | node-api | Returns supported analysis types. | Direct API verification |
| `POST /api/analysis/themes` | service-only | node-api; simple-nlp | Returns theme analysis from the NLP backend. | `verify:nlp:simple`; direct API verification |
| `POST /api/analysis/dramatica` | service-only | node-api; advanced-nlp optional | Returns structured Dramatica analysis when advanced mode is enabled. Its output is normalized into canonical `ProjectKnowledge.advancedAnalysis` for retained `/analysis`, bounded `/plot`, bounded selected-character `/characters`, bounded selected-summary `/chapters`, bounded atlas-card `/locations`, and bounded secondary `/search` advanced-signal surfacing; no retained route mounts the raw payload. | `verify:nlp:advanced` |
| `POST /api/analysis/projects/:projectId/ingest-draft` | service-only | node-api; simple-nlp | Ingests saved project documents into project knowledge candidates. | Direct API verification |
| `GET /api/analysis/projects/:projectId/knowledge` | service-only | node-api; simple-nlp | Returns stored knowledge for the project. | Direct API verification |
| `GET /api/analysis/projects/:projectId/review-queue` | service-only | node-api; simple-nlp | Returns knowledge candidates below auto-accept thresholds. | Direct API verification |
| `POST /api/analysis/projects/:projectId/review/:itemId/accept` | service-only | node-api; simple-nlp | Accepts a pending knowledge candidate into the project knowledge set. | Code-only from route definition |
| `POST /api/analysis/projects/:projectId/review/:itemId/reject` | service-only | node-api; simple-nlp | Rejects a pending knowledge candidate. | Code-only from route definition |
| `POST /api/analysis/projects/:projectId/reanalyze` | service-only | node-api; simple-nlp | Re-runs project knowledge analysis using saved documents. | Code-only from route definition |
| `GET /api/analysis/metrics` | service-only | node-api | Returns in-memory analysis metrics. | Code-only from route definition |
| `GET http://localhost:8080/health` | service-only | websocket | Returns WebSocket server health and connection counts. | Direct WebSocket verification |
| `ws://localhost:8080` | service-only | websocket | Supports connection, welcome message, room join/leave, collaboration update, broadcast, and ping/pong. On this workstation the authoritative check is `localhost`, not `127.0.0.1`. | Direct WebSocket verification |
| `NLP_BACKEND_MODE=advanced` | service-only | advanced-nlp | Advanced NLP stays opt-in and must not be treated as the default expected path. | `verify:nlp:advanced`; advanced pytest |

## Canonical Sample Fixtures And Old-Branch References

| Example | Primary Source | Classification | Feature Area Demonstrated | Clean-Branch Status | Recommended Test Use |
| --- | --- | --- | --- | --- | --- |
| Casablanca sample project | current `src/features/dashboard/services/sampleProjectSeeds.ts`; old-branch sample material remains reference-only | fixture | Dashboard sample exploration, character validation, relationships, and canonical retained knowledge seeding | implemented as a canonical read-only sample | Current automated and manual fixture |
| Star Wars worldbuilding sample | current `src/features/dashboard/services/sampleProjectSeeds.ts`; old-branch sample material remains reference-only | fixture | Worldbuilding, factions, politics, systems, geography, and canonical retained knowledge seeding | implemented as a canonical read-only sample | Current manual and future broader automation fixture |
| Multi-Project Analytics sample | current `src/features/dashboard/services/sampleProjectSeeds.ts`; old-branch analytics demo remains reference-only | fixture | Single-project analytics-flavored retained sample on the canonical persistence path | implemented as a canonical read-only sample | Current manual and future lifecycle fixture |
| Harry Potter Chamber sample | current `src/features/dashboard/services/sampleProjectSeeds.ts`; legacy chamber assets remain reference-only | fixture | Narrative-structure exploration, mystery progression, and accepted/polished canonical retained knowledge seeding | implemented as a canonical read-only sample | Current automated canonical sample fixture |
| Harry Potter analysis component | old-branch `src/features/analysis/components/HarryPotterAnalysis.tsx` | reference | Thematic analysis, narrative significance, curated character commentary | not implemented | Documentation-only reference |
| Harry Potter analysis mock data | old-branch `src/features/analysis/__mocks__/characterData.ts`, `narrativeData.ts`, `themeData.ts` | fixture | Character, narrative, and theme analysis fixture content | not implemented | Future API or UI fixture if analysis routes are promoted |
| Collaboration demo | old-branch `src/features/collaboration/demo/CollaborationDemo.tsx` | demo-only | Realtime editing, presence, conflict count, room sharing | archived route | Behavior reference only |
| Dashboard sample helper | old-branch `src/tests/integration/helpers/sampleProjects.ts` | fixture | Sample card exploration and cache reset | implemented | Future automation candidate |
| Locations sample helper | old-branch `src/tests/integration/helpers/locations.ts` | reference | Old sample-data locations search and chip filtering | not implemented | Documentation-only until sample-data locations return |
| Search to editor workflow | old-branch `src/tests/integration/search-to-editor.workflow.spec.tsx` | reference | Search workspace with mixed user and sample results | partially implemented | Future deeper automation reference beyond the retained local-first search surface |
| Worldbuilding geography to locations workflow | old-branch `src/tests/integration/worldbuilding-geography-to-locations.workflow.spec.tsx` | reference | Geography filters and worldbuilding-to-locations handoff | retained summary route only | Documentation-only until a later task intentionally restores a deeper geography-to-locations workflow |

## Feature-Area Expectations

### Dashboard And Project Lifecycle

- Expected to work now: Dashboard loads real and sample projects, supports blank and template-backed project creation, opens shipped samples as read-only retained analysis projects, and supports copy-to-edit plus copied-sample reset through the canonical local project path.
- Expected to work now: Template-backed creation stores the selected template in canonical project metadata and seeds starter documents through the same saved-document persistence path used by blank projects.
- Future or richer reference: The old branch contains more elaborate sample analytics dashboards and guided sample showcase behavior, but those are not current pass criteria.

### Story Surfaces And Saved-Draft Knowledge

- Expected to work now: Editor saves into persisted project documents, and tracked story surfaces consume saved-document knowledge, not the unsaved editor buffer.
- Future or richer reference: Old-branch sample-data world surfaces such as Hogwarts-based location listings are references only unless the clean branch explicitly restores them.

### Export

- Expected to work now: Export prefers legacy `currentProject.content`; if legacy content is absent, export falls back to `aggregated_documents`.
- Future or richer reference: Old branch export-adjacent samples can inspire fixtures, but they do not replace the current legacy-first contract.

### Settings, Search, Help, And Project Admin

- Expected to work now: `/project-settings`, `/version-history`, `/visualization`, retained `/search`, and retained `/help` load committed tracked surfaces without crashing. Retained `/search` now also surfaces bounded `Advanced Search Signals` in `All Sources` only when canonical normalized `advancedAnalysis` contains approved matches. `/settings` now forwards to `/project-settings` instead of keeping a separate advanced-settings runtime.
- Future or richer reference: Broader old-branch search workspaces and the obsolete standalone settings runtime are not current requirements.

### Analysis, Plot, Characters, Progress, And Worldbuilding Summary Surfaces

- Expected to work now: `/analysis`, `/plot`, `/characters`, `/progress`, `/worldbuilding`, and the retained `/worldbuilding/*` section routes load committed summary surfaces derived from saved project documents and retained project knowledge. `/analysis` surfaces normalized advanced-analysis cards plus review filters when canonical `advancedAnalysis` is present, `/plot` surfaces bounded `Advanced Plot Signals` plus a selected-beat `Related Advanced Plot Context` subsection inside the outline drawer when canonical story-structure rows overlap retained beat coverage, and `/characters` now surfaces a bounded `Advanced Character Lens` inside `CharacterEditor` for the selected matched character only. Their alias routes still redirect into the retained destination instead of rendering standalone placeholders.
- Future or richer reference: Old branch analysis, worldbuilding, plot, and progress examples remain reference only until a later task intentionally restores deeper workflows beyond the current retained summary surfaces.

### API-Backed Services

- Expected to work now: Node API health, auth, analysis types, text analysis, theme analysis, project ingest, project knowledge, and review queue endpoints respond through the canonical Node API runtime.
- Future or richer reference: Advanced NLP remains optional and should only raise expectations for explicitly advanced-mode validation.
- Future or richer reference: Broader retained advanced-analysis rollout beyond `/analysis`, the bounded `/plot` slice, the bounded `/characters` selected-character lens, the bounded `/chapters` selected-summary context, the bounded `/locations` atlas-card context, and the bounded `/search` advanced-result section stays deferred after `ADV-003-P5`; no other retained route currently surfaces the canonical `advancedAnalysis` bundle.

### Collaboration And Realtime

- Expected to work now: WebSocket health and connection work on `localhost:8080`, while `/collaboration` is no longer a routed product surface and falls through to `/dashboard`.
- Future or richer reference: The old collaboration demo shows room, presence, and conflict behavior that remains outside the current clean-branch routed UI.
