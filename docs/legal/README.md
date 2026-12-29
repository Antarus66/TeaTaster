# Public notices

Version 1.0.4 is the local Tea Wheel preview. It updates only the privacy
policy in English, Ukrainian and Czech. It identifies the planned providers,
transfer safeguards, correspondence retention and account preferences.
The operator approved the operating choices on 28 December 2026. No new
acceptance is required. See the [mail procedure](../privacy/retention.md#correspondence)
and [transfer review](../privacy/transfers.md). Keep this version private.
For production, review the actual configuration and all translations,
replace the preview introduction in a new version and obtain release approval.

Version 1.0.3 added instructions for
reporting suspected illegal content by email on the existing Operator page
in all three languages. The [profile](1.0.3/preview.json), terms, privacy
and device storage text are unchanged from 1.0.2. There is no new acceptance
requirement. This draft cannot be used for production.

On 28 December 2026 the
owner approved the twelve texts in the English, Ukrainian and Czech review
copy. Its SHA-256 digest, including the review headings and line breaks, is
`55233ab2f3d129029935108ae961206aa24953ca48669af277c2e6109cd21f9c`.
The versioned [preview profile](1.0.2/preview.json) pins the reviewed business
details and planned contacts. The timestamp identifies the local preview.
Existing users do not need to accept this identification update again.

Versions 1.0.0 and 1.0.1 retain their original text and test contacts.
The approval covers this wording only. Verify the domain, mailboxes, actual
suppliers and transfer arrangements before creating a new production version.
The privacy text still describes the period before hosting starts.

## Business identity review

Check the registered office and IČO against the [ARES record](https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/29629594).
Use the registered office field (`sidlo`). Keep personal contact and tax details out of the notices.

Run `node docs/legal/operator-preview.mjs` from the repository root.
It reads the [public business record](../../deployment/operator.json) and planned
domain and aliases, then prints all twelve drafts. It does not change the
application, create receipts or authorize publication. Review the contact routes
and supplier details before preparing a release.

## Reader contract

The version directory contains one JSON file per internal language. Each notice
is a title followed by paragraphs. The published text joins the title and
paragraphs with two line feeds. The SHA-256 digest covers those exact UTF-8 bytes
after resolving approved identity fields. There is no final line feed. The reader
renders plain text. The effective instant, preview flag and acceptance requirement
are separate, immutable manifest fields.

Use `/privacy?lang=uk&version=1.0.0` for the Ukrainian preview. Each kind has a
direct route and uses the same query format. Internal `ua` maps to document
language `uk`. Unknown versions and languages have no fallback. The active
version comes from `releases.json` when a version is omitted.

- Browser code imports `notice(kind, locale, version?)` from
  `@/shared/models/notices`. The client snapshot includes the rendered text.
- The acceptance workflow imports `notice(kind, locale, version=None)` and
  `current_terms()` from `tea.features.accounts.snapshots`. Use the session's
  identity, verify the offered version and digest and keep the original receipt.
  The server snapshot contains metadata only. Looking up a notice records no
  decision. Privacy information and browser storage do not imply agreement.

## Build and publication

Use Node 24 from the repository root. Before building either image, run
`node --test docs/legal/build.test.mjs` and `node docs/legal/build.mjs`.
The second command recomputes the lock and both image snapshots. A stale copy
fails verification. The two existing Docker contexts remain separate.

1. Copy the current language sources into a new semantic version directory.
   Retain old files, paths and metadata. Translate every kind and review line
   breaks, effective UTC date, the account flow and all facts below.
2. Add the release and its `requiresAcceptance` decision to `releases.json`.
   Use a new version for any edit or rename. Keep the current pointer on the
   last verified release until the candidate is ready.
3. Only after approval, set `preview` to false and place `public.json` in
   the new version directory. Use the six core [public fields](../../frontend/ARCHITECTURE.md#public-identity).
   Include `{displayName}`, `{origin}`, `{operatorName}`, `{rightsHolder}`,
   `{supportEmail}` and `{privacyEmail}` in every operator translation,
   even when two values match. Use the confirmed [original-work attribution](../../LICENSE).
   For an approved business profile add all three business fields and include
   `{address}`, `{ico}` and `{registry}` in every operator translation.
   Otherwise omit all three and remove the preview's business descriptions
   in Ukrainian and Czech. Confirm the operator status in all three texts.
   Replace the preview's supplier and transfer paragraph with reviewed facts.
   Never copy a private environment file or a credential.
   Keep provider removal and account erasure instructions in the final
   privacy paragraph in each translation. Include `{privacyEmail}`, the
   signed-in steps and a way to ask without access to the provider.
   Check the public `/privacy#data-deletion` link without signing in.
   It must open the instructions without sending a request for erasure.
4. Run `node docs/legal/build.mjs --write` and review the source, manifest,
   browser and server changes together. Verify against the previous release
   with `node docs/legal/build.mjs --base <previous-commit>`. Use its hexadecimal
   Git commit ID. A changed or missing old path blocks the new release.
5. For deployment, supply the approved profile and gateway origin to
   `npm run identity:check` in `frontend/`. Run
   `node docs/legal/build.mjs --release --base <previous-commit>` at the root
   with the same environment. The check rejects a preview, a future effective
   date, mismatched public data and changed historical content. Build the web
   image with that same allowlist. Roll back by selecting a compatible previous
   release without deleting newer documents or changing existing receipts.

The generator checks the input shape and rejects the known preview phrases.
Human review must still confirm the operator, registered status if applicable,
domain control, monitored contact channels, supplier and transfer arrangements,
and translation accuracy before marking a new version public. No approved
production profile is included in this preview.

## Review sources

The [GDPR, especially Articles 6, 12–22 and 44–49](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32016R0679)
informs the purpose, rights, recipient and transfer checks. Compare the
[retention inventory](../privacy/retention.md) with the actual hosts, account
flows, archive lifetimes, support practices and removal journal before launch.
Identify the data sent to each supplier, its country and the applicable
safeguards. Set out how to obtain a copy of them. Check the actual provider
permissions and callback results.

Review the operator disclosure against [section 435 of the Czech Civil Code](https://e-sbirka.gov.cz/sb/2012/89?odkazId=214769895).
Confirm applicability of [Czech Trade Inspection dispute resolution](https://coi.gov.cz/informace-o-adr/)
for the actual service. Check the [licence](../../LICENSE) and
[third-party notices](../../THIRD_PARTY_NOTICES.md) separately from personal
data processing. Asset clearance, provider contracts and legal review remain
open. These sources do not certify the draft or its translations.

## Storage inventory

The [Czech authority's guidance](https://uoou.gov.cz/verejnost/qa-otazky-a-odpovedi/cookies)
distinguishes technical storage from optional uses. The implementation uses
only the operations below for requested features. Check each exception again
on the production origin. No tracking or optional storage is enabled. Keep any
new optional read or write disabled until prior permission, equal refusal and
withdrawal are implemented. An advertising choice cannot be bundled with terms.

| Item | Access and purpose | Lifetime and effect of blocking |
| --- | --- | --- |
| `sessionid` | Provider handoff and signed-in session. Django holds transient messages server-side. | Up to 14 days from update, subject to logout, erasure or earlier expiry. A [pending registration](../../backend/tea/features/accounts/terms/adapters.py) has a 15-minute limit. [Recent action proofs](../../backend/tea/features/accounts/services.py) expire after five minutes. Blocking prevents sign-in. |
| `csrftoken` | Issued for session discovery and refreshed to prevent forged submissions. | Up to 364 days from issue or renewal. Blocking can prevent sign-in and writes. |
| `tea.language` | Read on loading to restore the chosen interface language and written when it changes. Explicit notice languages skip this read. | Until changed or cleared. With storage blocked, the language can still change in memory. |
| `tea.details` | Tab storage for the active tasting's open panel. Read on workspace entry. | Removed when the panel resets or the tab ends. Without it a reload returns to selections. |
| `tea.wheel-labels.<language>.v1` | Public label sets for a recovered draft missing a translation. Read before a network retry and cached only after validation. | Up to four sets per language until replaced or cleared. Without the cache some offline drafts require reconnection. |
| `tea.drafts` | On application recovery and editing, stores guest and owner work, unresolved save bytes and the per-owner sign-out choice. Public visits and notice pages skip draft recovery. | Ordinary work expires on recovery 30 days after its last persisted edit. Pending work stays locked until resolved. Preferences remain until changed or cleared. Blocking can prevent recovery and saving. |

Local draft removal and successful sign-out cleanup apply on this browser.
A person using the same browser profile can access local records. The clipboard
is used only when a person asks to copy a shared URL. A provider may set its
own cookies on its origin. Recheck those providers separately. Django's
[message backends](https://docs.djangoproject.com/en/5.2/ref/contrib/messages/)
explain why the application uses session storage instead of the cookie fallback.
