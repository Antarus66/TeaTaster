# Reviewed schema differences

The generator rejects extra or obsolete exceptions. Review the [operation inventory](inventory.mjs)
and [session rule](document.mjs) with the backend owner when one changes. Each exception
is limited to the exact schema shape or response key in code.

| Owner and evidence                                                                                                  | Scope and checks                                                                                                                                                                                                                      | When to remove                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Accounts](../../../backend/tea/features/accounts/serializers.py)                                                   | A guest returns `user: null`. The untyped nullable `allOf` on `Session.properties.user` cannot express this in Ajv. Use the existing Account reference or null, preserve the parent's required fields and reject incomplete accounts. | Remove translation when upstream accepts guest and member fixtures, rejects missing user, missing CSRF and invalid account, and the generated type agrees. |
| [Wheels](../../../backend/tea/features/wheels/) and [sharing](../../../backend/tea/features/sharing/serializers.py) | The empty schemas for `Wheel.root` and `PublicWheel.root` accept even a number. Only the two wheel reads, the two owner detail responses and the public result carry these fields. Validate the tree and revision separately.         | Remove the corresponding entry when a precise schema rejects malformed trees and the current, public and legacy examples pass.                             |
| [Trash](../../../backend/tea/features/tastings/trash/views.py)                                                      | POST `trash/empty/` returns a generic object on 400. Check the object shape, preserve the HTTP rejection and test invalid confirmed IDs. The validator cannot certify individual error values.                                        | Retire the partial rule when a documented field error rejects wrong values and accepts the actual 400.                                                     |
| [Sharing](../../../backend/tea/features/sharing/views.py)                                                           | POST, PATCH and DELETE on the sharing route describe a bodyless 409 while stale revisions return JSON detail. Preserve the failure and report missing coverage separately for each method.                                            | Retire each rule as its declared body, valid conflict and malformed-control tests agree.                                                                   |
| [Tastings](../../../backend/tea/features/tastings/views.py)                                                         | A conflicting POST to `tastings/` returns an undocumented 409. It must remain distinct from the 200 replay and 201 creation.                                                                                                          | Replace the gap with a tested 409 contract and verify a conflicting replay through the gateway.                                                            |

Run `npm run verify:architecture` from `frontend/` for the offline fixtures,
including [rule changes](tests/compile.test.mjs), [source validation](tests/document.test.mjs),
[publication recovery](tests/pair.test.mjs) and [coverage controls](tests/cases.test.mjs).
Use `npm run api:verify` to compare with the current candidate before completing a feature.

Ajv checks UUID and date-time formats through the bundled full format helpers.
Numbers use finite JavaScript values. The format helpers check integer shape for
`int64` and the numeric schema checks `double`. Keep explicit bounds and the
application's safe-integer ID checks. JavaScript cannot represent every 64-bit integer.
