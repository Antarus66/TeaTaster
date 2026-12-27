# Implementation review

## Account boundary

The manual command in [the operator guide](../../../testing/backend/README.md#tasting-style-access) is the only grant writer. No account export path is installed. Both root backend verification modes passed with zero findings, 111 harness tests, 269 Django tests, 25 active-only repetitions, 181 historical HTTP cases and no skipped tests. The new migration and extra schema field have explicit independent expectations. The populated upgrade compared all four existing identities with their original UUIDs and false grants. Read-only rollback, replay, purge, ownership, model discovery and both published wheel versions passed. The database default keeps inserts by an older application compatible. The additive column stays in place on rollback.

| Review question | Caller and evidence |
| --- | --- |
| Single responsibility | The command parses UUID and action. The service test rolls back the grant in a transaction. |
| Configuration | The session view reads the current flag once. The repeated grant and revoke test observes each change in both representations. |
| Substitution | The original provider callback assertions compare the same account plus a false flag. Public, guest and logout contracts stay separate. |
| Consumer scope | No access field enters a tasting request. GET and HEAD use the existing identity query. The read tests check private caching and no writes. |
| Independence | The service accepts a UUID and boolean. The concurrent test calls it without HTTP. |
| One source | A locked Identity row owns the flag. Repeated commands leave unrelated accounts, roles and owner keys untouched. Deletion removes the grant. |
| Simplicity | One boolean covers all three choices. No extra role, entitlement table, payment system or self-grant route. |

The initial generated pair check, 119 response cases, 22 transport tests and strict gateway run passed. The latter exercised 221 requests and 210 retired-route denials on disposable data, including guest, member, administrator, explicit grant, revoke, missing identity, negotiation, CSRF and logout. The new 200 variants used both media types.

## Frontend review

The design system owns the header slots, gallery, viewer, illustrated wheels and canvas surfaces. Account owns strict session discovery. Shell supplies only validated eligibility and a local account generation. ProfileWorkspace owns this visit's style. The live form and private result keep their existing controllers and record identifiers. The public layout has no access input or style slot. No new API accepts style preferences. No grant reaches the sample viewer.

| Decision | Evidence |
| --- | --- |
| Readability | The names in the gallery match the linked choices. Separate SVG components draw the three distinct compositions. The shared Row and Choice components own activation, selection state and shape. |
| Predictability | Each new workspace opens on Classic. Permission is checked before a choice and again on render. Unavailable grants, changed owners and failed drawing have explicit recovery tests. |
| Cohesion | The versioned tree supplies IDs, translations, family order and inherited colors. Only the full illustrated layout reflows. Profile rendering keeps the same measured vertices and projection, including the first infusion and gaps. |
| Coupling | Artwork has no service dependency. The viewer imports no workspace model. Shared ink stills resolve to the same files, and the sample generator rejects external and API traffic. |
| TypeScript | The five choices use closed literal unions. The nullable account uses both generated files from the same API input. Layout and grant decisions stay separate from the record contracts. Named event handlers and scoped visual companions pass the architecture scanner. |

## Comparison and checks

- The live revision of Gallery A and the permanent live and owner stories gave 810 × 671 desktop and 374 × 673 phone dialogs in all three locales. No horizontal overflow. Compared the gallery, locked example, Lotus, Petals and Open blooms. A synthetic account selected Infusion 3. The header retains language and account controls. Narrow screens shorten the Style action to a labeled leaf icon. Checked the centered tabs between 320 and 1440 px, including the Czech sign-in and Ukrainian retry controls near tablet widths.
- Full wheels at 840 and 358 px preserve the Classic tree instead of the study's twelve illustrative groups. Lotus rows use a rounded gold mark inside each petal. Ink follows the curved lane. Mountain uses a diamond on the selected fold and a folded label in its two-column list. Its last two folds open taste and character choices. The two central bands in Lotus and Ink retain those choices. All three substitute their own illustrated layout for the Classic editor.
- Checked all 142 text centers against the underlying SVG target in each illustrated layout at 1440, 390 and 320 px in English, Ukrainian and Czech. No misses. The parity suite compares the ordered IDs per ring, colors, hierarchy, unequal spans, both Limes and all fan lists, including a reordered historical tree with different nesting and count. The painter tests compare both sets of hit positions against Classic across seven fixtures. Tested interrupting transitions, switching with a zoomed and rotated camera, panel continuity and reduced motion in the live and private stories.
- Compared decoded pixels and local asset paths for the nine locked combinations before and after changing real strength and character values in each locale. No changes or product requests. Compared the same viewer image across two saved records. A real grant and revoke on a disposable account enabled all three paid choices and restored Classic without losing selections. The owner's share remained Classic with only public requests.
- Reviewed the generated candidates for all 19 boards. Only boards 1, 4, 8, 10, 12, 13, 16 and 18 differed. The new Style action accounted for every changed pixel, confined to header rows 15 through 32. Updated those images and their eight individual inventory digests after inspecting both languages, keyboard focus and layout. The other eleven references stayed intact.
- Integrated checks before study removal passed. Root backend verification ran 111 harness tests, 274 Django tests, 25 active-only repetitions and 181 historical HTTP cases. The frontend gate ran 40 architecture tests, 369 unit tests, 361 Storybook checks, 19 boards, a production build and coverage checks. The disposable gateway passed all 108 journeys including publication, authentication, save recovery, touch input, archived review and anonymous sharing. Both generated files passed the served-schema check. The strict gateway verified 221 responses and 210 denials during integration.
- Review limits include simulated phone and touch input, local provider fixtures, no physical-device or live staging run, and the intentional absence of payments. The account grant controls the application UI. Client drawing code and public fixed example files ship to the browser. No private data is protected solely by a drawing choice.

## Strict API evidence after prototype removal

Account, shell, live tasting, owner review and sharing used one candidate. The development schema check, 119 unit cases including 117 JSON validators, 22 transport checks, strict real requests and retired-route checks passed. Only the identity providers were simulated. Full machine-readable results are in the local `frontend/test-results/api-contract.json`. The table lists every session variant. The field is required on authenticated accounts. Guests remain null.

- Checkout `d48bb5f693fe5c3a4cfe6f7b9e0415d40643406e`, including local edits.
- Source digest before recording results and checking the final task `9db8510c57c6fff47e37e14eba8ba1e2da701fd4fc410b8ebf69a75be287bf24`. This digest covers the OpenSpec files themselves. The local report from the repeat run includes the final task record.
- Common input digest `689133a39597c2d494e1480013620183a8eb4ee4a08444f8227607706d896f00`.
- Checked at 2026-12-27T14:08:26.236Z. Mode strict. Unit result passed. All 221 real cases and 210 retired-route denials passed.
- `schema.ts` SHA-256 `b3d1eb753a216568f6f9ba31fb0b91157f4ecbd55530a4e897806ada34ea6bcc`.
- `validators.mjs` SHA-256 `97fc5d377c000ff3c71f9b7c232a41885b6e90b6e89a428882a28bf18fe20141`.

| Operation | Status | Media | Outcome | Cases |
| --- | --- | --- | --- | --- |
| DELETE `/api/v2/session/` | 204 | no body | empty | leave-Logout, vendor-logout |
| DELETE `/api/v2/session/` | 400 | application/problem+json | valid | leave-invalid |
| DELETE `/api/v2/session/` | 403 | application/problem+json | valid | leave-guest, leave-csrf, vendor-csrf |
| DELETE `/api/v2/session/` | 406 | application/problem+json | valid | leave-format |
| GET `/api/v2/session/` | 200 | application/json | valid | session-Guest, session-Member, session-AfterDenial, session-Reconnect, session-Granted, session-Revoked, session-Admin |
| GET `/api/v2/session/` | 200 | application/vnd.tea-taster+json | valid | vendor-discovery, vendor-guest, vendor-reconnect, vendor-Granted, vendor-Revoked, vendor-Admin |
| GET `/api/v2/session/` | 406 | application/problem+json | valid | session-format |
| GET `/api/v2/session/` | 503 | application/problem+json | valid | session-unavailable |
| HEAD `/api/v2/session/` | 200 | application/json | protocol | session-head |
| OPTIONS `/api/v2/session/` | 200 | application/json | protocol | session-methods |
| PUT `/api/v2/session/` | 405 | application/problem+json | protocol | session-unsupported |

### Shared session recheck

While recording the results, the separate `expose-session-feature-flags` work added optional `feature_flags` alongside `user`. A repeat check caught the schema change. After coordinated regeneration, `api:check` and `api:test` passed again. The combined strict report at 2026-12-27T14:10:52.824Z on the same revision recorded source `3acb4b2441570fc338d8dcc9504c2fce6220173a81e8f01c37e53556a603f1d7` and common input `628df6079befcc97f9425d943565662f99238d45596e2e67060b46e0157d5930`. All 221 response outcomes and 210 denials matched the earlier run exactly with the local probe enabled, including the grant, revoke and role assertions in both media. The style control only reads `user.premium_styles`. The two decisions remain independent. The focused account, gallery and drawing tests passed again.
