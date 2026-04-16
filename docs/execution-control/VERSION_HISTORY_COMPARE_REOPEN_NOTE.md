# Version History Compare Reopen Note

## Candidate ID

`STITCH-VERSION-HISTORY-DIFF-02`

## Date

`2026-04-16`

## Purpose

Open a new explicit admission cycle for `STITCH-VERSION-HISTORY-DIFF-02` after the prior blocked outcome.

This note reopens review only.

It does not admit implementation by itself.

## Starting Posture

Current control posture before this reopen:

- candidate status: `blocked_authority`
- latest recorded decision before this note: `DCC-006`
- current retained `/version-history` role: snapshot-audit surface only

Implementation remains forbidden unless this reopen produces:

- a sufficient canonical compare-authority basis
- an explicit admission review
- an explicit decision to `admit_bounded_slice`
- a bounded slice brief

## Is The Existing Authority Note Sufficient?

The current authority basis is:

- [VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md](./VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md)

Assessment:

- the note is sufficient for the current evidence
- it already identifies the canonical owner, current persisted data, honest current route behavior, and unsupported compare behaviors
- it already states that no canonical historical snapshot-content source exists today

Result:

- no authority-note expansion is required before this admission review
- the authority note is sufficient to decide whether the candidate stays blocked, moves to deferred, or can be admitted

## Current Retained Compare Authority

Current retained `/version-history` truth is limited to current saved-document audit data derived from:

- [src/runtime/pages/VersionHistoryPage.tsx](../../src/runtime/pages/VersionHistoryPage.tsx)
- [src/services/storage/browserStorageService.ts](../../src/services/storage/browserStorageService.ts)
- `currentProject.documents[]`

That current retained data includes:

- document title
- current `updatedAt`
- current `wordCount`
- current saved-document excerpt taken from current content

That current retained data does not include:

- immutable historical snapshot bodies
- prior-versus-current snapshot pairs
- document revision lineage
- a canonical compare selection model

## Honest Compare Boundary Today

### Audit / History Viewing

Supportable today.

The route can honestly list saved-document rows and present current saved-document metadata and excerpts as a snapshot-audit surface.

### Snapshot Listing

Supportable today.

This is the current retained behavior and remains canonical.

### Preview

Not supportable today.

Preview of prior snapshot bodies would imply historical content authority the route does not own.

### Restore

Not supportable today.

Restore or revert remains explicitly outside retained current behavior and current release scope.

### Side-By-Side Compare

Not supportable today.

Side-by-side compare implies two canonical snapshot bodies, and that pair contract does not exist.

### Semantic Diff

Not supportable today.

Semantic diff would require canonical historical content inputs before any summarization or comparison layer could be honest.

### Field-Level Diff

Not supportable today.

Field-level diff over title, timestamp, or word-count metadata would not honestly satisfy the retained meaning of compare or diff and would overstate current authority.

## What Is Misleading Or Authority-Expanding

The following remain misleading or authority-expanding in the current repo posture:

- presenting metadata-only contrast as `Compare Snapshots`
- inventing prior snapshot content from current saved documents
- implying preview or restore through compare UI
- deriving a second compare authority outside canonical browser storage
- introducing compare state that acts like time-travel editing or historical replay

## Explicitly Out Of Scope For This Cycle

- compare pair selection UI
- compare sheet, popup, or drawer UI
- preview of prior snapshot bodies
- restore, revert, merge, or undo semantics
- side-by-side compare
- semantic diff
- field-level diff presented as real snapshot comparison
- new persistence, new history store, or alternate authority
- collaboration or realtime behavior
- broader advanced rollout or unrelated retained route reopen

## Admission Consequence

Because the current authority note is already sufficient and still concludes that no canonical historical snapshot-content source exists, the default candidate posture remains blocked unless this reopen discovers a smaller honest compare slice inside current route authority.

This reopen does not discover that smaller compare slice.
