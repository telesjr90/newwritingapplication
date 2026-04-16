# Version History Compare Authority Note

## Date

`2026-04-16`

## Purpose

Define the canonical compare authority for retained `/version-history` before any admission review for compare or diff behavior can proceed.

This note exists because the current control package explicitly blocks compare/diff until canonical authority is stated in writing.

## Canonical Owner Today

The current retained owner is:

- [src/runtime/pages/VersionHistoryPage.tsx](../../src/runtime/pages/VersionHistoryPage.tsx)
- current persisted project state through [src/services/storage/browserStorageService.ts](../../src/services/storage/browserStorageService.ts)
- the persisted `dramatica_projects` browser-storage contract

No separate version-history store, snapshot archive, restore ledger, or compare dataset exists today.

## Canonical Compare Source Today

There is no canonical historical snapshot-compare source today.

The only persisted text bodies available in current retained authority are the current saved document bodies stored on the active project:

- `currentProject.documents[].content`
- `currentProject.documents[].title`
- `currentProject.documents[].updatedAt`
- `currentProject.documents[].wordCount`

Those fields describe the current saved document set.

They do not provide:

- immutable historical snapshot bodies
- prior-versus-current document pairs
- revision lineage for an individual document
- a canonical compare target list for version-history rows

## Persisted Data Available Today

Persisted project data available through browser storage and the retained route:

- project identity and metadata
- current saved documents
- current saved document titles
- current saved document content
- current saved document timestamps
- current saved document word counts

Retained `/version-history` currently derives its UI from that current saved-document set only.

It surfaces:

- document title
- last-updated timestamp
- current word count
- truncated current-content excerpt

It does not surface historical versions of the same document.

## Honest And Supportable Behavior Today

The honest retained behavior today is:

- snapshot-audit listing only
- read-only inspection of current saved-document metadata and current-content excerpts
- honest messaging that preview is not active here
- honest messaging that restore is not active here

This means retained `/version-history` can truthfully act as a current saved-document audit surface.

It cannot truthfully act as a historical compare or diff surface.

## Behavior That Is Not Supported Today

The following are out of authority today:

- comparing two historical versions of one document
- comparing a previous snapshot against the current snapshot
- side-by-side diff over historical snapshot content
- previewing prior snapshot bodies
- restore, revert, merge, or undo semantics
- synthetic compare or diff generated from non-existent historical records
- a new compare model that bypasses `browserStorageService`

## Why Metadata-Only Compare Is Not Honest

A metadata-only comparison of timestamps, titles, or word counts is not an honest retained replacement for `Compare Snapshots`.

Reason:

- the current route already surfaces the metadata it owns
- the user-facing meaning of compare or diff implies textual or content-level contrast
- presenting metadata-only comparison as snapshot diff would overstate current authority

## Admission Consequence

Because there is no canonical historical snapshot-content source today, a bounded retained compare UI cannot be admitted in the current authority posture.

The route may keep its current snapshot-audit presentation.

It may not add compare or diff behavior in this cycle.

## What A Future Authority Program Would Need

If product later wants true compare or diff behavior, a separate authority-expansion program would need to define all of the following before a UI brief exists:

- canonical persisted historical snapshot-content storage
- a read-only compare-pair contract
- explicit statement of whether prior-content preview is allowed
- explicit statement that restore, revert, and merge remain out of scope unless separately approved
- proof that the compare contract still preserves browser-storage authority and export authority rules

## Final Determination

Canonical compare authority for retained `/version-history` is:

- current saved-document audit only

Canonical compare authority for historical snapshot diff is:

- not defined

Result:

- retained compare/diff cannot be admitted in this cycle
- the candidate remains `blocked_authority`
