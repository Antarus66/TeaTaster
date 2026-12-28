# Cloudy Mountains integration checks

## Base and ownership

The local base was `e145240`. It included all fetched main commits and both archived prerequisites. The implementation uses migration 0021 after 0020_termsnoticedismissal. The account and sharing work retained its contracts. No shared flag key, consent rule, entitlement, token definition or release setting changed.

The seed now resolves the default after publishing eligible additions. A published custom default with a newly reserved key and incompatible edition stays stored. It triggers a conflict warning and the enabled Glazed Cup takes over as default. A deployment excluding Tea Room can use the new publication when all the other free choices were already hidden. Both settings were exercised along with 36 catalog, availability and publication tests. All 38 passed.

The populated upgrade preserved old sessions, the draft, results, grants, lifecycle states, receipt replay and read-only rollback across 341 catalog rows. On a fresh disposable catalog Glazed Cup remained publication 5, revision 3. Cloudy Mountains was publication 6, revision 4. Publication IDs are database values, never rendering constants.

## Schema and real requests

The initial regeneration, pair check, independent cases and strict verification ran on the development API and an isolated gateway. Candidate `b87c0c0` passed 308 checks. The expanded run on `fbec314` with the picker enabled passed 317 checks plus 210 retired-route denials. Generated files did not change. Both runs passed 152 schema cases and 22 strict transport tests. The schema input digest was `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9`. The expanded source digest was `7e6ac222a58dd202f7816dd8408508ddb0be591c620c8a66068b5578c1f9d702`.

The existing shell and tasting current wheel, pinned wheel, save and receipt types and the review and sharing detail and public envelopes remain the service boundaries. The validators check transport shape. The shared model checks the exact key, style, artwork, revision and tree semantics, including malformed combinations.

| Operation under /api/v2/ | Status and independent assertions |
| --- | --- |
| GET wheels/current/ | 200 for each of the four defaults, three previews, hidden and restored configurations. Missing current returns 404. |
| GET wheels/{id}/ | 200 for all stock editions, original Minimalist, the older read and disabled Cloudy Mountains. Missing publication returns 404. The two stock trees match, including IDs, order, labels and pigments. |
| POST tastings/ | 201 tracked and untracked, 200 exact retries, 409 changed content. Family, subgroup and a legacy-only Lychee each return 400. |
| GET tastings/{id}/ | 200 with the saved publication, picks and exact strengths, including after hiding. Another authenticated account gets 404. |
| GET and PATCH tastings/{id}/sharing/ | 200 for state, grant and revocation using the current proof. |
| GET public/tastings/{token}/ | 200 before and after the default change and hiding. Only revision and root appear inside wheel. No private edition, ID, notes or extra fields. After revocation the same link returns 404. |

The full machine report is generated locally by `npm run api:verify` at `frontend/test-results/api-contract.json`. It contains no session cookies, real tokens or request bodies.

## Integrated journeys

The five focused browser journeys passed together on `9c4e2b8` through the development gateway with a disposable administrator and test OAuth providers. The app retained production data handling and the tests used real database writes.

- Both tests in `browser/tasting/availability.spec.js` verified the separate admin preview, default changes, a hidden choice, the disabled picker, failed session recovery, a previously opened guest draft and a member saving an unavailable edition.
- `browser/tasting/intensity.spec.js` verified two infusions, untracked state, offline edits, guest claim, rejection, a lost response and replay of the exact Cloudy Mountains save body.
- The two cases in `browser/tasting/mountains.spec.js` checked switching both ways, four options, keyboard focus, touch, filtering, incompatible selections with Undo, saved and public review, both profile views, denial to another user, absence of private requests and revocation.
- The phone tray shows the current infusion only. Resizing back to desktop shows both strengths. The stored draft preserved both occurrences. The initial browser test expected both in the compact tray and was corrected to check both views.
- A separate hover run in `browser/profile/styles.spec.js` checked a single animated preview at a time. The production Tea Room restriction was exercised through Django's exclusion setting. The actual production deployment remains untouched.
