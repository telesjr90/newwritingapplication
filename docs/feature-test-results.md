# Feature Test Results

Date: March 24, 2026

Baseline references:
- Docs-only feature map batch: `9487f20`
- Execution branch: `codex/feature-test-execution`
- Runtime baseline: [E:\project-test-readiness](/E:/project-test-readiness)

This document records the clean-branch measurement baseline plus later authority-only verification updates. Placeholder and shell route passes remain evidence of current committed behavior; they are not product-complete acceptance by themselves.

## Preflight

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | none | `npm run verify:default-gate` | pass | Targeted unit and integration baseline gate passed on the clean branch. |
| March 24, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap and canonical runtime closure passed without ambient-file dependency. |

## Post-RC Authority Lock

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `npm run routes:status` | pass | `tools/generate-routes-status.js` now reports the current route tree directly from `src/App.tsx`; the command listed 39 routed entries and the routed surface bound to each path. |
| March 25, 2026 | frontend | `npm run test:routes` | pass | Standalone route sweep passed on rerun after an initial non-reproduced miss on the `Project Settings` heading. The same route-sweep spec also passed in the full smoke suite, so no new route regression is currently proven. |
| March 25, 2026 | frontend | `npm run test:e2e:smoke` | pass | Browser smoke passed dashboard routing, editor save/reload, saved-document knowledge, export legacy path, export fallback, and the committed route-sweep coverage. |

## Post-RC Runtime Classification

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure passed for the retained roots `src/main.tsx`, `src/App.tsx`, and `src/api/server.ts`, visiting 140 tracked files without ambient-file dependency. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell run passed head-runtime closure, the targeted unit gate, and the representative integration workflow gate after the first sandbox attempt hit a local `spawn EPERM` restriction during Vitest startup. No product regression was proved. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Project-knowledge verification passed against the canonical API bridge with `candidates=17` and `reviewQueue=17`, confirming the saved-document ingest contract still holds under the classified runtime map. |

## Post-RC Debt And Warning Classification

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `rg -n "TODO\|FIXME\|HACK\|XXX" src electron --glob '!**/node_modules/**' --glob '!**/*.test.*' --glob '!**/*.spec.*'` | pass | Marker scan remained stable at 70 occurrences across 33 files. The classified ledger in `docs/technical/product-debt-warning-ledger.md` collapses that to 32 product-code files plus one waived test sentinel entry. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell run passed after the first sandbox attempt again hit `spawn EPERM` during Vitest startup. The debt-ledger batch introduced no product regression. |

## Post-RC Semgrep Scaffold

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `semgrep --version` | blocked | The current workspace has no Semgrep CLI on PATH, and `py -3 -m semgrep` plus `python -m semgrep` are also unavailable. `SEC-01` therefore lands the repo-side scaffold and baseline docs, but the first executable scan still depends on a local Semgrep install. |
| March 25, 2026 | none | `npm run semgrep:backend` | blocked | The new local runner in `tools/run-semgrep-backend.mjs` checks `semgrep`, `py -3 -m semgrep`, and `python -m semgrep` in that order, then exits with a clear install message when none are present. No CI/hooks or runtime behavior were added. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell rerun passed after the first sandbox attempt again hit the local `spawn EPERM` restriction during Vitest startup. The Semgrep scaffold batch introduced no product regression. |

## Post-RC Semgrep Baseline Triage

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `npm run semgrep:backend` | pass | The supported native PowerShell run succeeded after sandboxed `semgrep-core` proved unable to open the Windows certificate store. The executable backend-first baseline scanned 28 targets with 5 local rules and returned 4 findings: 2 `must-fix` findings in retained canonical auth/server code and 2 `informational` findings in the ambient `src/api/middleware/index.ts` stack. Anchoring `/.semgrep.yml` scan paths to `/src/...` removed the Semgrepignore v2 path-warning noise. |
| March 25, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure still passed after the Semgrep baseline triage batch. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell run passed after the first sandbox attempt again hit `spawn EPERM` during Vitest startup. The `SEC-02` triage batch introduced no product regression. |

## Post-RC Backend Security Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure still passed after the canonical auth/config hardening batch. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell run passed after the canonical auth/config hardening batch; no frontend regression was introduced. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | The canonical API passed login, authenticated text analysis, and theme analysis when started with explicit `JWT_SECRET`, `AUTH_ENABLE_FIXTURE_LOGIN=true`, and configured fixture credentials. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Project-knowledge verification still passed after the canonical auth/config hardening batch with `candidates=17` and `reviewQueue=17`. |
| March 25, 2026 | none | `npm run semgrep:backend` | pass | Native PowerShell Semgrep rerun returned only 2 remaining findings, both informational in ambient `src/api/middleware/index.ts`; the canonical auth/server `must-fix` findings are closed. |

## Post-RC Route Topology - Search, Help, And Settings

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure still passed after promoting the retained `/search` and `/help` surfaces and merging `/settings` into a redirect alias. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The supported native PowerShell run remained green after the route-topology batch; no unit or integration regression was introduced. |
| March 25, 2026 | frontend | `npm run test:routes` | pass | The first run exposed an invalid Sass directive order in `src/features/search/pages/SearchPage.module.scss`; after fixing that regression, route sweep confirmed `/settings` redirects to `/project-settings`, `/search` loads retained local-first search and returns saved-document results, and `/help` loads retained searchable guidance instead of shell messaging. |
| March 25, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full browser smoke remained green after the route-topology batch, so the promoted `/search` and `/help` surfaces and the `/settings` alias introduced no regression in the retained dashboard, editor, knowledge, or export flows. |

## Post-RC Route Topology - Analysis Family

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | none | `src/__tests__/unit/features/analysis/pages/analysisPageModel.test.ts` | pass | Targeted retained-analysis model coverage passed for alias view resolution, metric cards, theme spotlights, and pending-review rows after rerunning outside the sandbox because the first Vitest launch hit `spawn EPERM`. |
| March 25, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure passed after the retained analysis files were tracked; 146 visited files remained closed over the canonical roots. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after the retained analysis route and alias merge landed. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Re-ran after `ROUTE-02` through the explicit `C:\Program Files\nodejs\npm.cmd` path because the workstation's bare native PowerShell `npm` wrapper still points to a missing user-global `npm-cli.js`. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Re-ran after `ROUTE-02` through the explicit `C:\Program Files\nodejs\npm.cmd` path; saved-document ingest, stored knowledge, and review-queue verification stayed green with 17 candidates. |

## Post-RC Route Topology - Plot, Progress, And Worldbuilding

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | frontend | `npm run test:routes` | pass | The first run failed because `e2e/smoke/plot-outline-placeholder.spec.ts` still asserted the old placeholder contract for `/plot`; after updating that route spec to the retained alias contract, the rerun confirmed the retained `/plot`, `/progress`, and `/worldbuilding` destinations, the merged alias redirects, and the then-current `/collaboration` placeholder. |
| March 25, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full browser smoke remained green after the route-topology batch, so the retained plot, progress, and worldbuilding surfaces and their merged aliases introduced no regression in the retained dashboard, editor, knowledge, or export flows. |

## Post-RC Route Topology - Collaboration Archival

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | frontend | `npm run test:routes` | pass | Route sweep confirmed that `/collaboration` no longer resolves to a first-class route and now falls through to `/dashboard`, while the retained utility, analysis, plot, progress, and worldbuilding routes remained stable. |
| March 25, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after the routed collaboration surface was removed, so the archive decision introduced no unit or integration regression. |

## Post-RC Non-Core Surface Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `targeted FEAT-02 retained-page unit coverage` | pass | Targeted retained-page coverage passed for [AnalysisPage](../src/features/analysis/AnalysisPage.tsx), [PlotPage](../src/features/plot/pages/PlotPage.tsx), [ProgressPage](../src/features/progress/ProgressPage.tsx), and [WorldbuildingPage](../src/features/worldbuilding/WorldbuildingPage.tsx). The batch proved retained analysis alias messaging and refresh wiring, plot saved-document fallback, progress goals/milestones metrics, and worldbuilding section-specific highlight rows without reviving ambient trees. |
| March 26, 2026 | frontend | `npm run test:routes` | pass | Route sweep stayed green after FEAT-02 documentation alignment. The retained `/analysis`, `/plot`, `/progress`, and `/worldbuilding` destinations and their aliases still resolved through the committed canonical surfaces. |
| March 26, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full browser smoke remained green after FEAT-02, so the retained summary surfaces introduced no regression into the committed dashboard, editor, knowledge, or export flows. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Project-knowledge verification remained green after FEAT-02. Saved-document ingest, stored knowledge, and review-queue behavior stayed on the canonical API path with `candidates=17` and `reviewQueue=17`. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after FEAT-02. No retained unit or integration regression was introduced while closing the promoted non-core summary surfaces. |

## Post-RC Runtime Authority Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure remained green after `ARCH-01` aligned the runtime-authority docs. The retained runtime stayed anchored to `src/main.tsx`, `src/App.tsx`, and `src/api/server.ts` without reviving the ambient desktop, alternate API, or older analysis trees as canonical startup paths. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after `ARCH-01` reclassified the desktop, theme/provider, websocket, and ambient analysis surfaces as non-primary/reference-only. No retained unit or integration regression was introduced. |

## Post-RC Retained Marker Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `rg -n "TODO\|FIXME\|HACK\|XXX" src electron --glob '!**/node_modules/**' --glob '!**/*.test.*' --glob '!**/*.spec.*'` | pass | The live marker scan dropped to 60 occurrences across 23 files. No active retained product-code markers remained after `QUAL-01`; the remaining files were ambient/archive-oriented or explicitly waived support/test surfaces. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after the retained/shared marker cleanup and ledger refresh. No retained unit or integration regression was introduced. |

## Post-RC Warning And Tooling Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run lint:retained` | pass | The retained lint entrypoint now runs cleanly through the root `.eslintrc.cjs` file instead of failing on stale flat-config/module-loading assumptions. |
| March 26, 2026 | none | `npm run typecheck:retained` | pass | The retained TypeScript proof surface now centers on the canonical Node API runtime rooted at `src/api/server.ts`, and the strict param/auth issues exposed on that path were fixed in-task. |
| March 26, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure stayed green after the retained tooling and canonical API typing fixes. |
| March 26, 2026 | frontend | `npm run test:routes` | pass | Native route sweep stayed green after migrating the retained live SCSS modules from deprecated `@import` usage to `@use`, and no retained Sass deprecation warnings were emitted in the supported browser path. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after `QUAL-02`; only the pre-existing dashboard MUI `act(...)` warnings remained monitor-only. |

## Post-RC Test Matrix Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-unit suite passed 11 files / 27 tests for dashboard local data, new-project creation, character list, locations surface, retained utility pages, analysis alias/model behavior, plot, progress, and worldbuilding summary pages. The in-task NewProjectModal timing fix made the packaged run deterministic, and the matrix now points to one explicit command instead of historical “targeted retained page coverage” notes. |
| March 26, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure stayed green after packaging the retained-unit suite and tightening the matrix authority notes. |
| March 26, 2026 | frontend | `npm run test:routes` | pass | Route sweep remained green, including the dedicated retained characters route spec and the retained utility/worldbuilding sweeps that still live under the active `e2e/smoke` Playwright tree. |
| March 26, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full retained browser smoke remained green after the matrix closure updates, so the dashboard, editor, saved-draft knowledge, and export flows stayed stable. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green while the matrix was aligned to the final retained runtime and route surfaces. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | The documented native PowerShell default gate stayed green after `QUAL-03`; the pre-existing dashboard MUI `act(...)` warnings remained monitor-only. |

## Post-RC Sample Lifecycle Release Reconciliation

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-unit suite passed 13 files / 33 tests after adding canonical sample lifecycle coverage. The command now includes `canonicalSampleProjectService.test.ts` and `ProjectSettingsPage.sampleBehavior.test.tsx`, so retained proof explicitly covers shipped sample seeding, read-only provenance, copied-sample editability, and reset-to-pristine behavior. |
| March 26, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full retained browser smoke stayed green at 8 browser checks after adding the dedicated sample lifecycle spec. The browser path now proves shipped sample selection lands in retained `/analysis`, shipped samples stay read-only, copied samples route through the editable local project flow, and copied-sample reset uses the exact required warning while leaving the shipped sample pristine. |
| March 26, 2026 | supported native Windows PowerShell | `REL-02` release-doc sample lifecycle reconciliation | pass | `RELEASE_SCOPE.md`, `ACCEPTANCE_TESTS.md`, `RELEASE_CHECKLIST.md`, and the supporting retained verification docs now align to the landed canonical sample lifecycle. No active release-control doc still describes shipped samples as opening directly in `/editor`. |

## Canonical Source Verification Refresh

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npx vitest --config vitest.config.unit.ts run src/__tests__/unit/features/project/services/CanonicalSourceVerification.test.ts src/__tests__/unit/features/project/services/UnifiedProjectService.test.ts src/__tests__/unit/features/dashboard/services/canonicalSampleProjectService.test.ts src/__tests__/unit/features/export/services/ExportProjectAdapter.test.ts` | pass | The targeted retained-unit suite passed 4 files / 12 tests and now explicitly proves blank and template-backed project creation, shipped samples including `harry-potter-chamber`, sample copy/reset, real-project ingest through `ProjectDraftAdapter`, canonical knowledge persistence, and legacy-first export payload selection. |

## Broader Evidence Refresh

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run verify:default-gate` | blocked | The broader evidence rerun stopped at `verify:head-runtime-closure`, which still reports the canonical sample/provenance runtime files as not tracked in the git index for this worktree. No product-runtime regression was proved, but the default gate cannot be recorded as passing until the tracked-file state is reconciled. |
| March 26, 2026 | supported native Windows PowerShell | `npm run verify:default-gate` after tracking canonical sample runtime files | pass | After staging `canonicalSampleProjectService.ts`, `sampleProjectSeeds.ts`, and `projectProvenance.ts`, `verify:head-runtime-closure` passed for 9 roots / 127 visited files and the default unit plus integration gates stayed green. The broader evidence refresh is therefore fully green apart from the already-classified dashboard MUI `act(...)` warnings. |
| March 26, 2026 | frontend | `npm run test:routes` | pass | Route sweep stayed green at 5 browser checks during the broader evidence refresh, so the retained utility routes, characters route, worldbuilding topology, plot outline alias, and archived `/collaboration` fallback remained stable. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Simple NLP verification passed against the canonical API and documented local ports, confirming health, configured fixture auth, text analysis, and theme analysis on the current retained runtime. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document project-knowledge verification passed again during the broader evidence refresh with `candidates=17` and `reviewQueue=17`, so ingest, stored knowledge, and review-queue behavior remained stable on the canonical API path. |

## Post-RC Product Audit - Timeline Recovery

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/project/services/ProjectKnowledgeContract.test.ts src/__tests__/unit/features/timeline/services/TimelineKnowledgeAdapter.test.ts` | pass | Targeted compatibility coverage passed after tightening `hydrateProjectKnowledge()` so legacy stored knowledge records now normalize into full scene, signal, candidate, and validation-issue shapes. The batch also proves timeline attribution falls back safely when older scene summaries lack `sourceSpans`. |
| March 27, 2026 | none | `npm run verify:default-gate:unit` | pass | The retained default unit gate stayed green after the `/timeline` recovery slice, so the contract and adapter fixes introduced no regression into the dashboard, timeline, or export proof surfaces. |
| March 27, 2026 | frontend | seeded `/timeline` retained-route recheck on `http://127.0.0.1:3001` | pass | After reselecting the canonical `Harry Potter Chamber - Mystery Structure Showcase` sample from `/dashboard`, the retained `/timeline` route rendered knowledge-derived scene and signal events without hitting the error boundary and without duplicate React key warnings. The route recovered from a broken baseline to a usable, attributed retained surface. |

## Post-RC Product Audit - Analysis Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/analysis/pages/analysisPageModel.test.ts src/__tests__/unit/features/analysis/pages/AnalysisPage.test.tsx` | pass | Targeted retained-analysis coverage passed after adding scene highlights, timeline cue highlights, and validation-note surfacing to the canonical `/analysis` page model. The tests now prove that the retained route renders stronger saved-document intelligence instead of stopping at metric cards and theme rows alone. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/analysis` uplift, so the richer intelligence surfacing introduced no regression into dashboard, analysis, plot, progress, worldbuilding, locations, or core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/analysis` retained-route recheck on `http://127.0.0.1:3001` | pass | After reselecting the canonical `Harry Potter Chamber - Mystery Structure Showcase` sample from `/dashboard`, the retained `/analysis` route visibly surfaced `Story Signals`, `Scene Coverage`, `Timeline Cues`, and `Validation Signals` sections using canonical saved-document knowledge. The route now exposes scene summaries, timeline cues, and validation notes directly on the primary intelligence surface. |

## Post-RC Product Audit - Dashboard Entry Clarity

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/dashboard/pages/DashboardPage.test.tsx` | pass | Targeted dashboard coverage passed after adding explicit local-workspace versus shipped-sample entry messaging and replacing the misleading no-user-project empty state with honest create-or-copy guidance. |
| March 27, 2026 | none | `npm run verify:default-gate:unit` | pass | The retained default unit gate stayed green after the dashboard hierarchy slice, so the improved product-entry copy and styling introduced no regression into dashboard, timeline, or export proof surfaces. |
| March 27, 2026 | frontend | cold-start `/dashboard` retained-route recheck on `http://127.0.0.1:3001` | pass | The cold-start dashboard now opens with separate `Local Workspace` and `Shipped Samples` entry cards, explicit read-only sample messaging, and a `No local projects yet` state that offers `Create Local Project` and `Copy a Sample` paths instead of implying an active filter mismatch. The earlier mixed sample-plus-user `All Projects` count is no longer shown on the local-project list. |

## Post-RC Product Audit - Character Knowledge Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/characters/components/CharacterList.test.tsx src/__tests__/unit/features/characters/components/CharacterEditor.test.tsx src/__tests__/unit/features/characters/pages/EnhancedCharactersPage.test.tsx` | pass | Targeted character-route coverage passed after teaching the retained list to auto-select the first visible canonical character and replacing the shipped-sample detail pane with a real read-only profile surface. The new proof covers read-only messaging, canonical auto-selection, and knowledge-backed profile rendering. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/characters` uplift, so the knowledge-surface improvements introduced no regression into dashboard, analysis, plot, progress, worldbuilding, locations, or core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/characters` retained-route recheck on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/characters` with a selected accepted character, a read-only list header, and a real knowledge-backed profile pane instead of the earlier `No character selected` state and disabled edit form. The retained route now surfaces summary, background, traits, goals, conflicts, and notes directly from canonical project knowledge. |

## Post-RC Product Audit - Visualization Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/runtime/pages/RetainedCorePages.test.tsx` | pass | Targeted retained-runtime coverage passed after rebuilding `/visualization` around canonical entity focus, scene signal maps, and timeline cue maps. The runtime proof now checks that the route surfaces richer knowledge-backed sections instead of only summary chips. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/visualization` uplift, so the stronger intelligence surfacing introduced no regression into dashboard, analysis, plot, progress, worldbuilding, locations, characters, or the core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/visualization` retained-route recheck on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/visualization` with saved-document-backed metric cards, `Entity Focus`, `Scene Signal Map`, and `Timeline Cue Map` sections. The route visibly surfaces canonical character, location, theme, scene, and chronology signals instead of stopping at three disconnected chip groups. |

## Post-RC Product Audit - Timeline Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/timeline/services/TimelineKnowledgeAdapter.test.ts src/__tests__/unit/runtime/pages/RetainedCorePages.test.tsx` | pass | Targeted timeline and retained-runtime coverage passed after promoting chronology labels, source-kind metadata, and richer retained `/timeline` presentation. The proof now checks `Chronology Feed`, `Signal Overview`, source attribution, and scene-versus-cue labeling instead of only proving crash recovery. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/timeline` uplift, so the stronger chronology surfacing introduced no regression into dashboard, analysis, plot, progress, worldbuilding, locations, characters, visualization, or the core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/timeline` retained-route recheck on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/timeline` with saved-document-backed metric cards, a `Chronology Feed`, `Signal Overview`, and `Source Coverage`. The route visibly surfaces attributable scene summaries and timeline cues in story order instead of stopping at recovered rendering. |

## Post-RC Product Audit - Editor And Progress Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/runtime/pages/EditorPage.test.tsx src/__tests__/unit/features/progress/pages/ProgressPage.test.tsx` | pass | Focused editor and progress coverage passed after rebuilding `/editor` around honest save-state plus saved-draft authority and adding current-focus plus story-momentum guidance to `/progress`. The editor proof now checks read-only sample messaging and unsaved-change guidance, while the progress proof checks the new focus and momentum sections. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/editor` and `/progress` uplift, so the stronger retained workflow framing introduced no regression into dashboard, analysis, plot, progress, worldbuilding, locations, characters, visualization, or the core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/editor` and `/progress?view=goals` retained-route recheck on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/editor` with clear read-only sample status, saved-draft authority guidance, and next actions instead of a bare editor shell. The paired `/progress` route now shows saved-draft chips, `Current Focus`, and `Story Momentum`, so the route feels like a retained workflow surface rather than a stack of status cards. |

## Post-RC Product Audit - Support Surface Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/help/pages/HelpPage.test.tsx` | pass | Focused help-route coverage passed after promoting searchable quick-start guidance and switching the accordion expansion to a controlled state. The prior MUI uncontrolled-accordion warning no longer appears in the route-specific test. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the `/project-settings`, `/version-history`, and `/help` uplift, so the stronger support-surface framing introduced no regression into dashboard, analysis, plot, progress, chapters, worldbuilding, locations, or the core runtime retained surfaces. |
| March 27, 2026 | frontend | seeded `/project-settings`, `/version-history`, and `/help` retained-route rechecks on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/project-settings` with explicit read-only sample guidance plus `Settings Summary` and `Route Impact`; `/version-history` now reads as a saved-document snapshot audit surface with clearer scope and actions; `/help` now provides searchable retained guidance, quick-start cards, and active-project context instead of reading as static support copy only. |

## Post-RC Product Audit - Chapters Consistency Uplift

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/components/pages/ChaptersPage.test.tsx` | pass | Targeted chapters coverage passed after rebuilding `/chapters` into a retained chapter-review workspace with a selected-summary panel, real route actions, and clearer saved-document coverage framing. The new proof checks selected-summary updates and filtered chapter-feed behavior. |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite now includes `src/__tests__/unit/components/pages/ChaptersPage.test.tsx` and stayed green after the chapters uplift, so the route is no longer outside the packaged retained-page proof surface. |
| March 27, 2026 | frontend | seeded `/chapters` retained-route recheck on `http://127.0.0.1:3001` | pass | The canonical `Harry Potter Chamber - Mystery Structure Showcase` sample now opens `/chapters` with saved-document metric cards, a filterable chapter feed, a selected-summary workspace, and explicit analysis/search actions. The route now feels aligned with the upgraded retained-route family instead of an older flat list with dead controls. |

## Post-RC Product Audit - Final Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run verify:default-gate:integration` | pass | The retained dashboard sample-workflow integration proof now matches the current committed dashboard contract by using `Open Read-Only` sample entry and the split local-workspace versus shipped-sample count presentation instead of older `Explore Sample` and mixed-total expectations. |
| March 27, 2026 | none | `npm run verify:default-gate` | pass | Head-runtime closure, the targeted default unit gate, and the retained dashboard integration workflow all passed after the final post-RC route and proof alignment work. Release-safe baseline behavior remains intact while every primary retained route now meets the post-RC threshold or supporting-only classification. |

## Post-RC Product Audit - Freeze Baseline

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | The freeze-baseline retained-page unit rerun passed at 14 files / 40 tests. Existing React Router future-flag warnings and dashboard MUI `act(...)` warnings remained monitor-only and did not block the audit baseline. |
| March 27, 2026 | none | `npm run verify:default-gate` | pass | Head-runtime closure plus the targeted retained unit and integration default-gate checks remained green during the freeze-baseline verification pass. |
| March 27, 2026 | frontend | `npm run test:routes` | pass | Route sweep passed after aligning the utility-route Playwright expectations to the upgraded retained `/project-settings`, `/version-history`, and `/visualization` contracts instead of older exact-heading or summary-chip assumptions. |

Freeze consistency checkpoint:

- [docs/post-rc-product-audit-final-report.md](./post-rc-product-audit-final-report.md), [POST_RC_PRODUCT_AUDIT_MASTER_PLAN.md](../POST_RC_PRODUCT_AUDIT_MASTER_PLAN.md), and [docs/feature-testing-matrix.md](./feature-testing-matrix.md) match this freeze section on the final proof set.
- The same four docs agree on the final UI/UX scores, final advanced-analysis integration scores, and retained-route status snapshot: all primary retained routes are complete, the thin aliases remain alias-only, and `/collaboration` remains archived to `/dashboard`.

## Band 1: Frontend-Only Proven Smoke

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | frontend | `npm run test:e2e:smoke` | pass | Browser smoke passed sample routing, new project creation, editor save and reload, chapters, locations, timeline, legacy export, and aggregated-documents export fallback. |
| March 24, 2026 | frontend | `npm run test:e2e:smoke` after route-sweep promotion | pass | Full smoke suite remained green after folding the committed route sweep into Playwright smoke and marking the long editor-to-export smoke path as slow for local-browser stability. |

## Band 2: Frontend Route Sweep

Runtime started: frontend with one active persisted project selected in browser storage.

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | frontend | `/project-settings` | pass | Tracked surface loaded as expected. |
| March 24, 2026 | frontend | `/version-history` | pass | Tracked surface loaded as expected. |
| March 24, 2026 | frontend | `/visualization` | pass | Tracked surface loaded as expected. |
| March 25, 2026 | frontend | `/settings` | pass | Route redirected to `/project-settings` and landed on the retained `Project Settings` surface. |
| March 25, 2026 | frontend | `/search` | pass | Retained search loaded, accepted the `Rosewood` query, and surfaced saved-document results including `Opening Scene` with `Saved document` context. |
| March 25, 2026 | frontend | `/help` | pass | Retained help loaded with the `Help & Support` heading and visible `Search and Discovery` guidance. |
| March 25, 2026 | frontend | `npm run test:routes` | pass | The committed route sweep now covers the retained utility routes, the retained `/analysis` surface and alias views, the retained `/plot`, `/progress`, and `/worldbuilding` destinations, the merged alias redirects, and the archived `/collaboration` fallback. |
| March 25, 2026 | frontend | `/analysis` | pass | The retained analysis surface loaded with the `Analysis` heading, `Analysis Overview`, and the active project title without regressing to tracked-safe placeholder messaging. |
| March 25, 2026 | frontend | `/analytics` | pass | The alias redirected to `/analysis?view=analytics` and landed on the retained analysis surface with the `Analytics Snapshot` section visible. |
| March 25, 2026 | frontend | `/themes` | pass | The alias redirected to `/analysis?view=themes` and landed on the retained analysis surface with the `Theme Spotlight` section visible. |
| March 25, 2026 | frontend | `/plot` | pass | The retained plot surface loaded with the `Plot` heading, `Plot Overview`, and `Outline Snapshot` for the active project instead of placeholder messaging. |
| March 25, 2026 | frontend | `/plot-outline` | pass | The alias redirected to `/plot?view=outline` and landed on the retained plot surface with `Plot Outline now routes through Plot` visible. |
| March 25, 2026 | frontend | `/progress` | pass | The retained progress surface loaded with the `Progress` heading, `Progress Overview`, and `Goals Snapshot` for the active project instead of placeholder messaging. |
| March 25, 2026 | frontend | `/goals` | pass | The alias redirected to `/progress?view=goals` and landed on the retained progress surface with `Writing Goals now route through Progress` visible. |
| March 25, 2026 | frontend | `/worldbuilding` | pass | The retained worldbuilding overview loaded with the `Worldbuilding` heading and `Worldbuilding Overview` for the active project instead of placeholder messaging. |
| March 25, 2026 | frontend | `/worldbuilding/cultures`, `/worldbuilding/politics`, `/worldbuilding/history`, `/worldbuilding/geography`, `/worldbuilding/systems`, `/worldbuilding/economy`, `/worldbuilding/religion` | pass | The retained worldbuilding section routes loaded the matching section headings and summary cards instead of placeholder messaging. |
| March 25, 2026 | frontend | `/history`, `/cultures`, `/politics`, `/geography`, `/economy`, `/religion`, `/belief-system`, `/systems` | pass | The merged aliases redirected into the matching retained worldbuilding destinations, and `/belief-system` landed on `/worldbuilding/religion?view=belief-system` with alias messaging visible. |
| March 25, 2026 | frontend | manual unmatched-route redirect check | pass | Re-ran the router fallback check in the supported native PowerShell context. Navigating to `/definitely-missing-release-check-route` redirected to `/dashboard`, and the `Dashboard` heading was visible after navigation. |
| March 25, 2026 | frontend | `/collaboration` | pass | The archived collaboration route now falls through to `/dashboard`, so no standalone routed collaboration UI remains in the committed app surface. |

## Band 3: Node API Plus Simple NLP

Runtime started: frontend, Node API on `3000`, and simple NLP on `8000`.

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | frontend; node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Default API and simple NLP verification passed. |
| March 25, 2026 | frontend; node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Re-ran from the documented `npm run` surface in the supported native PowerShell context; simple verification passed. |
| March 24, 2026 | node-api; simple-nlp | `POST /api/auth/login` | pass | Login succeeded for the `testuser` fixture account. |
| March 24, 2026 | node-api; simple-nlp | `POST /api/analysis/projects/feature-test-service-project/ingest-draft` | pass | Saved-document draft ingestion returned 12 candidate items. |
| March 24, 2026 | node-api; simple-nlp | `GET /api/analysis/projects/feature-test-service-project/knowledge` | pass | Stored project knowledge returned 12 candidate items. |
| March 24, 2026 | node-api; simple-nlp | `GET /api/analysis/projects/feature-test-service-project/review-queue` | pass | Review queue returned 12 below-threshold items. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Re-ran from the documented `npm run` surface in the supported native PowerShell context; project-knowledge verification passed with `candidates=17` and `reviewQueue=17`. |
| March 25, 2026 | frontend; node-api; simple-nlp | manual `/characters` saved-draft smoke | pass | The `/characters` route rendered the `Characters` heading and knowledge-backed description for a seeded local-first project. The page showed the valid `No characters found` empty state while the persisted knowledge record confirmed saved-document ingestion with `lastIngestedAt` set, `sceneCount=1`, `pendingReviewCount=26`, `sceneSummaryDocumentId=man01-doc-1`, and scene-summary character names derived from the saved document. |

## Band 4: WebSocket And Realtime Boundary

Runtime started: websocket server on `localhost:8080`.

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | websocket | `GET http://localhost:8080/health` | pass | Project websocket health endpoint returned healthy status and connection counts. |
| March 24, 2026 | websocket | `ws://localhost:8080` | pass | Connection completed and returned the expected welcome payload. |
| March 25, 2026 | frontend; websocket | `/collaboration` | pass | Even while websocket liveness remains healthy, `/collaboration` falls through to `/dashboard` because no routed collaboration UI is retained after `ROUTE-04`. |

Workstation note:
- An unrelated `httpd` listener still owns IPv4 `0.0.0.0:8080`. The project websocket listener passed on `localhost:8080` and `[::1]:8080`, so `localhost` remains the authoritative check on this machine.

## Band 5: Optional Advanced NLP Verification

Runtime started: advanced NLP installation overlay, then attempted advanced NLP runtime on `8000`.

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 24, 2026 | advanced-nlp setup | `powershell -ExecutionPolicy Bypass -File .\\setup_nlp_backend.ps1 -Mode advanced` | pass | Advanced dependencies and models installed successfully on the clean branch. |
| March 25, 2026 | advanced-nlp | `GET http://127.0.0.1:8000/health` | pass | `npm run dev:nlp:advanced` now replaces the old backend cleanly and reports `"mode":"advanced"` on the default port. |
| March 25, 2026 | node-api; advanced-nlp | `npm run verify:nlp:advanced` | pass | Advanced verification now passes after the deterministic startup wrapper and no-reload startup path took over mode switching. |
| March 24, 2026 | advanced-nlp | `pytest src\\nlp_backend\\test_character_analysis.py -v` | pass | Advanced-only archetype and character-analysis test path passed. |
| March 25, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Automated project-knowledge API smoke passed ingest, stored knowledge, and review-queue checks against saved-document input. |

## Current Risk Classification

| Item | Classification | Why It Is Not Fixed In This Batch |
| --- | --- | --- |
| IPv4 `127.0.0.1:8080` collision | workstation-only issue | The unrelated `httpd` listener is external to the repo. Project websocket checks remain authoritative on `localhost:8080`. |
| First `npm run test:routes` attempt missed `Project Settings` heading | monitor | The failure did not reproduce on rerun, and the identical route-sweep spec passed inside `npm run test:e2e:smoke`. Do not reopen RC route work unless the miss becomes repeatable. |
| React Router future-flag warnings during FEAT-02 retained-page unit coverage | monitor | The targeted unit batch passed. The warnings come from React Router v6 future-flag notices under `MemoryRouter`, not from a retained product regression in the non-core summary surfaces. |
| Sandbox `spawn EPERM` during `npm run verify:default-gate` | environment-only | The supported native PowerShell rerun passed. This is a sandbox execution constraint, not current product-runtime drift. |
| Sandboxed `semgrep-core` Windows X509 initialization failure | environment-only | Native Windows PowerShell `semgrep` and `npm run semgrep:backend` both pass. The failure only occurs when the native Semgrep core runs inside the Codex sandbox and cannot open the Windows certificate store. |
| Native PowerShell bare `npm` can resolve to a missing user-global `npm-cli.js` for some API verifier launches | environment-only | The explicit `C:\Program Files\nodejs\npm.cmd` reruns passed. This is workstation wrapper drift, not repo runtime behavior. |

## Release Candidate Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 25, 2026 | supported native Windows PowerShell | `REL-01` checklist reconciliation | pass | `RELEASE_CHECKLIST.md` was reconciled against current supported-native evidence. All required command gates, manual checks, acceptance coverage, and release-guard constraints are closed for the current release candidate. |

## Product Completion Closure

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 26, 2026 | none | `npm run lint:retained` | pass | The retained lint proof still runs cleanly through the root `.eslintrc.cjs` entrypoint during the final closure sweep. |
| March 26, 2026 | none | `npm run typecheck:retained` | pass | The retained TypeScript proof still passes on the canonical Node API graph rooted at `src/api/server.ts`. |
| March 26, 2026 | none | `npm run semgrep:backend` | pass | Native PowerShell Semgrep completed successfully. The only remaining findings were the two already-classified ambient entries in `src/api/middleware/index.ts`, so no active canonical-runtime Semgrep blocker remains. |
| March 26, 2026 | none | `npm run verify:bootstrap-runtime-closure` | pass | Bootstrap/runtime closure remained green for the retained roots during the final closure sweep. |
| March 26, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-unit suite stayed green at 11 files / 27 tests. Existing React Router future-flag warnings and dashboard MUI `act(...)` warnings remained monitor-only. |
| March 26, 2026 | frontend | `npm run test:routes` | pass | Retained route sweep stayed green at 5 browser checks, including the characters, utility, worldbuilding, plot-outline alias, and retained topology sweeps. |
| March 26, 2026 | frontend | `npm run test:e2e:smoke` | pass | Full retained browser smoke stayed green at 7 browser checks, including saved-draft knowledge and legacy/export fallback coverage. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | The native bare-`npm` wrapper still drifted to a missing user-global `npm-cli.js` on this workstation, but the immediate rerun through explicit `C:\Program Files\nodejs\npm.cmd` passed against the same retained API and simple-NLP runtime. |
| March 26, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green with `candidates=17` and `reviewQueue=17`. |
| March 26, 2026 | none | `npm run verify:default-gate` | pass | Head runtime closure plus the retained unit and integration default gate remained green. The dashboard MUI `act(...)` warnings stayed monitor-only. |

## Analysis Feature Enablement (2026-03-27, corrected 2026-04-14)

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | Retained canonical gap-closure coverage passed. The verified closure supports Workstream A plus the retained decision closures already present in canonical code. This command does not prove a retained `advancedAnalysis` contract or retained advanced-analysis bridge. |
| March 27, 2026 | none | `npm run verify:default-gate` | pass | Head-runtime closure, targeted default unit gate, and retained integration workflow gate passed against the canonical retained surface. This is baseline retained proof, not proof of broader advanced-analysis closure. |
| March 27, 2026 | none | expanded analysis test files (SearchPage, CharacterEditor, EnhancedCharactersPage, ExportPage) | pass | Expanded retained-route tests covered search differentiation, character evidence panels, and export behavior. They do not prove `D2`, `ADV-001`, `ADV-002`, `D3`, or `D4`. |
| March 27, 2026 | frontend | `npm run test:routes` | partial | The original enablement pass recorded timeout-related route-test flakiness, later cleared in the release-prep pass below. Even with the later route pass, the verified retained surface still proves current retained knowledge-backed routes and `D1` mode reporting only. |
| April 14, 2026 | none | `vitest --config vitest.config.unit.ts run src/__tests__/unit/features/project/services/ProjectKnowledgeContract.test.ts src/__tests__/unit/features/project/services/ProjectKnowledgeService.test.ts src/__tests__/unit/api/analysisRouteBridge.test.ts` | pass | Targeted bridge coverage passed after implementing `D2 + ADV-001 + ADV-002`. The new proof covers additive `advancedAnalysis` normalization, safe hydration of older records, canonical merge behavior, placeholder rejection, and mapping from the current advanced NLP payload shape into the retained bridge contract. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green after the advanced-analysis foundation landed, confirming the simple-mode baseline still works when `advancedAnalysis` is absent. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Canonical API plus simple NLP verification remained green after the bridge changes, confirming health, fixture auth, text analysis, and theme analysis on the documented default runtime. |
| April 14, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the advanced-analysis foundation landed, so the canonical contract and API bridge changes introduced no retained page regression. |
| April 14, 2026 | frontend; node-api; advanced-nlp | seeded `/analysis` retained-route recheck plus direct API ingest/knowledge validation | pass | Advanced mode persisted a normalized optional `advancedAnalysis` block through the canonical project-knowledge chain while `GET /api/analysis/projects/:projectId/knowledge` and the retained `/analysis` route continued to consume normalized `ProjectKnowledge` only. No root-level raw `throughlines` or raw Dramatica payload fields were exposed to retained consumers. Manual browser validation injected `process.env.VITE_API_BASE_URL` into the browser context because the current frontend env reader still defaults to `/api` during dev; that drift is pre-existing and outside this slice. |
| April 14, 2026 | none | `npm.cmd exec -- vitest --config vitest.config.unit.ts run src/__tests__/unit/features/analysis/pages/analysisPageModel.test.ts src/__tests__/unit/features/analysis/pages/AnalysisPage.test.tsx` | pass | Targeted `/analysis` retained coverage passed after implementing `D3-A1`. The new proof covers advanced summary-card counts, advanced family filtering, low-confidence review filtering in the model, the honest no-advanced empty state, and `/analysis` advanced-card rendering from canonical normalized `ProjectKnowledge.advancedAnalysis`. |
| April 14, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after `D3-A1`, so the `/analysis` advanced cards-plus-review/filters slice introduced no retained-page regression outside the targeted route. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green after the `/analysis` advanced retained surfacing slice, confirming the canonical project-knowledge chain still holds when `advancedAnalysis` is absent or optional. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Canonical API plus simple NLP verification remained green after the `/analysis` surfacing work, confirming the default runtime still supports the baseline retained analysis flow. |
| April 14, 2026 | frontend | manual `/analysis` baseline and normalized-advanced surfacing validation on `http://localhost:3001` | pass | Manual browser validation proved two retained `/analysis` states. With simple-mode knowledge and no `advancedAnalysis`, the route showed the new honest empty advanced section while `Analysis Overview`, `Story Signals`, and `Review and Validation` still rendered. With normalized `advancedAnalysis` saved through the canonical browser storage plus project-knowledge repository, the route rendered all advanced families as cards, family and review filters worked, baseline retained sections still rendered, and the stored knowledge object contained `advancedAnalysis` without root-level raw `throughlines` or raw archetype-analysis payload keys. The browser run again required a browser-context `process.env.VITE_API_BASE_URL` shim because the current frontend env reader still defaults to `/api` during dev; that drift remains outside this slice. |
| April 14, 2026 | none | `npm.cmd exec -- vitest --config vitest.config.unit.ts run src/__tests__/unit/features/plot/pages/PlotPage.test.tsx` | pass | Targeted `/plot` retained coverage passed after implementing `ADV-003-P1`. The new proof covers the honest no-advanced info state, the approved four summary cards, family filtering, the reset action, excluded-family non-leakage, and retained expandable evidence for advanced plot rows. |
| April 14, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after `ADV-003-P1`, so the bounded `/plot` advanced plot-signals slice introduced no retained-page regression outside the targeted route. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green after the `/plot` advanced plot-signals slice, confirming the canonical project-knowledge chain still holds when `advancedAnalysis` is absent or optional. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Canonical API plus simple NLP verification remained green after the `/plot` surfacing work, confirming the default runtime still supports the baseline retained analysis flow. |
| April 14, 2026 | frontend | manual `/plot` baseline and normalized-advanced plot-signals validation on `http://localhost:3001` | pass | Manual browser validation proved two retained `/plot` states. With no `advancedAnalysis`, the route showed the new honest compact `Advanced Plot Signals` info state while `Story Signals`, `Outline Snapshot`, and `Timeline Beats` still rendered. With canonical normalized `advancedAnalysis` saved through the canonical browser storage plus project-knowledge repository, the route rendered the approved `Throughlines`, `Progression`, `Analysis Summary`, and `Story Structure` cards, all family filters worked, the reset action restored the full retained set, expandable evidence reused the existing `PlotRowCard` pattern, and excluded family text from main-character, impact-character, root theme, belief, and archetype payloads did not leak onto the route. The browser run used `http://localhost:3001` because the current frontend dev server on this workstation was listening on `::1` rather than `127.0.0.1`, and the Playwright MCP wrapper remained unusable because it could not create `C:\\Windows\\System32\\.playwright-mcp`; that Windows permission drift remains outside this slice. |
| April 14, 2026 | none | `npm run test:unit -- --run src/__tests__/unit/features/characters/components/CharacterEditor.test.tsx` | pass | Targeted `/characters` retained coverage passed after implementing `ADV-003-P2`. The expanded `CharacterEditor` proof now covers the honest no-advanced state, matched archetype rendering for the selected character, unmatched selected-character behavior, and excluded-family non-leakage while leaving `CharacterList` behavior unchanged. |
| April 14, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after `ADV-003-P2`, so the bounded `/characters` advanced character-lens slice introduced no retained-page regression outside the targeted route. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:project-knowledge` | pass | Saved-document ingest, stored knowledge, and review-queue verification remained green after the `/characters` advanced character-lens slice, confirming the canonical project-knowledge chain still holds when `advancedAnalysis` is absent, matched, or unmatched. |
| April 14, 2026 | node-api; simple-nlp | `npm run verify:nlp:simple` | pass | Canonical API plus simple NLP verification remained green after the `/characters` surfacing work, confirming the default runtime still supports the baseline retained analysis flow. |
| April 14, 2026 | frontend | manual `/characters` baseline and normalized-advanced character-lens validation on `http://localhost:3003` | pass | Manual browser validation used the shipped `Harry Potter Chamber - Mystery Structure Showcase` sample and proved three retained `/characters` states. With `advancedAnalysis` removed from canonical project knowledge, the route kept `Saved Characters`, the existing canonical evidence panel, and the new honest compact `Advanced Character Lens` info state. With normalized `characterArchetypes` seeded through canonical browser storage plus the IndexedDB project-knowledge repository, the selected Harry profile rendered the approved `Protagonist archetype`, description, trait chips, story-function text, and confidence chip while excluded throughline, theme, and unrelated archetype text stayed off-route. With only an unmatched Hermione archetype seeded, the route showed the approved unmatched info state without implying an error and without regressing the list-plus-modal detail flow. The live browser run used `http://localhost:3003` because ports `3001` and `3002` were already in use on this workstation during the slice run, and the Playwright MCP wrapper remained unusable because it could not create `C:\\Windows\\System32\\.playwright-mcp`; both environment drifts remain outside this slice. |
| April 14, 2026 | none | `npx vitest run --environment jsdom src/__tests__/unit/components/pages/ChaptersPage.test.tsx` | pass | Targeted `/chapters` retained coverage passed after implementing `ADV-003-P3`. The expanded `ChaptersPage` proof now covers the honest absent advanced state, related `storyStructure` context, honest unrelated state, approved-family-only surfacing, stored-order preservation, three-row cap enforcement, and unchanged chapter-feed plus selected-summary baseline behavior. |
| April 14, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after `ADV-003-P3`, so the bounded `/chapters` advanced chapter-context slice introduced no retained-page regression outside the targeted route. |
| April 14, 2026 | frontend | browser-driven `/chapters` absent, related, and unrelated validation on `http://127.0.0.1:3001` | pass | Browser validation seeded canonical `dramatica_projects` localStorage plus canonical IndexedDB project knowledge and proved three retained `/chapters` states. With `advancedAnalysis` absent, the route kept the baseline chapter feed and selected-summary workspace while showing the honest compact `Advanced Chapter Context` info state. With normalized `advancedAnalysis.storyStructure` present, the selected-summary workspace surfaced only approved related rows in stored order, capped them at three, rendered separate `Character matches` and `Theme matches` chips, and kept excluded advanced-family text off-route. With unrelated `storyStructure` rows only, the route showed the honest unrelated state without implying an error or changing the feed. The browser run used a direct Playwright script because the Playwright MCP wrapper remained unusable after failing to create `C:\\Windows\\System32\\.playwright-mcp`; that Windows permission drift remains outside this slice. |
| April 15, 2026 | none | `npx vitest --config vitest.config.unit.ts run src/__tests__/unit/features/locations/pages/EnhancedLocationsPage.test.tsx` | pass | Targeted `/locations` retained coverage passed after implementing `ADV-003-P4`. The expanded `EnhancedLocationsPage` proof now covers the absent advanced state, related `storyStructure` context, honest unrelated state, approved-field-only surfacing, stored-order preservation, two-row cap enforcement, and unchanged atlas baseline behavior. |
| April 15, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after `ADV-003-P4`, so the bounded `/locations` advanced location-context slice introduced no retained-page regression outside the targeted route. |
| April 15, 2026 | frontend | browser-driven `/locations` absent, related, and unrelated validation on `http://localhost:3001` | pass | Browser validation seeded canonical `dramatica_projects` localStorage plus canonical IndexedDB project knowledge and proved three retained `/locations` states. With `advancedAnalysis` absent, the route kept the baseline atlas intact and rendered no new advanced subsection. With normalized `advancedAnalysis.storyStructure` present, each location atlas card surfaced only approved related rows in stored order, capped them at two, rendered separate `Character matches` and `Theme matches` chips, and kept excluded advanced-family text off-route. With unrelated `storyStructure` rows only, the route showed the honest card-local unrelated state without implying an error or changing the atlas. The browser run used a direct Playwright script because the Playwright MCP wrapper remained unusable after failing to create `C:\\Windows\\System32\\.playwright-mcp`; that Windows permission drift remains outside this slice. |
| April 15, 2026 | none | `npx vitest --config vitest.config.unit.ts run src/__tests__/unit/features/search/pages/SearchPage.test.tsx` | pass | Targeted `/search` retained coverage passed after implementing `ADV-003-P5`. The expanded `SearchPage` proof now covers absent advanced data, valid `characterArchetypes` matches, valid `storyStructure` matches, approved-family-only surfacing, section visibility only in `All Sources`, suppression of the global no-results alert when advanced matches exist, correct owner-route destinations, and unchanged grouped retained taxonomy plus popup scope behavior. |
| April 15, 2026 | frontend | `npm run test:routes` | pass | The retained browser route sweep stayed green after `ADV-003-P5`, so the bounded `/search` advanced-result-model slice introduced no cross-route regression in the committed retained topology, utility routes, worldbuilding routes, plot-outline alias, or archived `/collaboration` fallback. The run emitted the existing Dart Sass legacy-js-api deprecation warnings only. |
| April 15, 2026 | frontend | browser-driven `/search` absent, mixed, advanced-only, and no-match validation on `http://localhost:3001` | pass | Browser validation seeded canonical `dramatica_projects` localStorage plus canonical IndexedDB project knowledge and proved four retained `/search` states. With `advancedAnalysis` absent, the route stayed unchanged and kept the retained no-results alert. With normalized `advancedAnalysis.characterArchetypes` and `advancedAnalysis.storyStructure` present, `All Sources` rendered the bounded `Advanced Search Signals` section without disturbing `Top Match`, `Match Snapshot`, or the grouped retained taxonomy; archetype rows routed to `/characters`, story-structure rows routed to `/plot`, advanced-only matches suppressed the global no-results alert, and narrowing the popup scope back to `Saved Docs` hid the advanced section while preserving the existing retained scope behavior. Excluded advanced-family payload text did not leak onto `/search`. The browser run used a direct Playwright script seeded through the canonical stores because the Playwright MCP wrapper remained unusable after failing to create `C:\\Windows\\System32\\.playwright-mcp`; that Windows permission drift remains outside this slice. |

Corrected current posture after reconciliation:

- Workstream A is already closed in current canonical retained code and must not be rebuilt.
- `D-001`, `D-002`, `D-003`, and `D1` are already implemented in canonical retained code.
- `D-004` rollout order remains approved but only partially realized.
- `D2`, `ADV-001`, and `ADV-002` are implemented as the canonical advanced-analysis foundation slice.
- `D3-A1` is now implemented as the `/analysis`-only advanced retained surfacing slice.
- `ADV-003-P1` is now implemented as the bounded `/plot` advanced plot-signals slice.
- `ADV-003-P2` is now implemented as the bounded `/characters` advanced character-lens slice.
- `ADV-003-P3` is now implemented as the bounded `/chapters` advanced chapter-context slice.
- `ADV-003-P4` is now implemented as the bounded `/locations` advanced location-context slice.
- `ADV-003-P5` is now implemented as the bounded `/search` advanced search-result-model slice.
- Broader advanced route surfacing beyond `/analysis`, the bounded `/plot` slice, the bounded `/characters` slice, the bounded `/chapters` slice, the bounded `/locations` slice, and the bounded `/search` slice remains blocked until a later bounded task explicitly reopens it.

Corrected advanced-analysis posture snapshot:

| Route | Corrected posture |
| --- | --- |
| `/analysis` | mode reporting plus existing knowledge-backed retained analysis with canonical `advancedAnalysis` cards and review filters sourced only from normalized `ProjectKnowledge` |
| `/plot` | knowledge-backed retained plot surface with bounded `Advanced Plot Signals` sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis` when present; baseline plot sections remain the honest default when advanced data is absent |
| `/chapters` | knowledge-backed retained chapters surface with a bounded `Advanced Chapter Context` subsection in `ChaptersPage` selected-summary only, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.storyStructure` by retained character/theme overlap; honest compact absent and unrelated states preserve the baseline chapter summary workspace |
| `/characters` | knowledge-backed retained characters surface with a bounded `Advanced Character Lens` in `CharacterEditor` sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.characterArchetypes` for the matched selected character; honest compact states preserve the baseline detail flow when advanced data is absent or unmatched |
| `/locations` | knowledge-backed retained locations surface with bounded `Advanced Location Context` inside each atlas card, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.storyStructure` when present; baseline atlas evidence stays the honest default when advanced data is absent and unrelated rows show a compact card-local state |
| `/search` | knowledge-backed retained search surface with one bounded secondary `Advanced Search Signals` section in `All Sources` only, sourced only from canonical normalized `ProjectKnowledge.advancedAnalysis.characterArchetypes` and `ProjectKnowledge.advancedAnalysis.storyStructure`; baseline grouped retained results, popup scopes, `Top Match`, and `Match Snapshot` stay unchanged when advanced data is present, absent, or unmatched |
| `/timeline` | knowledge-backed only; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced |
| `/visualization` | knowledge-backed visualization surface with `Inspect Focus`, `Entity Focus`, `Scene Signal Map`, and `Timeline Cue Map`; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced and the route remains deferred for any future advanced slice |
| `/worldbuilding` | knowledge-backed only; canonical `advancedAnalysis` may exist in project knowledge, but no retained advanced-analysis bundle is surfaced |

Current stop-rule correction:

- Retained route closure and release-proof history remain valid for the shipped baseline.
- Full advanced-analysis closure is not yet complete in canonical retained code because broader route rollout and cross-route reuse remain blocked.
- Broader advanced-analysis work beyond `/analysis`, the bounded `/plot` slice, the bounded `/characters` slice, the bounded `/chapters` slice, the bounded `/locations` slice, and the bounded `/search` slice remains deferred until a new bounded post-`ADV-003-P5` slice is explicitly approved.

## Test Stability and Release Prep — RELEASE-01 (2026-03-27)

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| March 27, 2026 | none | `npm run verify:retained-pages:unit` | pass | 48 tests across 14 files passed. Pre-existing React Router v6 future-flag warnings and dashboard MUI `act(...)` warnings remained monitor-only. |
| March 27, 2026 | none | `npm run verify:default-gate` | pass | Head-runtime closure (9 roots, 126 visited files), targeted default unit gate (10 tests across 3 files), and retained integration workflow gate (3 tests across 1 file) all passed. |
| March 27, 2026 | frontend (auto-started by Playwright webServer) | `npm run test:routes` | pass | 5/5 route sweeps passed: characters, plot-outline alias, retained topology, utility routes, and worldbuilding routes. The STABILITY-02 timeout fixes hold — no timeout failures observed. |
| March 27, 2026 | frontend (auto-started by Playwright webServer) | `npm run test:e2e:smoke` | pass | 8/8 browser smoke tests passed: saved-draft knowledge, legacy export, saved-document export fallback, characters route sweep, plot-outline alias, retained topology, sample project lifecycle (read-only, copy, reset), utility routes, and worldbuilding routes. |

Release-proof set locked:

| Command | Required | Result |
| --- | --- | --- |
| `npm run verify:retained-pages:unit` | yes | pass |
| `npm run verify:default-gate` | yes | pass |
| `npm run test:routes` | yes | pass |
| `npm run test:e2e:smoke` | yes (when frontend available) | pass |

Known monitor-only items (unchanged from enablement baseline):
- Dashboard MUI `act(...)` warnings: pre-existing, no product regression
- React Router v6 future-flag warnings: pre-existing, no product regression
- Dart Sass legacy-js-api deprecation warnings: Vite build-time only, no runtime impact

## Reopened-Candidates Phase Follow-Through (2026-04-16)

| Date | Runtime Started | Command Or Route Checked | Status | Observed Result |
| --- | --- | --- | --- | --- |
| April 16, 2026 | none | `npm.cmd exec -- vitest --config vitest.config.unit.ts run src/__tests__/unit/features/plot/pages/PlotPage.test.tsx` | pass | Targeted `/plot` retained coverage passed after the admitted deeper plot-analysis follow-through slice. The proof covers the selected-beat `Related Advanced Plot Context` absent, document-fallback, related, and unrelated states without widening retained route authority. |
| April 16, 2026 | none | `npm run verify:retained-pages:unit` | pass | The packaged retained-page unit suite stayed green after the bounded deeper `/plot` drawer-context slice, confirming no retained-page regression outside the targeted route. |

Reopened-candidates phase disposition snapshot:

- deeper plot-analysis was admitted and implemented as one bounded retained `/plot` slice
- broader advanced rollout remained route-by-route only; no blanket advanced lane reopened
- `/visualization` advanced surfacing remained deferred
- `/worldbuilding` advanced surfacing remained deferred
- timeline row actions remained deferred
- version-history compare/diff remained blocked by authority
- no active admitted implementation slice remained after the phase closed
