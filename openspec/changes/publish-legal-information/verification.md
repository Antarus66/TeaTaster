# Public notice implementation review

The shell owns the four page adapters, the standalone composition under
`features/shell/components/Notices`, guest footer and drawer. Sharing owns
the public result placement. Account uses the same notice links in both provider
choosers. The design system exposes LegalLinks, LegalFooter and NoticeBody under
`templates/Legal`. The [publication guide](../../../docs/legal/README.md)
records the manifest contract, storage audit, release checks and official
sources. The production agreement and account workers consume these interfaces.

## Decision record

| Review | Implementation |
| --- | --- |
| Readability | The four explicit route names map directly to document kinds. Named handler functions keep the normal anchor behavior for opening another tab. |
| Predictability | Each reader uses the same exact text and language. Unsupported versions display an unavailable state. Documents bypass private discovery. |
| Cohesion | The source, build and historical lock live under `docs/legal`. The design system owns paper, typography, scrolling and focus. Each feature places controls in its existing layout. |
| Coupling | The account workflow receives immutable metadata. It has no dependency on frontend code or on the public page router. Links do not receive private form data or share tokens. |
| TypeScript | Notice kinds form a closed union. The page narrows query arrays, language and missing entries. No casts, suppressions or generated API changes were needed. |
| Structure | The route adapters use directory indexes. The Legal template directory has four source files. All new directories stay within seven authored files, including the two grouped shell stories. No changes to unrelated locales, controls, references or prototypes. |

## Publication and backend

The three Node publication tests compare 12 digests, metadata and source
translations. They exercise missing translations, changed history, unknown fields,
unsafe content, link restrictions and a second immutable version. The browser
lookup test and the backend snapshot test cover exact paths, locale and version.
The build check passed against the initial manifest commit. The release check
rejected the preview as intended.

The account feature owns the reader. Both backend verifier modes passed with
273 tests, including the message storage and manifest tests. No skipped tests,
schema changes, route changes, migrations or new locks. The established
historical callback checks also passed. The review below supplements the checks.

| Question | Caller and evidence |
| --- | --- |
| Single purpose | The public build resolves substitutions. The server lookup only reads frozen metadata. The tests reject missing versions. |
| Policy owner | One release list and one compiler determine all digests, language mappings and acceptance flags. The snapshot test compares both contexts. |
| Substitution | The second fixture creates distinct paths without altering earlier bytes. All three locales share the same metadata contract. |
| Interface | The account consumer uses `notice` and `current_terms`. The server receives neither rendered bodies nor private settings in this file. |
| Isolation | Lookup uses no HTTP request, database query or session state. It creates no acceptance evidence. The session logout test verifies that transient messages disappear with their own session. |
| Shared decisions | Both settings modules select the same Django message storage. A mock-provider browser check verified the extra cookie was removed after the source audit found it surviving logout. |
| Simplicity | Static lookup avoids a new endpoint, migration, transaction or writable document store. Existing authentication, cleanup, erasure and account procedures retain their own ownership. |

## Browser and storage evidence

The local Docker gateway used mock OAuth and disposable records. Explicit
notice URLs made no API requests and read no application storage. A public
result read only the language preference and received no cookie before
sign-in. Guest session discovery set a CSRF cookie lasting 364 days.
A mock login added the 14-day session cookie. After logout only the CSRF
cookie remained. A server test injected a registration message, then verified
the old session and message disappeared through the v2 logout operation.
Actual integrated terms registration remains a separate check.

Source review covered every application storage call in language restoration,
the active panel, missing wheel translations, the draft store and CSRF.
The draft tests exercise the exact 30-day boundary, migration, a stale writer,
new edits, failed cleanup and pending retries. Guest, provider and member
journeys exercise manual removal, on-device sign-out preference and blocked
storage. There is no optional tracking path or banner. The production-origin
and actual provider checks remain pending.

The legal journeys exercise 12 routes, switching the language without changing
the version, unknown values, referrer protection, guest and tasting sign-in
order, exact draft preservation and focus return. The anonymous share journey
checks the only Privacy text is a public document link. It separately forbids
the private Privacy control. A broad page-level referrer override initially
prevented provider login. Applying it on notice pages and individual links
preserved the browser Origin for protected forms. The focused sign-in and
reader tests passed after this correction.

## Design review

Use `templates-legal--links`, `--ukrainian`, `--czech`, `--footer`, `--shared`,
`--document` and `--missing`. The five `pages-notices` stories cover the four
direct documents and an unknown version. They passed accessibility checks
in the development catalog. The guest and public result stories
`pages-history--guest` and `pages-review--public` expose the footer below
the workspace. Both were scrolled and opened at desktop and phone sizes in
English, Ukrainian and Czech.

Compared the Privacy reader opened from the permanent footer with the six
selected [A revision 1 references](design.md#selected-design). At 1440 × 900
and 390 × 844 the dialog uses the same centered paper, green heading and
muted metadata. The full notice is taller than the abbreviated prototype.
The scroll area accommodates all paragraphs and keeps Close in view.
All six variants passed keyboard opening, horizontal fit, scrolling, Escape
and return to the exact trigger. The Czech and Ukrainian labels wrap without
clipping. The isolated story uses the shared footer. Registration and the
account background require the combined check by the coordinator.

## Verification commands

- Both `python3 testing/backend/verify.py` and its `--strict` mode passed.
  The provider configuration preserves the existing callback paths and
  contract. No API generation was required.
- `npm run verify:journeys` passed all 108 gateway journeys. The earlier
  historical result assertion treated all Privacy text as private. It now
  requires exactly one public link and keeps the separate private control ban.
- `npm run verify:frontend` reached the visual comparisons inside
  `npm run verify:design`. Architecture, formatting, lint, type checking,
  358 unit tests and 332 Storybook checks passed. After adding the five
  standalone page examples, rebuilt Storybook and checked all 12 legal
  stories with the same accessibility runner. All passed. Ran the production
  build separately and verified all four routes in its output.
- Final unchanged-reference comparison passed 18 of 19 boards. Board 3
  differs by 1,454 pixels in the four new link labels only, within x 37–262
  and y 227–286. The earlier board 18 discrepancy was a one-level variation
  in the far-left paper texture at x 25–30. Board 18 passed on rerun.
  Kept the original references and preserved the local diff under
  `frontend/test-results/legal-reference-final/boards-3-drawer-en-1440-900/`.
  The aggregate frontend gate remains open until the combined drawer review.

## Open integration checks

- The business address, register wording, verified contact channels, domain,
  production suppliers, international transfers and safeguards are unavailable
  for public release. The service notices use synthetic development fields and
  preserve all preview bytes. Confirm the production statements against actual
  contracts, permissions and retention enforcement. Review third-party assets
  and all translations separately before approval.
- The account page must use the shared links and attribution. Verify them and
  registration logout with the integrated account and acceptance workers.
- The coordinator owns the combined drawer comparison, approved visual review
  and prototype cleanup. All historical reference images remain unchanged.

## Local publication review at f8adf79

Tasks 1.2 and 1.3 remain open. The only active version is the synthetic
1.0.0 preview. No new public text, identity, release pointer, manifest
or generated snapshot was committed. The publication owner changed the
[generator](../../../docs/legal/build.mjs), its
[tests](../../../docs/legal/build.test.mjs) and the
[publication guide](../../../docs/legal/README.md). Application behavior,
validation contracts and UI fixtures were outside this check.

### Identity and translation findings

- A public profile formerly required a business registration in every case.
  The shared public identity contract accepts the six core fields and
  requires all three additional fields when a business profile applies.
  The generator now enforces the same boundary and rejects extra fields.
- Comparing rendered values could hide a missing rights holder or privacy
  contact when the corresponding names or addresses matched. Every operator
  translation must now use each authorized field. The [source notice](../../../LICENSE)
  covers © 2022–2026 Andrii Tarusin for his original work only.
  The profile supplies the holder independently from the operator. Preserve
  the separate rights of users and third parties in every locale.
- Ukrainian and Czech preview text describes a business operator more
  specifically than the English preview. The check rejects those existing
  descriptions without a business profile and rejects the known preview
  transfer statements in all three languages. Replace them in a new version.
  Phrase detection cannot verify facts or translation quality.

### Comparison with the current inventory

| Subject | Findings across English, Ukrainian and Czech | Required public review |
| --- | --- | --- |
| Identity and support | The preview names a controller and separate support and privacy channels. | Confirm the public name, applicable address and register details, approved origin, monitored aliases, and handling and retention of requests. |
| [Provider data](../../../backend/tea/features/accounts/README.md#production-provider-inventory) | All three texts describe possible provider data and the need for an identifier. The [adapter](../../../backend/tea/features/accounts/adapters.py) filters returned fields. | Distinguish GitHub and Google optional avatars from Facebook name fields. Separate incidental email, legacy records and short-lived provider credentials from retained account data. Check actual scopes and describe how to request provider-data removal independently of full closure. |
| [Registration and proof](../../../docs/legal/README.md#storage-inventory) | The browser session upper bound is 14 days. The current pending registration and recent action proof expire after 15 and five minutes respectively. The [receipt](../../../backend/tea/features/accounts/terms/models.py) stores the owner, terms version, locale, digest and acceptance time. | Explain the shorter windows and check the final agreement, account export and deletion paths. Distinguish personal receipts from preserved public notice text. |
| [Retention](../../../docs/privacy/retention.md) | The three privacy texts match the [fixed periods](../../../backend/tea/features/retention/__init__.py) for trash, ordinary logs, security events and backups at 30, 30, 90 and 30 days. They include initial trash grace, early deletion, retry receipts, revocation on trash and recovery replay. | Verify actual destinations and all backup generations. Keep undelivered removals until delivered. Retain delivered entries through the backup window and until affected older copies are gone. Verify the integrated account erasure flow. |
| Storage and sharing | Every preview covers session, CSRF, language, panel, cached labels, drafts and pending saves. All mention the 364-day CSRF limit, 30-day draft recovery, local removal and shared devices. Records are private by default, notes require a choice and external copies may persist. | Recheck cookies and storage on the final origin. Confirm sign-out, deletion on each device and the deployed share withdrawal behavior. |
| Processing, rights and transfers | All previews describe purposes, service performance, legitimate interests, legal duties, disclosure categories, safeguards requests, objections, correction, erasure, copies, portability and complaints to the Czech authority. | Replace preview assurances with the actual suppliers, transfer destinations, safeguards and how to obtain them. Confirm the basis for support, the final data flows and all three translations with the operator. |

### Focused checks

- Node 24.17.0 passed all seven tests with `node --test docs/legal/build.test.mjs`.
  `node docs/legal/build.mjs --base f8adf79` verified all 12 paths and exact
  digests against the source, frontend text and backend metadata. Adding
  `--release` rejected the active preview as expected.
- In two disposable copies, added a synthetic second version using six
  and nine public fields respectively. Both runs of `--write --base f8adf79`
  and the matching synthetic `--release --base f8adf79` retained all 12 old
  records alongside the 12 new ones. A different operator, a mismatched
  gateway origin and a changed historical Ukrainian terms title each failed.
  The rejected rewrite left the generated metadata intact.
- All production details, supplier evidence and approvals remain pending
  with the operator. The coordinator owns combined application checks.
