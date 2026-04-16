# Decision And Change Control Log

This log records repo-local governance decisions that change candidate posture, admission status, or execution control.

## DCC-001

- **Decision ID:** `DCC-001`
- **Date:** `2026-04-16`
- **Candidate:** `/visualization` advanced-analysis surfacing (`ADV-004-VIS`)
- **Question:** Should `/visualization` advanced-analysis surfacing move from deferred status into an admitted bounded implementation slice now?
- **Options considered:**
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `keep_deferred`
- **Rationale:**
  - the current winning-source posture still says `/visualization` is deferred and not implementation-ready today
  - no explicit product reopen exists
  - the candidate can preserve canonical ownership in theory, but the current record does not justify reopening it yet
  - admitting now would risk implying broader advanced rollout and worldbuilding advanced surfacing
  - the control package requires conservative admission unless a strong bounded case with clear proof and canonical ownership exists
- **Affected docs:**
  - [docs/execution-control/DOCUMENT_RECONCILIATION_NOTE.md](./DOCUMENT_RECONCILIATION_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/visualization-advanced-admission-review-latest.md](../../.recovery/reports/visualization-advanced-admission-review-latest.md)
  - [.recovery/reports/visualization-advanced-admission-review-latest.json](../../.recovery/reports/visualization-advanced-admission-review-latest.json)
- **Execution impact:**
  - no slice brief is created
  - no implementation starts
  - `/visualization` remains deferred
  - future reopen requires a new explicit product decision and a superseding admission review
- **Next step:** keep execution in governance-first mode; no feature implementation begins from this candidate unless a later explicit reopen supersedes `DCC-001`

## DCC-002

- **Decision ID:** `DCC-002`
- **Date:** `2026-04-16`
- **Candidate:** broader advanced rollout beyond the bounded six routes (`ADV-ROLL-01`)
- **Question:** Should broader advanced rollout reopen as one implementation lane now?
- **Options considered:**
  - `blocked_authority`
  - `split_into_route_specific_candidates`
  - `admit_bounded_slice`
- **Decision:** `split_into_route_specific_candidates`
- **Rationale:**
  - the active control package explicitly blocks broader advanced rollout as a blanket lane
  - route-specific handling is required to prevent `/visualization`, `/worldbuilding`, or any later route from gaining implied approval
  - `/visualization` already has an active route-specific review and `DCC-001`
  - `/worldbuilding` is the only additional route-specific advanced candidate reviewed in this cycle
  - no other retained route is opened by implication from stale analysis docs or Stitch visibility
- **Affected docs:**
  - [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](./NEW_CYCLE_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/worldbuilding-advanced-admission-review-latest.md](../../.recovery/reports/worldbuilding-advanced-admission-review-latest.md)
  - [.recovery/reports/visualization-advanced-admission-review-latest.md](../../.recovery/reports/visualization-advanced-admission-review-latest.md)
- **Execution impact:**
  - no broad advanced implementation lane opens
  - `/visualization` remains governed by `DCC-001`
  - `/worldbuilding` is reviewed separately in this cycle
  - any future advanced retained route must have its own admission review and proof plan
- **Next step:** complete the route-specific `/worldbuilding` review and keep the broader lane closed

## DCC-003

- **Decision ID:** `DCC-003`
- **Date:** `2026-04-16`
- **Candidate:** `/worldbuilding` route-specific advanced-analysis surfacing (`ADV-ROLL-WB-01`)
- **Question:** Should `/worldbuilding` advanced-analysis surfacing move into an admitted bounded slice now?
- **Options considered:**
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `keep_deferred`
- **Rationale:**
  - current retained `/worldbuilding` already clears its baseline canonical route contract
  - this cycle does not isolate one route-owned advanced worldbuilding subsection that is clearly non-duplicative and proof-ready
  - older worldbuilding analysis helpers remain non-canonical and cannot become interim owners
  - admitting now would reopen broader advanced rollout by implication instead of through one explicit bounded interaction
- **Affected docs:**
  - [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](./NEW_CYCLE_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/worldbuilding-advanced-admission-review-latest.md](../../.recovery/reports/worldbuilding-advanced-admission-review-latest.md)
- **Execution impact:**
  - no worldbuilding slice brief is created
  - no worldbuilding implementation begins
  - `/worldbuilding` remains deferred as a route-specific advanced candidate
- **Next step:** keep the route deferred unless a later product reopen names one bounded worldbuilding interaction and a matching proof plan

## DCC-004

- **Decision ID:** `DCC-004`
- **Date:** `2026-04-16`
- **Candidate:** deeper retained `/plot` advanced-analysis surfacing (`ADV-PLOT-DEEPER-01`)
- **Question:** Should deeper retained `/plot` advanced-analysis surfacing move into an admitted bounded slice now?
- **Options considered:**
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `admit_bounded_slice`
- **Rationale:**
  - the retained plot page already owns the exact selected-beat drawer interaction that can deepen honestly
  - canonical `sceneSummaries` and canonical `advancedAnalysis.storyStructure` already exist and can be reused without new authority
  - the change stays inside retained `/plot` and does not imply broader route rollout
  - the proof surface is small and specific
- **Affected docs:**
  - [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](./NEW_CYCLE_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/deeper-plot-analysis-admission-review-latest.md](../../.recovery/reports/deeper-plot-analysis-admission-review-latest.md)
  - [.recovery/reports/deeper-plot-analysis-slice-brief-latest.md](../../.recovery/reports/deeper-plot-analysis-slice-brief-latest.md)
- **Execution impact:**
  - one bounded `/plot` slice may proceed
  - no second write-enabled slice may run in parallel
  - broader advanced rollout remains closed
- **Next step:** implement the bounded `/plot` slice defined in the slice brief and run the smallest matching proof

## DCC-005

- **Decision ID:** `DCC-005`
- **Date:** `2026-04-16`
- **Candidate:** timeline row actions (`STITCH-TIMELINE-ACTIONS-02`)
- **Question:** Should timeline row actions move into an admitted bounded slice now?
- **Options considered:**
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `keep_deferred`
- **Rationale:**
  - current retained `/timeline` already satisfies its read-only chronology job
  - surviving Stitch actions imply authority the route does not own
  - a smaller read-only reinterpretation remains possible in theory, but it is still too ambiguous to admit honestly
- **Affected docs:**
  - [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](./NEW_CYCLE_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/timeline-row-actions-admission-review-latest.md](../../.recovery/reports/timeline-row-actions-admission-review-latest.md)
- **Execution impact:**
  - no timeline slice brief is created
  - no timeline implementation begins
  - the candidate remains deferred
- **Next step:** keep the candidate deferred until a later product reopen names one retained-safe action model and destinations for every allowed action

## DCC-006

- **Decision ID:** `DCC-006`
- **Date:** `2026-04-16`
- **Candidate:** version-history compare/diff (`STITCH-VERSION-HISTORY-DIFF-02`)
- **Question:** After defining compare authority, can retained `/version-history` compare/diff be admitted now?
- **Options considered:**
  - `blocked_authority`
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `blocked_authority`
- **Rationale:**
  - the compare-authority note confirms there is no canonical historical snapshot-content source today
  - the current route owns current saved-document audit only
  - no honest compare or diff UI can be mounted without a separate authority-expansion program first
- **Affected docs:**
  - [docs/execution-control/NEW_CYCLE_REOPEN_NOTE.md](./NEW_CYCLE_REOPEN_NOTE.md)
  - [docs/execution-control/VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md](./VERSION_HISTORY_COMPARE_AUTHORITY_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/version-history-compare-admission-review-latest.md](../../.recovery/reports/version-history-compare-admission-review-latest.md)
- **Execution impact:**
  - no compare slice brief is created
  - no compare implementation begins
  - `/version-history` remains a snapshot-audit route only
- **Next step:** keep the candidate blocked until a separate authority-expansion program defines canonical historical compare inputs

## DCC-007

- **Decision ID:** `DCC-007`
- **Date:** `2026-04-16`
- **Candidate:** timeline row actions (`STITCH-TIMELINE-ACTIONS-02`)
- **Question:** After the explicit `STITCH-TIMELINE-ACTIONS-02` reopen and retained-safe scope clarification, should timeline row actions move into an admitted bounded slice now?
- **Options considered:**
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `keep_deferred`
- **Rationale:**
  - the explicit reopen now exists, but the current repo still does not define one chosen retained-safe row-action model
  - current retained `/timeline` already satisfies its read-only chronology review job using canonical saved-document knowledge
  - the surviving Stitch-visible action family still implies edit, duplicate, delete, or relationship authority the route does not own
  - the only theoretically safe variants are still too ambiguous because exact destinations or transient inspect behavior are not defined tightly enough to admit
  - admitting now would either smuggle in authority expansion or let product ambiguity choose implementation by convenience
- **Affected docs:**
  - [docs/execution-control/TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md](./TIMELINE_ROW_ACTIONS_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/timeline-row-actions-admission-review-latest.md](../../.recovery/reports/timeline-row-actions-admission-review-latest.md)
- **Execution impact:**
  - no timeline slice brief is created
  - no timeline implementation begins
  - the candidate remains `deferred_product`
  - application code remains unchanged in this cycle
- **Next step:** keep the candidate deferred until a future reopen names one explicit retained-safe row-action model and exact behavior for every allowed action

## DCC-008

- **Decision ID:** `DCC-008`
- **Date:** `2026-04-16`
- **Candidate:** version-history compare/diff (`STITCH-VERSION-HISTORY-DIFF-02`)
- **Question:** After the explicit `STITCH-VERSION-HISTORY-DIFF-02` reopen and compare-authority sufficiency check, should version-history compare/diff remain blocked, move to deferred, or enter an admitted bounded slice now?
- **Options considered:**
  - `keep_blocked`
  - `keep_deferred`
  - `admit_bounded_slice`
- **Decision:** `keep_blocked`
- **Rationale:**
  - the current compare-authority note remains sufficient and still concludes that no canonical historical snapshot-content source exists today
  - retained `/version-history` still owns only snapshot-audit listing over current saved documents, not historical compare pairs
  - no smaller honest compare or diff slice appears inside the route's current browser-storage-backed authority
  - moving the candidate to deferred would blur a real authority blocker into a product-choice problem that current code does not support
  - admitting now would require invented compare inputs, misleading metadata-only diff, or restore-adjacent semantics the route does not own
- **Affected docs:**
  - [docs/execution-control/VERSION_HISTORY_COMPARE_REOPEN_NOTE.md](./VERSION_HISTORY_COMPARE_REOPEN_NOTE.md)
  - [docs/execution-control/IMPLEMENTATION_READINESS_MATRIX.md](./IMPLEMENTATION_READINESS_MATRIX.md)
  - [docs/execution-control/DEPENDENCY_AND_GATE_MAP.md](./DEPENDENCY_AND_GATE_MAP.md)
  - [.recovery/reports/version-history-compare-admission-review-latest.md](../../.recovery/reports/version-history-compare-admission-review-latest.md)
- **Execution impact:**
  - no compare slice brief is created
  - no compare implementation begins
  - the candidate remains `blocked_authority`
  - application code remains unchanged in this cycle
- **Next step:** keep the candidate blocked until a separate authority-expansion program defines canonical historical snapshot-content storage and compare-pair authority
