# Verification of the tasting styles release

## Behavior and rollout

The default LaunchDarkly project has the boolean flag `tasting_styles`.
Test and Production both had targeting off and served false. The development
API evaluated the real flag as disabled. A phone browser using this API opened
a live tasting with Classic, three view tabs and no gallery trigger. The
positive cases used disposable services. No remote environment was enabled
and no production application was deployed.

## Backend review

| Question | Caller and evidence |
| --- | --- |
| Single responsibility | Accounts assembles the session. SessionFlagTests checks its two media. The provider continues to own SDK initialization. |
| Configuration | Both the session view and its serializer read BROWSER_FLAGS. A local SDK fixture produced true for both flags for guests and members. |
| Substitution | The existing is_enabled contract takes the same key and server-selected subject. The missing-file and unconfigured cases returned false. The local SDK test forbade HTTP. |
| Narrow interface | The browser receives two booleans. Tests checked the exact fields, private no-store headers and absence of a guest identity write. |
| Independence | Session callers use the flag adapter. The provider has no role in grants, consent, ownership checks or saves. The gateway test retained the original tasting after revocation. |
| Shared policy | The serializer uses the key list for its fields. Generated validators and constants matched the development schema. Older probe-only responses remain valid. |
| Simplicity | One extra evaluation uses the same subject and worker client. Review found no new database reads, locks, mutations, transactions, retry or rollback paths. |

Normal and strict runs of `python3 testing/backend/verify.py` each passed
111 harness tests, 277 application tests, 33 tests without historical adapters
and 181 historical HTTP requests. No skips or new exceptions. No changes to
models, migrations, CSRF, callbacks, consent, command discovery or access rules.
The current v2 session expectation includes the extra boolean. The historical
reference is unchanged.

## Frontend review

The shell owns gallery availability. Accounts owns the session and hook.
The design system already supports an empty gallery slot and resets the
workspace style when its access scope changes.

- Readability. The shell names the release condition separately from the grant.
- Predictability. Only true enables the action. Missing or older data selects Classic.
- Cohesion. One shell covers live tastings and private reviews.
- Coupling. Components depend on the existing header contract and receive no provider data.
- TypeScript. The generated key and optional boolean flow through the public
  hook. No extra casts, duplicated key definitions, effects or state were needed.

The permanent stories `pages-tasting-styles--styles-off` and
`pages-review--styles-off` were compared against the eight [selected
captures](design.md) at 1440 × 900 and 390 × 844 in English and Ukrainian.
Headers and tabs matched exactly. The live fixture used Spring Mist for the
tea selector. Private reviews matched in full. All three views worked after
the temporary preview was removed.

The isolated gateway passed 17 profile journeys with a default-off API and
15 release, account and sharing journeys with the enabled local SDK fixture.
Unmodified guest and private sessions exercised both values. Existing gallery
interaction tests explicitly enabled the feature in their session fixtures.
A controlled refresh switched off during an open Lotus folio picker, closed
it, kept the active profile and saved tasting, and started on Classic again
after re-enabling. The separate development smoke test used LaunchDarkly.

## API evidence

After regeneration against the development gateway, both rounds of
`npm run api:check` and `npm run api:test` passed 119 response cases and 22
strict transport tests. Each strict `npm run api:verify` run made 221 current
and 210 retired route checks. All four runs matched for status and media.
Guest and member GET /api/v2/session/ included seven JSON and six negotiated
success cases per run. Each checked the expected flag values. The session
checks also covered GET 406 and 503, HEAD and OPTIONS 200, PUT 405 and
DELETE 204, 400, 403 and 406.

Revision `095997218b164eb46bbec58d46c8ea43408a3880`
Schema input `840280f351625438e112b5eca431bb681f77b44c8a25ef13aa2ce223a81cfdc2`

| Round | SDK fixture | Checked at (UTC) | Source digest |
| --- | --- | --- | --- |
| First | off | 2026-12-27T20:06:17.099Z | `dfeef3fc2841d347d8b894e2e2edb8c297eee3b84b87ee6c8dfa03a3d2dbd062` |
| First | on | 2026-12-27T20:06:37.613Z | `dfeef3fc2841d347d8b894e2e2edb8c297eee3b84b87ee6c8dfa03a3d2dbd062` |
| Final | off | 2026-12-27T20:10:21.323Z | `c7faa111a95d1d4bbcfe9515ef44a3dd437ee9375b3b8f73647d2e4550a5fa5a` |
| Final | on | 2026-12-27T20:10:41.825Z | `c7faa111a95d1d4bbcfe9515ef44a3dd437ee9375b3b8f73647d2e4550a5fa5a` |

## Final checks

After cleanup, `npm run verify:frontend` passed architecture checks,
formatting, lint, type checking, 373 unit tests, the Storybook build, 362
catalog checks, 19 visual boards, the production frontend build and coverage
continuity. No baseline changes were needed. The catalog index no longer
contained either temporary story ID. All eight captures remain in this change.

The development API mounted the local JSON file. A fresh API image run
without development mounts contained only the shared test fixture. The
private file, local environment and root secret filenames are ignored by Git.
