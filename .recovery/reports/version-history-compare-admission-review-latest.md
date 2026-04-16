# Version-History Compare Admission Review

## Candidate ID

`STITCH-VERSION-HISTORY-DIFF-02`

## Date

`2026-04-16`

## Purpose

Run a new explicit admission review for version-history compare/diff after the prior blocked outcome and decide whether any bounded retained-safe compare behavior can honestly be admitted now.

## Current Status

`blocked_authority`

At the start of this review, the candidate remains blocked.

The current repo still does not expose canonical historical snapshot-content authority for retained `/version-history`.

## Why This Candidate Is Being Reviewed Now

This run explicitly reopens `STITCH-VERSION-HISTORY-DIFF-02` through:

- [docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md](../../docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md)

That reopen requires a fresh repo-local admission decision instead of relying only on:

- the earlier retained-safe re-scope note
- the earlier blocked decision in `DCC-006`
- historical Stitch visuals alone

## User / Job Served

The candidate would serve users who want confidence about how saved writing changed over time, such as:

- reviewing saved-document audit rows
- understanding which saved document was updated most recently
- potentially comparing saved states if canonical historical compare inputs existed

Current retained authority supports only the audit portion of that job.

It does not support true compare or diff.

## Canonical Owner

Any admissible slice would have to stay owned by:

- [src/runtime/pages/VersionHistoryPage.tsx](../../src/runtime/pages/VersionHistoryPage.tsx)
- [src/services/storage/browserStorageService.ts](../../src/services/storage/browserStorageService.ts)
- the persisted `dramatica_projects` browser-storage contract only

Current retained `/version-history` truth:

- the route is mounted by [src/App.tsx](../../src/App.tsx) at `/version-history`
- the route derives its list from `currentProject.documents`
- the route shows only current metadata and current-content excerpts
- the route explicitly states that preview and restore are not active
- the route does not own historical snapshot bodies, compare state, restore state, or replay state

## Authority Sources

- [docs/execution-control/MASTER_EXECUTION_CONTROL.md](../../docs/execution-control/MASTER_EXECUTION_CONTROL.md)
- [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](../../docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md)
- [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](../../docs/execution-control/DEPENDENCY_AND_GATE_MAP.md)
- [docs/execution-control/VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md](../../docs/execution-control/VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md)
- [docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md](../../docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md)
- [.recovery/reports/stitch-version-history-diff-02-rescope-note-latest.md](./stitch-version-history-diff-02-rescope-note-latest.md)
- [docs/runtime-state-authority-map.md](../../docs/runtime-state-authority-map.md)
- [RELEASE_SCOPE.md](../../RELEASE_SCOPE.md)
- [docs/feature-surface-map.md](../../docs/feature-surface-map.md)
- [docs/feature-testing-matrix.md](../../docs/feature-testing-matrix.md)

## Dependencies And Gates

Dependencies:

- the existing compare-authority note must be sufficient and current
- a canonical historical snapshot-content source would need to exist before true compare or diff could be admitted
- retained `/version-history` ownership must stay browser-storage-backed and read-only

Required gates:

- `authority_expansion_required`
- `admission_review_required`
- `bounded_scope_required`

## Quarantine Review

No duplicate, dormant, or historical family is allowed to become the compare owner here.

No alternate history store, old version board, ambient recovered surface, or legacy compare widget may be used as a substitute authority.

The candidate must stand on the current retained route and the canonical browser-storage contract only.

## Scope In

Only the already-supported retained audit behavior is in scope today:

- snapshot-audit listing
- current saved-document metadata display
- current saved-document excerpt display
- explicit read-only messaging that preview and restore are not active

No new compare or diff UI is honestly in scope for admission in this cycle.

## Scope Out / Non-Goals

- compare pair selection UI
- preview of prior snapshot bodies
- restore, revert, merge, or undo semantics
- side-by-side compare
- semantic diff
- field-level diff presented as real snapshot comparison
- metadata-only pseudo-diff
- any second persistence or compare authority
- collaboration, realtime, or time-travel editing semantics

## Proof Plan

If a slice were admitted later, the smallest likely proof surface would be:

- targeted `RuntimeVersionHistoryPage` unit coverage
- `npm run verify:retained-pages:unit`
- `npm run test:routes` only if route-level wiring changed

No proof commands are run in this governance-only review because no slice is admitted.

## Risks

- reinterpreting audit metadata as compare would overstate current authority
- any compare UI would naturally imply preview, prior-content access, or restore-adjacent semantics that the route does not own
- inventing a compare pair model here would create a second persistence or history authority outside canonical browser storage
- downgrading the candidate from blocked to deferred without new authority would blur the real blocker and invite optimistic implementation later

## Recommendation

`keep_blocked`

Recommendation rationale:

- the current authority note is sufficient and still says no canonical historical snapshot-content source exists
- no smaller honest compare or diff behavior appears inside the current retained route authority
- the candidate remains blocked by missing authority, not merely awaiting product preference

## Decision

`keep_blocked`

Decision rationale:

- retained `/version-history` still owns only snapshot-audit listing over current saved documents
- the existing authority note remains accurate and sufficient
- no honest compare or diff behavior can be mounted without a separate authority-expansion program first

This decision is recorded in `DCC-008`.

## Next Step

Keep `/version-history` as a snapshot-audit surface only.

Do not create a slice brief.

Do not edit application code.

If product later wants compare or diff, start a separate authority-expansion program that defines canonical historical snapshot-content storage and compare-pair authority before any new admission review.
