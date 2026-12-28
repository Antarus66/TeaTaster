# Wheel availability verification

All changes and checks are in the isolated integration checkout on
`codex/parallel-integration-wheel-d28`, starting from `6328e17`.
The original wheel selection change remains archived separately.

## Ownership and access

The [Django administration page](visuals/administrator.png) uses the existing
`TeaAdmin` site and account session role. `WheelAdmin.get_urls` wraps the
handler in `admin_view`. Reads and writes require an active staff superuser.
The production gateway additionally protects the entire admin prefix. No
subscription, role assignment, new flag, public management API or production
change is included. Only the protected document supplies the form token and
catalog rows. Static assets contain shared controls and sample artwork.

The default is protected in the service, including from the existing admin
bulk action. We keep all three free wheels and all three samples visible on
upgrade. The four visible choices in the design are illustrative. The head
stores hidden published wheel identities as integers and sample keys as
strings. A choice remains hidden through republication or reseeding.
The current public read provides enabled offers. The pinned read remains
available for existing tastings regardless of a wheel's visibility.

## Backend review

| Decision | Caller and evidence |
| --- | --- |
| Responsibility | WheelAdmin registers the URL, the view translates GET and POST, queries prepare read models and services own changes. The access and form tests cover the route. |
| Policy | The current read and administration use the same published free editions and built-in sample identifiers. The sample rejection test covers empty and partial lists. |
| Compatibility | Pinned reads preserve the previous shape. The historical comparison in test_hidden_does_not_change_history_or_publication checks the original read after republishing. |
| Narrow interfaces | The picker reads filtered descriptors and keys. Admin rows carry switch state. The saved response excludes the current menu. The current and pinned API cases exercise both shapes. |
| Independence | set_availability and choose_default take primitive identifiers and raise validation errors without an HTTP dependency. The competing update test calls both directly. |
| One source | A locked Head row serializes choices with default selection and publication. Invalid writes roll back, repeated desired-state writes do nothing and a race leaves one valid default. |
| Simplicity | The administrator posts one CSRF-protected form. The POST redirects to an authoritative GET. No extra version, per-row query, role lookup service or draft write is required. |

The access matrix sends direct GET and POST requests as a guest, member,
staff-only user, superuser without staff status and inactive administrator.
None can view or mutate availability. The valid administrator can read and
submit. Missing CSRF fails with 403. The admin wrapper disables caching.
The selector reads the head once and joins published editions to their
current versions. Sample filtering is in memory. Pinned versions, owner
isolation, sharing, consent, callbacks and receipt replay retain their paths.
The registration model is unchanged. The migration adds one noneditable
field to the existing model. Reviewed route, schema and migration expectations
are in testing/backend/wheel_contract.py. Original references are unchanged.

## Frontend review

- Readability. WheelAvailability composes typed AvailabilityRow controls
  with the existing Button, Heading, Icon, Link, WheelPreview and theme.
  The two labeled groups separate free defaults from fixed samples.
- Predictability. A switch sends enable or disable. The default has no
  disable action. A rejected request shows the server's choices and an
  alert. The gallery waits for the current menu and reports a failed
  refresh without changing the draft.
- Cohesion. The design system owns rendering, translations, keyboard
  behavior and stories. Shell owns a separate entry for Django's native
  form. The tasting hooks own refresh, reconnect and draft lifetime.
- Coupling. Current choices and pinned editions are separate. The picker
  and sample viewer share one subset. Session and draft changes invalidate
  pending reads. The feature flag continues to gate editable tasting UI.
- TypeScript review. Readonly row inputs, explicit action literals, named
  callbacks, narrowed DOM controls and runtime validation of preview keys
  preserve boundaries. The standard Vite config is inventoried as build
  configuration. Only the standalone screen is added as a secondary design
  system entry, keeping its code out of the public app entry.

## Contract checks

The development gateway supplied the schema for api:generate and api:check.
Independent response cases cover older payloads, empty and populated lists
and an invalid key. The first run exposed a required-field override for
previews. Keeping it optional also permits historical reads without offers.
api:test passed 146 cases including 143 JSON validators and 22 strict
transport tests. Both wheel endpoints were exercised in JSON and negotiated
media. GET /api/v2/wheels/current/ and GET /api/v2/wheels/{id}/ covered
200, 404 and 406. The strict run also checks HEAD, OPTIONS and 405, the
default, both alternatives and a historic edition. The administrator route
is HTML and is tested separately through the gateway.

Implementation api:verify ran in strict mode with a disposable database.
All 266 checks and 210 retired-route denials passed. The source fingerprint
includes the worktree.

- Revision `23e9a2bb7ec30e47a7766efe14e2cfb71a8970af`
- Source `9d476db7c0a4c494b162f0c84e2da5117d6cb97e63663a59f3f0f26dd96e5a2d`
- Pair input `fc2cf147e8757e298e967fab198d539330ef9412916cc441ed6045dfc51b0619`

## Integrated checks

- Both backend verification modes passed with zero findings. They ran
  353 tests, 33 without historical adapters and 112 harness tests, with
  zero skips. They checked 181 historical requests, 132 routes, 20
  application migrations, 26 schema operations and 281 stable IDs. The
  separate scenario inventory is a presence check only.
- The populated upgrade passed from both migration branches through
  0019. The 0019 rollback, irreversible catalog boundary, reapplication,
  receipt replay and read-only rollback were checked. The verifier needed
  a new leaf migration and a shorter explanatory comment. No exceptions
  or baseline replacements were added.
- The local gateway passed all 140 browser journeys with the release
  decision off. Tests needing the picker use the existing session flag
  fixture. The expanded availability test then passed with the original
  edition hidden through save and private review. The 12 affected journeys
  also passed with the gateway decision on. The server and catalog were
  real. OAuth used the local provider fixture. The former premium artwork
  scenario uses a simulated historical grant and edition.
- Checked guest redirection, return navigation, six switches and overflow
  on the [phone page](visuals/administrator-phone.png) in English, Ukrainian
  and Czech, and the actual desktop page. Reopened the six affected stories
  from the live catalog after cleanup. The rebuilt and running indexes
  both contain the permanent entries and no temporary availability story.
- The frontend architecture check reviewed 688 sources. The advisory length
  findings in the edited files cover row and group composition, gallery and
  sample navigation, asynchronous refresh and draft switching. Each stays
  with its rendering or state owner. No directory limit was relaxed.

The completed implementation passed a second api:check, api:test and
strict api:verify with 266 checks and 210 retired-route denials.

- Revision `8a39df1ed2ec70aff3ad9afac20dd95c698572d6`
- Source `0692436ee9fd10325e8a77b7149bb4a5a72147b4009e9c9a2efec363701859e2`
- Pair input `fc2cf147e8757e298e967fab198d539330ef9412916cc441ed6045dfc51b0619`

## Release checks and limits

The focused history and HTTP run passed 91 tests. The final frontend
source gate passed architecture, formatting, lint and type checks.
The unit run passed 442 tests and the permanent catalog passed 422 checks.
The integrated frontend command stopped on the same intermittent macOS
raster in boards 1 and 18. Actual PNGs had the same digests as the earlier
workspace captures. Preserved the diffs locally. The fresh four-worker run
passed all 19 comparisons with unchanged references. Resumed the remaining
production build and continuity check. Both passed, covering 14 routes,
363 stories, 64 components, 10 overlays and 140 browser journeys.

The local standalone production build served the exact bytes for admin.js,
admin.css and base.css with the expected content types. Vite reports a
612 kB minified administrator script (192 kB gzip) and a future native
config-loader warning for the shared profile module. The separate script
loads only on the administration page. The framework's existing dynamic
document mode and architecture advisories remain in place.

Only disposable local data and services were used. Production credentials,
staff admission and real subscriptions were not exercised. A picker that is
already open refreshes on its next opening or on reconnect. An older client
can retain cached options. Availability controls discovery. A pinned version
can still be read and used to finish a tasting.

The separate post-cleanup verify:design run passed in full, including
all 19 visual boards without retries. Both continuity checks passed against
the final reports. The six permanent entries were also reopened successfully.
