# Public notice implementation review

The shell owns the four page adapters, the standalone composition under
`features/shell/components/Notices`, guest footer and drawer. Sharing owns
the public result placement. Account uses the same notice links in both provider
choosers. The design system exposes LegalLinks, LegalFooter and NoticeBody under
`templates/Legal`. The [publication guide](../../../../docs/legal/README.md)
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
[generator](../../../../docs/legal/build.mjs), its
[tests](../../../../docs/legal/build.test.mjs) and the
[publication guide](../../../../docs/legal/README.md). Application behavior,
validation contracts and UI fixtures were outside this check.

### Identity and translation findings

- A public profile formerly required a business registration in every case.
  The shared public identity contract accepts the six core fields and
  requires all three additional fields when a business profile applies.
  The generator now enforces the same boundary and rejects extra fields.
- Comparing rendered values could hide a missing rights holder or privacy
  contact when the corresponding names or addresses matched. Every operator
  translation must now use each authorized field. The [source notice](../../../../LICENSE)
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
| [Provider data](../../../../backend/tea/features/accounts/README.md#production-provider-inventory) | All three texts describe possible provider data and the need for an identifier. The [adapter](../../../../backend/tea/features/accounts/adapters.py) filters returned fields. | Distinguish GitHub and Google optional avatars from Facebook name fields. Separate incidental email, legacy records and short-lived provider credentials from retained account data. Check actual scopes and describe how to request provider-data removal independently of full closure. |
| [Registration and proof](../../../../docs/legal/README.md#storage-inventory) | The browser session upper bound is 14 days. The current pending registration and recent action proof expire after 15 and five minutes respectively. The [receipt](../../../../backend/tea/features/accounts/terms/models.py) stores the owner, terms version, locale, digest and acceptance time. | Explain the shorter windows and check the final agreement, account export and deletion paths. Distinguish personal receipts from preserved public notice text. |
| [Retention](../../../../docs/privacy/retention.md) | The three privacy texts match the [fixed periods](../../../../backend/tea/features/retention/__init__.py) for trash, ordinary logs, security events and backups at 30, 30, 90 and 30 days. They include initial trash grace, early deletion, retry receipts, revocation on trash and recovery replay. | Verify actual destinations and all backup generations. Keep undelivered removals until delivered. Retain delivered entries through the backup window and until affected older copies are gone. Verify the integrated account erasure flow. |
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

## Private operator review on 28 December 2026

The owner authorized the registered business details for private preparation.
The current [ARES record](https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/29629594)
matched the name, IČO and registered office after normalizing postcode spacing
and including the separately returned country. The trade register was active.
The nine planned public fields matched the 1.0.2 preview. The operator review
digest matched the [approved copy](../../../../docs/legal/README.md).
All three notices preserve the original-work limitation and third-party rights.
Ten build tests passed and the builder verified all 36 historical notices.
No production version, activation date or permission to publish was created.

The private review includes these planned processing paths.

| Path | Review result | Still to verify |
| --- | --- | --- |
| Browser to AWS | CloudFront handles request data globally. Lightsail and S3 use the Frankfurt plan. The [AWS DPA](https://docs.aws.amazon.com/whitepapers/latest/navigating-gdpr-compliance/aws-data-processing-addendum-dpa.html) includes contractual safeguards for covered transfers. | Check actual destinations, logs and transfers. Never promise EEA-only routing. |
| Database | Neon PostgreSQL in Frankfurt. The [platform terms](https://neon.com/platform-terms) identify Databricks and additional US infrastructure processing. | Check applicable account agreement, subprocessors, access and safeguards for the data transferred. |
| Support and rights | [Český hosting](https://www.cesky-hosting.cz/gdpr/) is operated by THINline s.r.o. Keep email separate from AWS operational alerts. | Verify mail processing terms, retention, authorized reader, inbound delivery and authenticated replies. |
| Identity and rights | Use the [provider inventory](../../../../backend/tea/features/accounts/README.md#production-provider-inventory) and [retention rules](../../../../docs/privacy/retention.md). | Confirm scopes, support and report retention, transfer basis and access to safeguards under [GDPR Articles 13 and 44–49](https://eur-lex.europa.eu/eli/reg/2016/679/oj). |

Keep the review private until these facts and translations are confirmed.
The existing preview wording about inactive hosting cannot be reused for launch.

### Mail and private draft checks on 28 December 2026

The support route passed the [private round trip](../2026-12-28-complete-sharing-privacy/verification.md#private-mail-rehearsal-on-28-december-2026).
The provider's [processing terms, section 8b](https://www.cesky-hosting.cz/obchodni-podminky/)
cover storage, backup and deletion. Its [backup guide](https://www.cesky-hosting.cz/napoveda/zalohovani-a-obnoveni-dat/)
describes nightly mailbox copies for up to a month. Distinguish mailbox
retention from the application backup limit. Confirm the parked mailbox
arrangement and the operator's handling of correspondence separately.

The private draft passed the document builder's content and identity checks.
The terms and browser storage wording matched the approved preview exactly.
An isolated local copy of 41ff99f loaded the proposed four documents in
English, Czech and Ukrainian at 390 and 1440 pixels. All 24 reads passed
the language, version and width checks without API calls or cookies.
The operator text included the reporting contact and the privacy text
included the proposed suppliers. No active document or receipt changed.
Two additional local gateway checks passed for anonymous historical notices
and redirecting guests away from private account data. Recheck the final
texts and contact routes with the integrated account changes.

### Contact and disclosure review on 28 December 2026

The approved public business fields matched the reviewed profile. The
two active 1 GB mailboxes have one reader. A synthetic privacy request,
authenticated reply and follow-up passed. The reply used the domain
sender and passed SPF, DKIM and DMARC. The operator chose phone alerts,
prompt triage and twice-weekly backup checks. Device setup is unverified.
Measure the [rights deadline](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
from receipt. Handle reports without undue delay under the selected
[hosting procedure](../2026-12-28-complete-sharing-privacy/verification.md#report-handling-and-rehearsal).
These are operational choices. No mail filter, forwarding or automatic
deletion rule was added.

The [Neon terms](https://neon.com/platform-terms) identify US infrastructure
processing. The [Databricks agreement](https://www.databricks.com/legal/mcsa)
incorporates its [processing addendum](https://www.databricks.com/legal/data-protection-addendum).
Check sections 8.1 and 8.2 against the actual transfer destinations and
account terms. The private translations now distinguish adequacy decisions,
standard clauses and other applicable safeguards, access to a copy, and
mailbox backups. The twelve private drafts passed identity and document
checks. Retention for correspondence is undecided. Confirm the basis and
period or applicable criteria for each category before final review.

The 1.0.3 preview adds only the reporting instructions. Eleven notice tests
passed. All 48 documents matched their snapshots and historical bytes at
41ff99f were preserved. A private gateway loaded the twelve current texts
at 390 and 1440 pixels without an API call, session cookie or width overflow.
The historical notice, guest redirect and account contact journeys passed.
The active privacy text is still the pre-hosting preview. Leave 1.3 open.

### Privacy notice 1.0.4, 28 December 2026

This review supersedes the pending local correspondence and supplier decisions
above. The operator approved the 30 and 90 day periods, monthly cleanup,
Frankfurt primary storage and only necessary, safeguarded transfers.
[Correspondence](../../../../docs/privacy/retention.md#correspondence) distinguishes
closure from receipt, allows up to one more month for cleanup and separates
provider backups, disputes, open cases and irrelevant mail. No rule deletes
messages by their arrival date. Phone notifications remain an operator action.

Chrome showed the TeaWheel Neon project on AWS in Frankfurt, all three S3
buckets in eu-central-1 and both domain mailboxes at Český hosting. These
checks did not inspect stored customer data. The [recipient review](../../../../docs/privacy/transfers.md)
records the provider terms, onward processing and controls. The new introduction
separates active mail from planned web processing. Real edge routes, provider
permissions, recipient-specific transfer assessments and production deletion
tests belong to [restricted verification](../../verify-public-launch-readiness/tasks.md#5-live-verification-only).
No live release, contract signature or legal certification is implied.

Reviewed English, Czech and Ukrainian against the identity and provider
inventory, storage guide, removal and backup rules. The policy explains the
profile fields, incidental email, sign-in proof, requests and complaints,
private notes, shared copies and device drafts. It distinguishes retention
of minimal case records from application logs and recovery records. The
account/version dismissal preference is erased with the owner and distinct
from consent. All existing operator, terms and browser storage texts are
unchanged. The preview creates no new acceptance requirement.

Document sources own the wording. The existing shell reader renders plain
localized paragraphs with shared typography. Case deadlines stay together
with their trigger. The profile supplies contacts and no UI or vendor
dependency was added. No TypeScript, component, token or API contract edit
was needed. Account metadata remains a static projection without body text,
a database call, permission change, new lock, transaction or exception.
The backend legacy allowance list was empty.

At 52f65b0 with the reviewed snapshots, all 12 document tests and 10 launch
tests passed. The builder preserved 60 documents including history and release
mode rejected the preview. At 390 and 1440 pixels the Privacy story and all
three translations passed. The local gateway returned all 24 current reads
and six historical privacy reads with matching text, version and language,
no horizontal overflow, no API requests and no session cookies. All 14
account management, registration and notice journeys passed with mock OAuth.

Backend verification in a dedicated environment with Ruff 0.14.10 passed
369 application tests, 112 harness tests, 181 historical HTTP requests and
the remaining stages. An earlier environment lacked the pinned linter.
The wheel HTTP mismatch from the earlier integration did not recur.
The temporary design checkout initially lacked the Czech seed fixture.
Restoring the same revision's backend fixtures resolved it. No test,
visual reference or application behavior was changed to obtain a pass.

The frontend and design runs passed lint, type checks and 465 unit cases.
Parallel catalog runs timed out comparing the profile header after hover.
All six isolated repeats and the full serial run of 455 checks passed,
including Pages/Notices Operator, Privacy, Terms, Cookies and Unavailable.
The design suite's 19 boards passed. A second checkout showed an intermittent
difference on board 1 (workspace) during the frontend rerun.
The difference was confined to a six-pixel-wide vertical strip in the
workspace. All 19 passed again without reference updates. The build and
continuity checks passed. The two aggregate npm commands initially stopped
at hover checks. Their failed and remaining stages were run separately
on the same sources. No failing result was treated as a pass.

After navigation merged at d3e4618, the same notice snapshots passed all
16 updated account, notice and registration journeys, including the drawer
focus and scroll test. The additional 30 anonymous document reads passed
again. No deployment, forwarding rule or automatic cleanup was enabled.
