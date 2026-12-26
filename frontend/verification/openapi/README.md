# Reviewed schema differences

The generator rejects extra or obsolete exceptions. Review the [operation inventory](inventory.mjs)
and [session rule](document.mjs) with the backend owner when one changes. Each exception
is limited to the exact schema shape or response key in code.

| Owner and evidence                                                                                                  | Scope and checks                                                                                                                                                                                                                      | When to remove                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Accounts](../../../backend/tea/features/accounts/serializers.py)                                                   | A guest returns `user: null`. The untyped nullable `allOf` on `Session.properties.user` cannot express this in Ajv. Use the existing Account reference or null, preserve the parent's required fields and reject incomplete accounts. | Remove translation when upstream accepts guest and member fixtures, rejects missing user, missing CSRF and invalid account, and the generated type agrees. |

Wheel roots and revisions, trash versions, invalid inputs and conflict details
are part of the checked contract. Only 204 responses are bodyless. Keep the
wheel domain checks for supported revisions, languages and node identity.

Run `npm run verify:architecture` from `frontend/` for the offline fixtures,
including [rule changes](tests/compile.test.mjs), [source validation](tests/document.test.mjs),
[publication recovery](tests/pair.test.mjs) and [coverage controls](tests/cases.test.mjs).
Use `npm run api:verify` to compare with the current candidate before completing a feature.

Ajv checks UUID and date-time formats through the bundled full format helpers.
Numbers use finite JavaScript values. The format helpers check integer shape for
`int64` and the numeric schema checks `double`. Keep explicit bounds and the
application's safe-integer ID checks. JavaScript cannot represent every 64-bit integer.
