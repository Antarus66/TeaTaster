# Private API migration

Deploy the API and frontend together. Retire old tabs and cached client bundles before reopening writes. Update external consumers of the previous bare arrays and unlimited purge format. On rollback restore both builds together and reconcile any completed purge batches separately. A rollback cannot reverse committed deletions.

GET `/api/v1/teas/`, `/api/v1/teas/?archived=true` and `/api/v1/trash/` return at most 100 records per page. Item fields stay unchanged. These examples abbreviate items to their IDs.

| Response | Example |
| --- | --- |
| First page with more records | `{"results":[{"id":12}],"next":"opaque"}` |
| Final page | `{"results":[{"id":13}],"next":null}` |
| Empty | `{"results":[],"next":null}` |
| Invalid cursor (400) | `{"detail":"Invalid cursor"}` |

Send the exact next string URL-encoded as the cursor parameter on the same path and filter until null. Keep the owner session fixed. A missing boundary, filter mismatch or invalid cursor requires a fresh read. Order is name then ID for teas and newest deletion then highest ID for trash. Concurrent edits can change ordering. Discard partial results and refresh after mutations. The timeline and tea types retain their formats.

POST `/api/v1/trash/empty/` with `{"ids":[12,13]}`. Submit 1–100 positive integer IDs per request, counted before deduplication. Invalid input returns 400 before deletion. A 204 covers only matching owner records still in trash. Send batches sequentially from the original confirmation. Stop on failure, reload the bin and obtain fresh confirmation. Never include new items in a retry automatically.

Personal tea, tasting and trash responses include private and no-store cache directives. Use the development OpenAPI schema for full item fields.

## Tasting sharing

Use the active owner's session at `/api/v1/tastings/{id}/share/`. GET is read-only and returns
`{"path":null,"include_notes":false,"revision":"<opaque UUID>"}` when private.
Send the current revision as `X-Share-Revision` and the CSRF token on writes.
Every success returns the current state. On 409 refresh before another decision.

- POST with an empty object issues a relative path or returns the current URL. Legacy POST may omit the revision.
- PATCH with `{"include_notes":true}` explicitly enables plain notes for that URL. Use false to withdraw.
- DELETE revokes the grant. Repeated deletion of an absent grant is harmless.

The anonymous read endpoint omits notes by default, including for migrated links. Old links
after revocation, trash, restore or replacement give the same 404 as an unknown token.
Keep paths out of logs. Roll out the new serializer with the migration and retire older
workers before reopening public reads. Rollback must keep public reads disabled on older code.
