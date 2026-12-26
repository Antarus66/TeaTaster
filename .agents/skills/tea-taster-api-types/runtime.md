# Trace a response

Start with the call into `@/shared/http`. Only its private
`src/shared/http/validation/dispatch.ts` imports the generated validator table.
The TypeScript generic disappears at runtime. To find the real check:

1. Match the method and prefixed pathname. Keep encoded segments and the final
   slash. Discard the query. A literal such as `wheels/current/` wins over
   `wheels/{id}/`.
2. Select the actual status before a range or default. Normalize the media type
   without parameters. Check a 204 without decoding. For JSON, validate the
   original value before conversion or discard, once on every page and error.
3. Separate missing coverage, absent bodies, malformed JSON, unexpected media
   and constraint failures. An undocumented HTTP error remains a `Failure` with
   its status. A malformed success in strict mode is a separate contract error.
   Preserve network and abort behavior. Never retry a write to diagnose a mismatch.

## Rehearse a receipt failure

From `frontend/`, run `npm run api:test` and
`npx vitest run src/shared/http src/features/tasting/services/saveTasting.test.ts --environment jsdom`.
For both 200 and 201, use this independent synthetic example in the fixture tests.

```js
const receipt = { id: 12, draft_id: '394c12e8-0435-465b-83b8-beb31aa53348' };
const wrong = { ...receipt, id: '12' };
```

Require the matching validator to accept the first value unchanged and reject
the second at `id`. Stub the transport only in the unit test and inspect the
collector. A safe summary is `POST /api/v1/tastings/ 201 application/json id expected integer received string`.
Keep user-supplied keys, URLs, queries, tokens, cookies, headers, notes, identifiers,
raw payloads, stacks and Ajv errors out of reports and interface text.

| NEXT_PUBLIC_API_VALIDATION | Expected behavior for the wrong ID |
| --- | --- |
| strict | Development, tests and verification reject the success and keep the original pending body. Unexpected collector events fail verification even when caught. |
| warn | Initial production setting. Report a sanitized warning and continue with the original parsed value. |
| off | Explicit opt-out skips generated checks and reporting only. |

Use `NEXT_PUBLIC_API_VALIDATION=strict npm run build` for a verification build.
To rehearse another setting build again with `warn` or `off`. Unsupported settings
must fail configuration. Next embeds public values during the build. Restart
development and Storybook after changing configuration and rebuild images
before release. Check the effective mode by exercising the wrong-ID case in
the mode tests and inspecting the collector or rejection, then require a fresh
strict `npm run api:verify`. A changed shell variable on a running image cannot
verify the browser build. Never switch modes via storage or a request parameter.

Every mode retains parsing, HTTP failure handling, cursor checks, receipt identity,
draft ownership, privacy and wheel validation. Keep freshness, typechecking and
coverage active. Compare observed keys with the generator's report. Every documented
JSON error must invoke its own validator exactly once. An unmatched status
cannot be counted as a passing body check. Diagnose the responsible layer in
the [checklist](troubleshooting.md) and rerun the [completion gate](SKILL.md).
