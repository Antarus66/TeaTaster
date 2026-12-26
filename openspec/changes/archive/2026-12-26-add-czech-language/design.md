# Design

## Context

See [the proposal](proposal.md) for scope. There are two sources of labels.

- Each current frontend locale has 406 string entries. Of these, 236 are outside `aromas`, including 26 profile strings, and 170 are catalog examples. Production wheels use the API. Updating the frontend JSON alone would only fix fixtures and static copy.
- Django seeds 146 nodes, then `print_edition()` adds 24 and changes six Ukrainian labels. The expanded wheel has 142 leaves. A fresh seed has two versions. Installations can have many more. `WheelVersion.id` identifies a publication while `revision` identifies the format shared by many publications.
- The [architecture](../../../architecture.md) still describes a bilingual import from frontend resources. The actual command uses frozen files under `backend/tea/seed/`. Update the description during Apply. Preserve existing scenario headings such as “Bilingual controls and language preference” because the compatibility inventory uses them as identifiers. Their updated text defines all three languages.

## Goals / Non-Goals

**Goals.** One explicit browser choice controls the interface and the names of the exact wheel being inspected. Publishing new text cannot change what an old observation meant. One reviewed translation process covers seeded and customized catalogs.

**Non-goals.** Keep the Pages Router, URLs, session and save protocols, default language, draft schema and time zone unchanged. No language detection, account sync, translation service, live machine translation, Django admin interface translation or translation of names, producer data, notes, provider brands or single-name tea type records. Admins do edit Czech catalog fields. Preserve existing English and Ukrainian phrasing outside newly localized gaps. The current Ukrainian “пролив” versus “настій” discrepancy predates this change and needs separate resolution.

## Decisions

### 1. Keep the approved picker compact

[Desktop, 1440 × 900](evidence/B-r1-1440.png) · [Phone, 390 × 844](evidence/B-r1-390.png) · [Storybook B](http://127.0.0.1:6025/?path=/story/pages-prototypes-czech-language--b)

The user selected `pages-prototypes-czech-language--b`, revision 1. The source checkout was `/Users/Andrii/Code/Pet/tea-taster`, branch `codex/enforce-frontend-architecture`, HEAD `658866cc3faad13033bb523a8ea4fc04a8da38d7` with local frontend work. The exact temporary paths are `frontend/stories/CzechLanguagePrototype.stories.tsx` and its exclusive `frontend/stories/CzechLanguagePrototype/HistoryPreview.tsx`. Only B remains. Keep both until permanent replacement verification. The screenshots show a local history excerpt, eight sample labels and an isolated in-memory language choice. The rest of the history actions are illustrative.

Reuse the shared `MenuTrigger`, `LanguageIcon`, `Tooltip`, `Menu` and `MenuItem` in a controlled design-system molecule with localized trigger label, options, selected value and a typed selection callback. This preserves the header footprint and lets the app and catalog supply different effects. Use the existing theme, target and spacing tokens. Put the 44 px globe at the right before account controls or alone on public pages. Anchor the menu's top right to the trigger's bottom right. Keep all three rows at least 44 px high with native names, individual language tags, active tint, a trailing decorative check and announced current state. Clamp to the viewport. Keep keyboard focus visible, open on the current row, support arrows, Enter, Space, Escape and outside dismissal. Restore focus, including after a selection. Retain the localized tooltip and keep the three view tabs together during reflow.

The shell's `LangControls` connects this molecule to the active translation instance. Keep application preference effects at the app boundary above both private and public routes. Use the isolated preview instance in stories, avoiding the production singleton and local storage. Keep the existing menu ID where integration checks depend on it. Change assertions that search for visible codes to native names.

### 2. Make language decisions in one place

Keep a typed registry in `frontend/src/shared/i18n`. Derive the supported keys, menu order, document language, formatting locale and Storybook toolbar from it. Retain `tea.language` and the existing post-mount restore and cleanup in `_app`. The app starts in English and honors valid explicit preferences even when the browser locale differs. Handle unreadable and unwritable storage independently.

| Storage, translation and API key | Display name | HTML | Formatting |
| --- | --- | --- | --- |
| `en` | English | `en` | `en-GB` |
| `ua` | Українська | `uk` | `uk-UA` |
| `cs` | Čeština | `cs` | `cs-CZ` |

- **Readability.** Use one named language resolver and a pure localized label function for both wheel nodes and timeline choices. Remove binary branches from `AromaTree`, `groups`, `HistoryResults`, `historyFilters` and grouped stories.
- **Predictability.** Changing the choice updates text, the document and the best-effort preference only. Keep draft IDs, edits, filters, pending saves and active projections mounted. Store errors by key and parameters so an existing message can change language. Do not send a new request to translate a complete wheel.
- **Cohesion.** Keep date, plural and collation rules beside the registry. Use Czech plural rules for picks and infusions, including 0, 1, 2–4, 5, 11, 21 and 22. Respect the viewer's time zone and use stable ID ties in live groups, assignments, review and profiles. Keep numeric inputs and wire values unchanged. Test the units extracted by `domain/tasting/review.ts` with Czech field labels such as “Teplota (°C)”.
- **Coupling.** Only the shell owns the user's preference. The domain receives data and a language key, with no storage or React dependency. History and sharing consume their own payloads. Locale-prefixed routes would complicate direct links and OAuth returns without serving the browser preference.
- **TypeScript.** Derive `Language` from the registry, check resource and formatting tables exhaustively and narrow external strings. Accept `{ en: string, ua: string, cs?: string }` at legacy boundaries. Validate complete named-node coverage before treating Czech as present. Guard the nameless root. Require `cs` on complete responses and reject blank or partial mappings as a unit. Retain revision 1 and 2 support. Never cast arbitrary storage strings into locale keys.

Use `cs.json` for the Czech interface. Check all sections recursively for key parity, nonblank copy and matching interpolation parameters. Add the hardcoded `StatusMessage` texts and `_error` document titles to localized resources for all three languages. Keep a deterministic Czech copy of current seed labels for local examples with a parity check against the backend resource. No production lookup by English text.

Bundle local Latin Extended WOFF2 subsets for Lora 500 and variable Source Sans 3 alongside their existing licensed families in `design-system/tokens/fonts`. Existing Latin ranges end at U+00FF. Confirm the extended glyphs actually used on SVG, canvas and titles including uppercase Ř, Ě and Ů. Keep Shippori Mincho and semantic token values intact. Verify lasting coverage in Foundations, the picker, header, guest, live, assignment, profile, history, collection, review, privacy, error and shared stories with production components and no network requirement.

### Review Czech in the context of a tea ceremony

Before translating each string, identify what the taster is doing, smelling, tasting or recording. Read the surrounding screen, the action's effect and the complete message with realistic values. For a wheel entry, inspect the exact edition, ring, full path, neighboring choices and English and Ukrainian labels. Use both sources as evidence. If they disagree, verify the intended sense with the catalog owner before approval.

Keep a small glossary of tea terms and ambiguous expressions with the source key or version and node, meaning, Czech wording, example in use and rationale. Record unresolved senses explicitly. The following cases come from the current resources. The Czech examples guide review and do not establish final wording.

| Context | What the reviewer must verify |
| --- | --- |
| `fruits / sour / lime-fruit` and `plant / earthy / lime` | “Lime” means citrus in the first branch and mineral lime in the second. Compare *limetka* and *vápno* as separate candidates, including on chips without the branch. |
| `alco` and `chemical / alcohol` | Distinguish the family of alcoholic drinks from the smell of alcohol. |
| `sweet`, `sour` and `taste-sweet`, `taste-sour` | Check grammatical agreement with a group of fruits versus the taste of an infusion. |
| `taste-astringent`, `taste-bitter` and `character-flat` | Preserve astringency and bitterness as different perceptions. Read “flat” as a description of the tea's character. |
| `ui.strength3` and `ui.notes` | A distinct sensory note can be a *výrazný tón*. A field for personal observations can be *poznámky*. Read the entire intensity announcement aloud. |
| Brewing, tracking and review | Distinguish a tasting session (*degustace*), preparation (*příprava čaje*) and a particular infusion (*nálev*). Check “2. nálev” and “2 nálevy” in the numbered heading and count respectively. |

For uncertain terms, check how Czech tea practitioners use them and record the supporting example. Prague's [Buddha čajovna menu](https://buddhacajovna.cz/menu/current) illustrates successive infusions. [Čajový dýchánek's cultivar comparison](https://www.cajovydychanek.cz/a/shimamidori-kuritawase-a-saemidori-srovnani-japonskych-cajovych-kultivaru) describes bitterness, astringency and aromatic notes separately.

For task 5.7 the owner selected a documented AI review in Czech in place of the originally planned human walkthrough. Follow one tea on desktop and phone through preparation, two infusions, selection, scoring, written observations and saved and shared review. Record the reviewer and device emulation explicitly. Deployment approval remains separate. Check the three tab names against what each view actually shows. Inspect wheel labels both on their own and inside prompts, with inflection, plural forms and accessible text. Reword whole messages when inserting an unchanged label would produce unnatural Czech. Keep the approved stored label intact.

Record the reviewed resource revision, wheel versions, examples, reviewer, issues and corrections. Recheck changed wording or context, including future catalog edits, before approval. Automated checks cover missing keys, mismatched placeholders and known regressions. Only contextual review establishes that the words express the intended sense. Keep unresolved terms out of approved mappings and withhold Czech activation while any remain.

### 3. Treat each publication as a separate translation source

Every new publication stores all names together in the immutable `WheelVersion.root`. The catalog holds one editable 100-character field per language, including on retired rows. The backend registry in `wheels/types.py` drives publication, admin fields, label validation, review and API choices. The two original v1 fields remain required at the wire boundary. A new locale requires a catalog field and migration, reviewed resources and registration on both sides. Reading, saving, history and public sharing need no language branches.

A UUID can survive a rename. For older versions only, store missing names in `WheelTranslation`, unique by publication and language. Each record contains the original source identity, review provenance and a map from node UUIDs to names. Migration 0011 retains the rows and immutable trigger introduced by 0010. No new supplement is written for names already in a published tree.

1. In `tea.features.wheels`, provide a management command `wheel_translations` with export, validation, import and coverage checks. Export each version ID, publication and revision, ordered source paths, node UUID, kind, English and Ukrainian labels and proposed Czech text. Include a separate current inventory for all mutable rows, including retired and custom ones. Exclude accounts and tasting data.
2. Use reviewed Czech seed resources for the original and print editions. Match a bundled approval only to the exact source edition after resolving seed keys to local IDs and comparing paths, kinds and both source labels. Materialize a distinct mapping for each installation's actual version. All other versions require explicit review of their own manifest, including unselected categories and renamed, moved or retired leaves. Suggestions never count as approval. Record reviewer and source version for each approval.
3. Validate complete ID sets, uniqueness before building a dictionary, nonblank normalized text within 100 characters, source and approval identity, and agreement between the head and its visible current rows. Reject stale, missing, foreign, conflicting or extra entries. An identical reimport is a no-op. Run review outside the transaction. On import lock `Head`, recheck the full inventory and commit the reviewed batch atomically. Do not publish a new wheel to retrofit Czech. Never overwrite an existing approved mapping silently.
4. For fresh installs, both `seed()` and `print_edition()` build complete snapshots inside the existing publication transactions. Admin editing uses the current staff authorization, three required labels, stale-head check and validation before advancing the head. Validate every label and freeze the visible nodes under the same lock. Include a Czech-only rename. Preserve hidden nodes' current labels for restoration. Roll back the entire edit on failure.

### 4. Enrich reads once per version

Return complete trees directly. Only when a version has supplemental names, project those names onto a copy without overriding a published label. Retain the existing `en`, `ua`, UUIDs, ring, colors, ordered children and nameless root. The optional additive response field lets existing clients continue to read the same schema revisions. A new revision would cause the current validator to reject the whole wheel.

| Existing read under `/api/v1/` | Owner and behavior |
| --- | --- |
| `wheels/current/`, `wheels/<pk>/` | Wheels joins the mapping for that exact version. Use the same projection in the private wheel serializer. |
| `tastings/<pk>/` | Owner-scoped details load the related mapping with the wheel. Preserve observations, tea metadata and correction rules. |
| `tastings/` | Tastings extends `iter_colored_leaves`, `_historical_choices` and both history choice serializers. Fetch mappings with the existing version batch. Cards use (version, UUID), filters use the newest applicable version for each UUID from active owner records before filtering. Keep first-occurrence order, inherited colors and bounded query counts. |
| `public/tastings/<token>/` | Sharing joins the mapping in its existing authorized read. Expose only revision and enriched root for the wheel. Omit private IDs, review metadata and nonconsented notes. Revalidation and revocation still govern the entire result. |

Keep endpoint paths, grants, write serializers, owner locks, deduplication and payload fingerprints unchanged. Update OpenAPI examples and additive response fields. Before activation, an installation lacking a mapping can still serve the entire original bilingual tree. Once enabled, missing coverage is a release failure. Never guess a translation from a current or unrelated version.

### 5. Recover legacy drafts without changing the saved work

New drafts already persist the complete wheel. For an older bilingual draft, a tasting-owned hook supplies a display tree to `useLiveProfile` and its consumers. Check local labels first, then on online resume request only `wheels/<draft.wheel.id>/`. Match ID, publication, revision and complete ordered original tree including every existing label before attaching missing names. Recheck owner and draft identity and ignore late responses after replacement, logout or unmount.

Keep the successful translation available in memory and, when permitted, in a separate bounded browser cache of public wheel labels keyed by version and verified source identity. Store no personal details there. Handle eviction, malformed entries and denied writes as cache misses. Avoid changing `tea.drafts`, the edit clock, stale-tab counters or retry payload. Public review never consults this cache.

A device disconnected before its first download cannot know a custom historical translation. Until a match arrives, keep the old wheel usable with its original English labels when the selected language is missing. Use the shared status and retry controls in the selected language, retry on reconnection, and replace the labels together when verified. This is a temporary offline recovery path. An incomplete server import cannot satisfy release acceptance.

## Risks / Trade-offs

- **Historical review effort** → Export the actual version count and unresolved entries first. The 170 standard nodes give no upper bound for custom history. Keep a per-version review report.
- **Compatibility checks compare exact output** → Preserve original references. Review a narrowly specified additive difference for migration names, models, reviewed seed data, schema and HTTP responses. Verify every added field separately and compare the remaining contract exactly, including rejects for unrelated drift. Keep original scenario and test identities.
- **Long Czech words or fallback glyphs** → Check local fonts, narrow sectors, popovers, input errors, 3D labels and 320 px layouts. Review actual screenshots before accepting intentional changes. Never refresh unrelated boards.
- **Partially upgraded servers** → Finish the backend rollout and coverage check before deploying the client with Čeština. Use an old-client smoke test and a mixed-version fixture.

## Migration Plan

1. Rehearse on an isolated fresh database and an upgrade from the current nine migrations with original and edited versions, an old guest draft, owned and shared records. Capture the old roots, IDs, head, published times and responses.
2. Add the mapping relation and initially nullable current Czech field in a new migration. Leave prior migrations and frozen files intact. Pause catalog publication during the upgrade. Existing tasting reads and saves remain valid. Repeating `seed_wheel` must preserve custom installations.
3. Export, review, dry-run, atomically import and check each installation. Require complete historical and current coverage and no original data changes. Enforce required Czech labels on new writes. Resume catalog editing with the upgraded backend. Verify publication and rollback under contention.
4. Deploy the Czech-enabled client after all API instances serve verified data. Check both the old and new clients, public revalidation and offline resume. Keep production approvals separate from local evidence.
5. For rollback, restore the previous client first. Leave additive schema and approved mappings in place. If older server code must return, pause publication until coverage is checked again. Do not reverse migrations that would discard translations, republish old roots or change tasting references.
