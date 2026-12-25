# Verification scenarios

Use the exact heading order in the [added requirements](specs/backend-architecture-verification/spec.md). The detection revision is `1c050877`. Each row identifies the negative control and the counterpart needed on the final candidate. The [run record](verification.md) provides the revisions and outcomes. A negative fixture succeeds by detecting the intended fault.

| Scenario | Failure or review control | Passing evidence |
| --- | --- | --- |
| A check detects a violation | Mixed report, actual output dependency, duplicate policy and C901 | VerificationTests, clean source stages and byte comparisons |
| Incomplete execution | Absent, duplicate, malformed and blocked principles stage, absent source roots | Both CLI variants with each real stage once |
| New and historical files | Temporary untracked malformed Python and copied bodies | Migration-only fixture plus nine frozen hashes |
| One-way violation | Undeclared accounts and wheels edges and query-to-service imports | BoundaryTests public interfaces and isolated feature |
| Transport and persistence in the wrong layer | HTTP in validator, ORM snapshot dependency, query mutation | Dictionary projection, read chain and supplied-data snapshot |
| Legal access to a feature | Reverse edge and private aliases | Approved sharing and trash contracts |
| Shared technical code | Orphan and single-feature consumers, repeated use and test-only imports | Distinct feature, nested trash, alias and re-export fixtures |
| Provider configuration drifts | Duplicate lists and removed provider control | ProviderInventoryTests and synthetic job expectations |
| Callback substitution | Wrong state, cancellation and missing credential | CallbackTests verifies exchange URI, redirects and identity for all hosts |
| Isolated production configuration | Nested writes reach base for both jobs | ConfigurationTests compares both jobs and validation order |
| Input and output isolation | Submission inheritance and validator import | Neutral declaration fixture, GroupData and observation responses |
| Privacy and representation | Exact public field comparison and absent consent | ResultContracts and public lifecycle on pinned tracked and untracked results |
| Rejected operations keep their precedence | Foreign malformed input, changed draft and stale consent callback | Replay and sharing tests prove parse deferral and unchanged state |
| Exact duplicate | Three copies, including nested and async code | Move, changed decision and four-statement controls |
| Similar declarations with distinct meanings | Review identical limits and short hooks | Similarity fixture, separate pagination and purge contracts |
| Complexity boundary | 11 complexity and 13 branches | 10 and 12 boundaries tested by individual rule |
| Multiple owners for one decision | Provider, selection and revision pairs, manual retry search | Single policy sites, credential and rotation counts |
| Equal-count replacement | Remove one ID and add two | Additional passing case accepted alongside protected ID |
| Additional checks remain mandatory | Originals alone, skips, errors, expected failures, repeated starts | Both actual ID sets checked against additive digest |
| Reviewed relocation | Unknown source, conflicting targets, old copy and missing destination | Single reviewed move and unchanged original maps |
| One through twenty groups | 6, 10 and 25 reads on baseline | Constant rating budget and fresh response equality |
| Private and shared reads | Five lazy pick queries | Each caller uses three reads and zero serialization queries |
| Rollback during a correction | Late invalid group, write and representation faults | Fresh GET, unchanged grant and persistently unchanged metadata |
| Review requires judgment | Consider repeated numbers, framework imports and short hooks | File inventory, named owners and seven-question review |
| Intentional difference | A changed API path, state or new exclusion fails comparison | No intentional product differences accepted |
| Preserved behavior on existing installations | Compare restored data, signatures and IDs across both versions | Upgrade, rollback, rehearsal and disposable client journeys |
| Existing specification discrepancy | Compare baseline rows 123, 157 and 159 separately | Unchanged client, assertions and original specifications |

## Existing verification requirements

The 15 [existing scenarios](../../specs/backend-architecture-verification/spec.md) are separate from the 396 application rows.

| Scenarios in document order | Procedure |
| --- | --- |
| 1–3 | Follow instructions from root to backend, architecture and verification. Confirm the UI branch still points to Storybook. No visible change here. |
| 4–6 | Inspect app registration and run BoundaryTests for placement, forbidden imports, layers and cycles. |
| 7–8 | Run StyleTests with untracked files and check migration bytes in both modes. |
| 9–11 | VerificationTests simulates legacy matches, replacement, duplicate and removal. strict_reference rejects reintroducing any entry on the real CLI. |
| 12–13 | Start from an isolated checkout. Run both commands and the missing-tool, aborted process and missing-stage fixtures. |
| 14–15 | Exercise schema, HTTP and runtime drift, protected test replacement and missing scenario controls. Review the application evidence separately from its heading inventory. |

## Application reconciliation

The [archived scenario ledger](../archive/2026-12-24-refactor-backend-by-feature/coverage.md) supplies the row IDs, requirement and scenario names and individual test or manual steps. Matched each row in order to the capability, requirement and scenario in [the frozen index](../../../testing/backend/reference/scenarios.json), stripping only Markdown code markers. All 396 matched. The headings alone do not prove compliance.

The table preserves original result counts and links to the individual cases. The three evidence columns count rows by their primary test procedure. For the new execution and limitations, see [acceptance results](verification.md#acceptance-candidate) on 3b38d87. The client, backend, testing, deployment and existing specs at the start of this work were identical to the earlier ledger's d1d9487d. Current results use fresh backend, gateway, upgrade and client runs. Historical supplemental observations for unchanged UI-only details remain attributed to that earlier review. They do not represent a second manual run of every unrelated gesture or visual state.

| Capability and test steps | IDs | Backend | Platform | Client | Original passes | Existing discrepancies |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| [account-access](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#account-access) | 001–011 | 7 | 0 | 4 | 11 | None |
| [application-platform](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#application-platform) | 012–033 | 5 | 17 | 0 | 22 | None |
| [aroma-tasting-layout](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#aroma-tasting-layout) | 034–075 | 0 | 0 | 42 | 42 | None |
| [atomic-components](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#atomic-components) | 076–108 | 0 | 0 | 33 | 33 | None |
| [component-catalog](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#component-catalog) | 109–115 | 0 | 0 | 7 | 7 | None |
| [design-system-verification](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#design-system-verification) | 116–119 | 0 | 0 | 4 | 4 | None |
| [design-tokens](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#design-tokens) | 120–130 | 0 | 0 | 11 | 10 | 123 |
| [frontend-compatibility](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#frontend-compatibility) | 131–165 | 0 | 0 | 35 | 33 | 157, 159 |
| [infusion-selection](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#infusion-selection) | 166–200 | 0 | 0 | 35 | 35 | None |
| [tasting-drafts](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-drafts) | 201–221 | 0 | 0 | 21 | 21 | None |
| [tasting-history](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-history) | 222–262 | 0 | 0 | 41 | 41 | None |
| [tasting-profiles](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-profiles) | 263–287 | 0 | 0 | 25 | 25 | None |
| [tasting-sharing](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-sharing) | 288–303 | 10 | 0 | 6 | 16 | None |
| [tasting-storage](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-storage) | 304–337 | 10 | 0 | 24 | 34 | None |
| [tasting-wheel](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tasting-wheel) | 338–371 | 0 | 0 | 34 | 34 | None |
| [tea-collection](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#tea-collection) | 372–389 | 7 | 0 | 11 | 18 | None |
| [wheel-catalog](../archive/2026-12-24-refactor-backend-by-feature/coverage.md#wheel-catalog) | 390–396 | 7 | 0 | 0 | 7 | None |
| Total | 001–396 | 46 | 17 | 333 | 393 | 123, 157, 159 |

The active wheel delta and production hardening deltas are outside these totals. Existing wheel geometry and review journeys still run on this client. The deployment rehearsal supplies only local evidence. This change carries no staging or release approval.
