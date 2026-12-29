# Tea Wheel

Explore a bilingual English and Ukrainian aroma wheel, record a tasting and compare infusions. Start as a guest and sign in with GitHub, Google or Facebook when you want to save.

![Tea Wheel guest home page with the aroma wheel and Start a degustation button](docs/screenshots/home.webp)

## Three views of a tasting

This sample tasting follows Spring Mist oolong through six infusions.

### Full wheel

![Full wheel with the brewing details and selected flavors for the third infusion](docs/screenshots/full-wheel.webp)

### Taste profile

![Taste profile for the third infusion beside a table comparing aromas across all six infusions](docs/screenshots/taste-profile.webp)

### Taste evolution 3D

![Six stacked profiles showing how the aromas shift from jasmine and lemon to dark honey and sandal](docs/screenshots/taste-evolution-3d.webp)

## Choosing a tasting wheel

New installations start on **Shino**. Eight of the nine stock wheels use
**TeaWheel** with 16 families, 44 subgroups and 136 aromas. **Tea Room**
uses **TeaRoom** with 120 outer aromas and 22 inner choices. Saved tastings
and public links keep their original publication, including the earlier
Lotus folio and the 144-aroma Minimalist.

Open the [Wheel picker](docs/feature-flags.md#tasting-wheel-picker) to
refresh current offers. Choose a wheel by name. Undo restores observations
removed by switching wheels. On Glazed Cup, open a family or subgroup to
inspect it. Select an aroma on the wheel or in Selections. On compact
screens the list contains the choices in the open family. Press Escape
or choose All families to return to the swirl.

### Managing named wheels

Active staff superusers can open **Profile → Administration** or
[Wheels → Wheel availability](http://127.0.0.1:8080/admin/tea/wheel/availability/).
Production also requires staff admission at the gateway.

1. Select a wheel by name. Change its design and collection, then choose
   **Save changes**. Other pending rows keep their edits.
2. To create another wheel, choose **New wheel**, enter a unique name and
   select a [compatible pairing](backend/PRIVATE_API.md#named-wheel-administration).
   Multiple names can share the same design and collection.
3. New wheels start hidden. Enable and reorder each one independently.
   Switches save immediately. Choose another enabled free default before
   disabling the current default or moving it to a premium design.
4. Choose **Back to tastings** to return to the site. Existing drafts and
   saved results retain their wheel versions.

Production excludes the reserved Tea Room wheel and its classic drawing
from new offers. Other compatible designs can use the TeaRoom collection.
Premium wheels require the release decision and an account grant for use.
Locked users can inspect samples.

To update the collection itself, edit TeaWheel placements and families,
then use **Publish selected wheel** on a bound wheel. The reference catalog
editor republishes TeaRoom changes. All wheels bound to a changed collection
advance together, including hidden ones. See the [migration and recovery
guide](testing/backend/README.md#minimalist-publications).

The two collections share 48 descriptor IDs. Their 230 active choices and
seven historical choices belong to one vocabulary. A local caption can
differ between collections. See the [descriptor review guide](backend/DESCRIPTOR_REVIEW.md)
for duplicate checks and the [wheel migration guide](testing/backend/README.md#install-or-upgrade-the-wheel-catalog)
for new installations and upgrades.

## Design handoff

Open [Pages → Wheel catalog → Reading pane](http://127.0.0.1:6024/?path=/story/pages-wheel-catalog--reading-pane)
for one row per design. Select a name, then Wheel, 2D or 3D. Follow the
original links for archived versions and studies. The [frontend registry](frontend/src/design-system/wheels/README.md)
maps each production design to its drawing, projections and tests.

For live comparisons, run `npm run storybook` from `frontend/` and open [Pages → Prototypes](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--a). The [live index](frontend/stories/README.md#live-prototypes) links all 28 Aroma Atlas, design system and launch stories.

Open the [18 interactive 3D taste evolution prototypes](design-handoff/prototypes/aroma-atlas/revision-3/Gallery.html) locally in a browser. The [Aroma Atlas collection](design-handoff/prototypes/aroma-atlas/README.md) keeps all three revisions together, from the first aroma wheels to the 2D taste profiles and three 3D options for each wheel. Browse the [prototype library](design-handoff/prototypes/README.md) for other UI studies.

The [design brief and UI inventory](design-handoff/Tea-Taster.md) opens with the requested redesign, followed by the current screens and feature specifications. Keep the Markdown and its `screens/` folder together. To export the committed package from the repository root, run

```sh
git archive --format=zip --output=Tea-Taster-design-handoff.zip HEAD:design-handoff
```

## Tasting

- On guest home, choose a flavor to start with that first pick or use **Start a degustation** for an empty wheel. Resume keeps the original time and picks. The whole wheel stays in view. Family headings do not start a tasting.
- On wide screens, edit **Tasting details** on the left and manage infusions on the right. On smaller screens, switch between **Tasting details** and **Selections** below or beside the wheel. The active infusion controls which brewing values you see.
- Sign in to enter details. Select an active tea or use **New tea**. Select the same star again to clear the rating. **Save tasting** writes to your account. If confirmation is lost, **Retry save** resends the original request.
- Signed-in home shows your newest tastings first. Use **Filters** to add or replace a criterion, × to remove one, or **Clear all**. Each card shows the local start date and distinct flavors in their original colors. Open the tea link for the time, individual infusions and corrections.
- Open the header menu for **Tasting history** and **My teas**. The Tea Wheel name in the menu links home. On either page, the bottom-right bin opens a drawer. History lets you restore deleted tastings or confirm emptying the trash. Use the restore icon beside an archived tea to return it to My teas and new tasting choices.
- Use the pencil to edit a tea across past and shared results. The bin beside that tea archives it for future tastings. Archiving leaves stored harvest years intact.

- Select an aroma or descriptor. Select it again to remove it.
- Turn on infusion tracking to record picks separately for infusions 1–20. Turning it off keeps the assignments locally. Saving with tracking off records one unnumbered set.
- Filter your history, review the original wheel and the readings beneath each infusion, correct metadata or start another tasting with the same tea.
- Saved tastings are private by default. Open **Privacy** in a saved result to create, copy or revoke a link. Anyone with it can read the tea, results and brewing details. Notes are hidden on new and migrated links until you select **Include my notes**. Changes apply to future reads. Revoking or moving to trash permanently invalidates the URL. After restore, create a new link. Previously copied content cannot be withdrawn.

## Exploring a tasting

Open **Taste profile** or **Taste evolution 3D** in a current tasting, saved result or shared link. Both use the wheel from the tasting. The plan looks down on the same points that form the tower. Infusion 1 sits on the wheel. Later infusions rise above it. Skipped numbers leave a gap.

- The distance from the centre shows aroma intensity from 1 to 5. An unrated aroma appears at the same distance as a 4. Its inspection text says that the intensity is unset, and its badge stays plain.
- In **Table**, select an aroma to follow it across infusions or select a coloured cell to inspect a single occurrence. **Infusions** lists the picks and available brewing measurements. Select a number to focus on one infusion. Choose **All** to clear the selection.
- Select a number to highlight an infusion. Select it again or choose **All** to see the whole sequence. Returning to **Full wheel** during a live tasting restores the last number you chose manually.
- Drag the tower or focus it and use the arrow keys to rotate. Use **+** and **−** to zoom, and **Home** to reset the camera. You can hide the aroma names and infusion numbers independently.
- **Full wheel** keeps the familiar selection badges. In a current tasting, hold an outer aroma to rate it or focus it and press **1–5**. Press **0** to clear its intensity and keep the pick. Saved and shared observations are read-only.

## Competitor research

The [research index](docs/competitor-analysis/README.md) links the market overview and
the [tea wheel comparison](docs/competitor-analysis/tea-wheel/README.md). Look up a
tasting note across products or compare how each app groups aromas, tastes and textures.

## Development

Copy `.env.example` to `.env` and set your own secrets. Run `docker compose up -d --build` at the repository root. Open http://localhost:8080. The migration job runs after PostgreSQL becomes healthy. Recreate with `docker compose down && docker compose up -d` to retain the named volume. Use `docker compose exec api python manage.py createsuperuser` for /admin/. This loopback stack uses development defaults. Outside development require HTTPS, DEBUG=0 and explicit hosts and secrets.

### Feature flags

Django evaluates [feature flags](docs/feature-flags.md) through OpenFeature
and LaunchDarkly. React reads approved booleans from the session using
`useFeatureFlag` and generated `FEATURE_FLAGS` constants. Leave both
`LAUNCHDARKLY_SDK_KEY` and `FEATURE_FLAGS_FILE` empty to keep flags off.
The guide covers development and production, offline testing and adding flags.

### Live reload

The default Compose override, GitHub callback stack and isolated browser-test stack all use live reload. After upgrading an existing stack, run `docker compose up -d --build` and `docker compose restart gateway` once to load the new Nginx configuration. Refresh any tabs opened before the upgrade.

- Next.js watches components, pages, styles, the design system, models, translations and public files. Fast Refresh updates compatible edits in open tabs. Some changes trigger a full page reload. Refresh manually for static assets.
- Gunicorn reloads imported Python modules in `backend/config` and `backend/tea`. Make a new request to see the result. Run `docker compose exec api python manage.py migrate` for schema changes. Rebuild for dependencies, image configuration and files outside the mounts.
- To check reload, open the home page and temporarily add `:root { --reload-check: active; }` to `frontend/src/styles/globals.css`. Check the variable in browser developer tools without refreshing. Save a comment in `backend/config/urls.py`, check `docker compose logs --tail=20 api` for worker reloads and verify `curl -fsS http://localhost:8080/api/v1/ready/`. Undo both edits.
- Use `docker compose -f compose.yaml up -d --build` for a local built-image check. It still accepts development credentials.

### API types and response checks

The [product API](backend/PRIVATE_API.md) uses `/api/v2/`. The browser
discovers links and actions with `GET /api/v2/session/` and
`Accept: application/vnd.tea-taster+json`. A public bookmark opens only
its anonymous result. Direct clients can request `application/json`.
The gateways return 404 for retired v1 product paths. Reload old tabs
and retry pending work explicitly as the same owner. There is no API
version selector in this build.

Use Node 24 and run `npm ci` in `frontend/`. Confirm the development gateway serves
your checkout. The default source is `http://127.0.0.1:8080/api/v1/schema/?format=json`.
For a different loopback port, prefix the generation and comparison commands with
`TEA_SCHEMA_PORT=8321`. The development schema describes the v2 product and
the retained `GET /api/v1/ready/` probe. Production hides the schema.

| Command from `frontend/` | Purpose |
| --- | --- |
| `npm run api:generate` | Read the development schema once, verify the operation inventory and write the types, validators and flag constants. |
| `npm run api:check` | Reproduce all three outputs in memory and check for drift. |
| `npm run api:test` | Exercise each checked-in validator and strict transport tests offline. |
| `npm run api:verify` | Run the [feature completion check](frontend/verification/README.md) with a disposable backend after regeneration and before sign-off. |

Review and commit `src/shared/types/schema.ts`, `src/shared/http/validation/validators.mjs`
and `src/shared/constants/featureFlags.ts`
together. Run `npm run typecheck` for the consumers. If generation is interrupted,
ensure no writer is running, clear any stale `node_modules/.cache/tea-api-generation`
directory and regenerate. Startup and offline checks reject missing or mixed outputs.
Do not hand-edit these files or change the backend reference.

For each new response body, add an independent example and failing control
for its method, route template, status and media in the
[offline cases](frontend/verification/openapi/cases/examples.mjs). Check
bodyless successes in the transport tests and add a real gateway case.
[Compatibility rules](frontend/verification/openapi/README.md) document
reviewed schema translations and their removal conditions.

### Production

See the [managed hosting and CI guide](deployment/HOSTING.md) for Lightsail Small, Neon Free and owner-controlled releases.
Run `python3 -B deployment/preflight.py` from the root to check the local
revision, public inputs and workflow hashes without signing in. The
[offline release guide](deployment/DELIVERY.md) covers rehearsal, costs
and the remaining provider connections.

Pull requests and main run **Tea Taster CI**. A pass never changes the running service.
Only the owner can start **Prepare release**, which closes access for maintenance
and requires a verified recovery point before changing existing data. The service
stays private during testing. The owner separately starts **Deploy production**
for the verified candidate. Check the workflow summary and protected evidence
before admission or rollback. The planned node costs $15 per month with a monthly
project limit of $25. Recheck all charges before provisioning. The live setup and
[recovery drill](deployment/DRILL.md) still need verification.

Follow the [production runbook](deployment/README.md) with a dedicated project, private inputs and a verified backup. From the repository root run `python3 deployment/launch.py /secure/tea tea-release-main check` before building. Keep public access closed until the release checks and operator approval are recorded.

Before opening public access, review the [launch checks](testing/deployment/LAUNCH.md),
[fixed retention rules](docs/privacy/retention.md) and [isolated recovery procedure](docs/privacy/recovery.md).
The development profile uses preview notices. Keep public access closed until the
operator has verified the production settings and approved the tested candidate.

In production, readiness is internal to the API container. In development, check `/api/v1/ready/` for database and migration readiness. Development also serves `/api/v1/schema/`, `/api/v1/swagger/` and `/api/v1/redoc/`.

```sh
# The full backend suite mounts historical and current contract fixtures.
python3 testing/backend/verify.py
# Optional focused check against the development API container.
docker compose exec api python manage.py test tea.tests.test_retirement
docker compose exec api python manage.py spectacular --validate --fail-on-warn --format openapi-json
cd frontend # Node 24
npm ci
npm run lint && npm run typecheck && npm test && npm run build
npx playwright install chromium --only-shell
BASE_URL=http://localhost:8080 npm run browser
```

From `frontend/`, run `npm run storybook` to browse the [component catalog](frontend/stories/README.md)
at [localhost:6024](http://127.0.0.1:6024). See the [design system](frontend/src/design-system/Components.md)
for composition examples and the [verification guide](frontend/verification/README.md)
for `npm run verify:design`, the 19 visual references and the separate browser journeys.

Register one callback per provider on the gateway origin. Use
`/accounts/github/login/callback/`, `/accounts/google/login/callback/` and
`/accounts/facebook/login/callback/`. Set the corresponding ID and secret before starting. Sessions from the former NextAuth service require fresh login.

For browser tests with simulated provider responses, use a separate disposable project on loopback. Never deploy this test override. From the repository root run

```sh
PORT=8321 docker compose -p teatest -f compose.yaml -f compose.test.yaml up -d --build
cd frontend
MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8321 npm run browser
```

The migration job runs `python manage.py seed_wheel` from frozen backend/tea/seed files. Repeating it preserves existing IDs and subsequent edits.

## Local recovery

Open **Settings** from the profile icon in the top-right corner. Guests can use **Open menu → Settings**. Under **Local drafts** you can review or delete work on this browser, even before saving your first tasting. The **Privacy** drawer on a saved result also includes these controls.

Members can open **Account** from the profile icon to view details, export data or request deletion. If you choose **Continue without accepting** during a required terms update, you can still edit locally. Return to **Review terms** from Account or try to save a tasting. After accepting, choose **Save tasting** or **Retry save** again to submit it. The four links at the bottom of the left menu are always available for reading.

Ordinary drafts expire on the next local recovery after 30 days without a persisted edit. Opening a draft does not renew it. Existing drafts without a timestamp receive a full window at migration. Unconfirmed saves stay locked for retry and are excluded from cleanup. Browser tools and other people using this browser profile can read local data, including notes. Sign-out normally hides account drafts. Enable **Clear my drafts on sign-out** for this account on this browser to remove eligible drafts after a successful logout. If cleanup fails, sign back in to retry manual clearing. Deleting a draft cannot be undone and leaves saved tastings intact. Clearing browser data removes them. Use HTTPS or localhost with Web Locks and available storage. If a write fails, keep the page open, free space and retry. A loaded wheel works offline. Initial loading, login and database saves need a connection. There is no background synchronization.

For the publication journey, create a superuser named `browser-admin` only in the disposable test project and supply its password to Playwright through `TEST_ADMIN_PASSWORD`. This extra journey renames and retires Lemon, restores it, and leaves the immutable test versions in that database. The test override substitutes provider responses only. Login redirects, callback state, Django sessions, owner checks and CSRF run through the gateway.

### Existing local GitHub OAuth app

If GitHub still lists `http://localhost:3000/api/auth/callback/github` for the previous NextAuth app, use `docker compose -f compose.yaml -f compose.github.yaml up -d --build` with development settings and open `http://localhost:8080`. The additional loopback listener forwards only the GitHub callback to Django. Keep port 3000 available. Use the standard Compose configuration once the provider is registered for the new URL.

## Source and redistribution

The [proprietary notice](LICENSE) permits portfolio inspection and professional
review. Public visibility and GitHub's [platform permissions](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content)
do not grant general permission to ship a copy. Contact the repository owner
for written permission before reuse outside that scope, including a free
public deployment. Do not include private data in a public request.

See the [third-party inventory](THIRD_PARTY_NOTICES.md) before distribution.
The source notice is separate from the service terms and users' rights in
their content.
