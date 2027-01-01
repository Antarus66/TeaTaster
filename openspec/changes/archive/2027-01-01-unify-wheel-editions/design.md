# Move temporary artwork to the published wheel path

## Context

The [proposal](proposal.md) follows the shared composition migration and the frontend registry refactor. The initial local catalog contains six published wheels and three temporary style keys. `section_ids`, `picker_options` and `management_rows` append those keys independently of wheel records. The existing premium check accepts only Glazed Cup and Lotus folio. The client can apply a temporary style over a different draft and discard the style on reload. These facts explain why both ends must change together.

The selected B revision 1 (`pages-prototypes-wheel-catalog--b`) exercised the three existing drawings on a Glazed Cup sample with 136 aroma IDs and 39 observations over six infusions. This is rendering evidence only. The edition switch, drafts, saves, authorization and public reads need their own tests. The catalog change owns B and its screenshots.

## Goals / Non-Goals

**Goals.** Upgrade the existing three premium offers in place. Use the same ordered `TeaWheel` revision as current Lotus folio, Citrus, Glazed Cup, Cloudy Mountains and Shino. Preserve administrator choices, private data, old receipts and exact pinned versions.

**Non-goals.** No new picker layout, selection gesture, flag, purchase, entitlement, standalone preview database or third composition. Keep the approved artwork and current locked sample controls. Do not publish historical experiments.

## Decisions

### 1. Distinguish the version, wheel and visual identity

Use the following mapping for new publications. Keep the existing renderer codes and introduce unambiguous public wheel keys. The candidate wire revisions assume the composition change reserved 6 for Lotus. Inspect the integrated revision map, existing data and schema before reserving these values. Fail preflight on conflict. Never silently choose different numbers per installation.

| Existing sample and style | Published key | Initial artwork version | Candidate wire revision | Required views |
| --- | --- | --- | --- | --- |
| `brush` | `ink-currents` | 1 | 7 | Ink currents, Watercolor, Brush wakes |
| `ripple` | `ripple-pools` | 1 | 8 | Ripple pools, overlay, evolution |
| `folds` | `mountain-fan` | 1 | 9 | Mountain fan, unfolding profile, Paper folds |

The stable wheel ID identifies an admin row. The publication ID identifies the immutable version selected or saved. The public key identifies an offer in `premium_order`. The wire revision identifies a drawing for public results where only `revision` and `root` are available. The internal composition revision is separate. All three are independently versioned premium wheels, with the same protected `TeaWheel` reference and no copied hierarchy.

Use the existing wheels feature in the single Django `tea` app. Extend its reviewed publication policy for these exact key, style, artwork version, revision, premium tier and issued composition bindings. Require a legitimate version issued through this path, including earlier legitimate publications after republication. A blanket grant for all rows with a supported style would let the existing historical `ink` / `brush` fixture authorize a new save. Retain the rejection test in `tastings/tests/test_wheel_editions.py` and add a same-name control. Keep the independent checks for supported private versions, old drafts, visible offers and public drawing resolution.

### 2. Convert the offer slots atomically

`backend/tea/features/wheels/` owns models, queries, admin, services, validators, seed reconciliation and wheel serializers. Preserve discovery and admin routes. Allocate migrations after the composition change's integrated leaf. Use the same protected publication and composition APIs, including their lock order, rather than calling older seed helpers that make per-wheel groups.

1. Preflight current and pending data, reserved keys and revisions, the canonical composition, enabled and hidden offers, effective section order and current default. Detect local conflicting rows and ambiguous mixtures of sample keys and IDs.
2. In one transaction lock `Head`, the shared composition and affected wheels in stable order. Recheck preflight. Create the three identities and publications using the current shared revision. Include hidden slots. Validate all three before exposing any.
3. Translate each former string key in `hidden_choices` to the corresponding wheel ID and in the premium `picker_order` to its serialized wheel ID. Preserve the configured sequence and absence of an administrator override. Provide the original default sequence for an unconfigured installation. Preserve the entire free section, premium flags and grant history.
4. Switch management and public offer generation to published records. Never append the retired keys. Keep the old constants only at legacy decoding, image lookup and migration boundaries. Use a single status and order source for picker, admin and locked sample navigation. Stale form submissions with prior identifiers must fail safely.
5. On a new installation seed directly once the shared composition exists. Migration runs on an empty database must defer data creation to initialization. A repeated seed after edits recognizes installed editions and makes no new publications, memberships or order changes. A failure at any write rolls back all three.

Preserve staff, superuser, CSRF, conflict and default protections. Only eligible enabled free wheels can be defaults. This change does not change `TeaRoom`, even where its sole wheel is excluded.

Use the composition publisher's full set of bound wheels for subsequent updates. Include the three new editions even when hidden or inaccessible to the acting user. A single later `TeaWheel` edit must create one shared composition revision, advance all eight current publications together, and retain every prior version for pinned reads. A display-only update to one design reuses that composition revision and leaves the other seven publications in place. Check both cases with a hidden new edition and a saved result. A failed validation on any design must leave all eight current pointers unchanged.

### 3. Preserve the API boundary and server authorization

Keep the existing two response media and route templates. The current menu sends the new `alternatives`, explicit `previews: []` and, when customized, the ordered enabled public premium keys. An omitted preview list has legacy fallback behavior. Pinned responses remain free of current menu and admin data. Distinguish an old cached menu from current responses without relaxing validation for duplicate, conflicting or unknown entries. Keep the v2 public result limited to the existing public allowlist. Reuse existing HTTP controls, owner scope, transaction and replay handling.

| Consumer and v2 operation | Evidence required |
| --- | --- |
| Shell and tasting, GET `session/` and GET `wheels/current/` | Guest, member, absent decision, grant matrix, customized and default order, hidden and empty premium groups, old menus, both media |
| Tasting, GET `wheels/{id}/` | Three supported tuples, exact identity match, tree validation, older versions, missing version and conflicting revision controls |
| Tasting, POST `tastings/` | 201 then 200 with identical receipt, changed-payload conflict, rollback on invalid IDs or denied grant, stable retries after revocation |
| History and review, GET `tastings/` and GET `tastings/{id}/` | Owner isolation, mixed versions, original strengths and labels, old sample lookalikes and no extra per-row queries |
| Sharing, GET `public/tastings/{token}/` | Correct public revision and all views for each new wheel, prior editions, no private keys, invalid and revoked links |

Keep aliases derived from the exact operation under each feature's `types/`. Give service functions explicit promise results. Pair generated types and runtime validators, with independent example and rejection controls. Test exact method, template, media, status, fields, runtime execution and domain validation using strict real endpoints. Keep form endpoints in gateway tests.

`tasting_styles` enables the editable picker. An account grant and affirmative `premium_wheels` decision enable applying a premium design there. The server independently checks publication eligibility and both premium conditions on a new save. Keep existing same-owner replay lookup before new-save eligibility, conflict and purge semantics. Never authorize a request from a local appearance, client-only flag or published name.

### 4. Use the ordinary selection flow

- **Readability.** Normalize offers into typed published items with a separate locked sample capability. Keep style-to-sample lookup distinct from entitlement. No string matching against translated labels.
- **Predictability.** On explicit selection refresh as required, use the existing `useWheelSwitch` path to fetch and verify the exact target and commit through `switchWheel`. Ignore stale owner, request or draft generations. Clear the old temporary selection without converting it into a saved version. An offline, stale or failed switch leaves the current draft unchanged. Preserve pending payloads exactly.
- **Cohesion.** Tasting owns requests, draft revision, undo and save. Retain compatible IDs, strengths, assignments, infusion, panel and valid camera state. Across compositions reconcile by actual IDs with the existing removed-choice notice. A menu refresh, card hover or closing a sample never changes a draft.
- **Coupling.** The consolidated registry supplies the three existing renderers and common scene contract. Use readonly discriminated types and exhaustive guards for private, public and legacy reads, with no union cast or generic premium bypass. Shell supplies access and admin orchestration. Sharing and review consume pinned output without session-dependent artwork.

Preserve the current gallery, `WheelPreview`, sample sheet, existing design-system controls, tokens, responsive behavior and focus return. Use the existing permanent production card state for an eligible edition. With no temporary offers the existing live-only hint has no entries. Keep the prior 3D-first Spring Mist image viewer for these three locked choices, including accessible tabs, enabled sample order and failure state. Generate consistent fixed `TeaWheel` examples through the established asset process, retaining original versioned prints. Guard against duplicate tabs, drift in motif assignments, changed measurements and loading WebGL on a locked sample. Do not depend on the Storybook prototype.

## Risks / Trade-offs

- **Older clients cannot read the new revisions.** Deliver the compatible readers and cache refresh first, then activate the offers together. Exercise a stale menu and an existing draft before cutover.
- **Historical rows look like legitimate editions.** Match the exact server-approved publication family and shared binding. Test minted, historical and forged examples independently.
- **Hidden rows or samples return in the wrong order.** Compare full and visible order before and after conversion, including an explicit empty sample list and failed reorders.
- **Equal trees select the wrong artwork.** Test private and public round trips for each revision with identical observations and three different drawings.

## Migration Plan

Integrate and verify the composition and architecture changes. Agree the tuple matrix and independent fixtures. Prepare the backend and client on separate paths against that matrix. Test the upgrade on a populated disposable database with restricted roles and on a fresh install. Validate twice with reseeding and an injected failure. Require matching client and server evidence before activation. A failed conversion rolls back atomically. After real saves exist, keep all published versions readable, hide affected offers if necessary and repair forward without deleting published IDs. This plan performs no deployment.
