# Feature flags

Tea Taster works without a LaunchDarkly key or a local data file.
Flags managed by OpenFeature default to off. The
`tea_taster_probe` flag exercises the session and hook without changing the UI.

## Sign-in providers

Sign-in uses three release flags. The operator reviews these with the OAuth
credentials and callback routes. GitHub and Google use the release decision.
Facebook in production also requires an affirmative server-side
[LaunchDarkly decision](https://app.launchdarkly.com/projects/default/flags/auth_facebook/targeting?env=production&selected-env=production).
The app evaluates the flag for the shared guest context, so one setting
governs sign-in and reauthentication. A missing decision defaults to off.
The dashboard switch requires a release that already permits Facebook.

| Session key | Local environment switch | Local default | First production release |
| --- | --- | --- | --- |
| `auth_github` | `TEA_AUTH_GITHUB` | On | On |
| `auth_google` | `TEA_AUTH_GOOGLE` | On | Off |
| `auth_facebook` | `TEA_AUTH_FACEBOOK` | On | Off |

Use `0` or `1` in the local environment. For example, set
`TEA_AUTH_GOOGLE=0` and `TEA_AUTH_FACEBOOK=0`. Recreate the API and restart
the gateway to exercise the
first production combination. Restore `1` for full local integration tests.
To test the managed Facebook gate, set `TEA_AUTH_FACEBOOK_LAUNCHDARKLY=1`
in the development API and configure the local flag file or the Test SDK key.
The isolated gateway suite checks Facebook with both managed decisions and
verifies that enabling the dashboard flag alone cannot bypass the release gate.

The production profile is `PRODUCTION_AUTH_FLAGS` in
[flag_keys.py](../backend/config/flag_keys.py). Django exports the effective
booleans and offers forms for enabled providers only. The chooser and tasting
Details show only available actions, in their current order. An older response
can omit all three booleans. In that case the browser uses the offered forms.
Missing forms cannot start a login. A disabled provider cannot supply a
registration or verification proof. Keep the separate privacy contact available.

To enable Facebook later, verify the live deletion instructions and complete
Meta verification. For Google, complete the brand review. For each provider,
verify domain ownership, branding, public notices,
permissions and the registered callback. Review updated notices in all three
languages. Change the production flag in a reviewed release. Add its ID and
secret references to the protected API inputs and matching Compose mounts.
Regenerate the release package and verify its digest. Verify both flag states
and sign-in with a Facebook user outside the app roles on the new private
candidate before rolling out. Do not copy any secret into Git.
[Production checks](../testing/deployment/LAUNCH.md#provider-evidence) apply to
every change, including rollback.

## Tasting wheel picker

The server evaluates `tasting_styles` for the Wheel action in editable live
tastings. Keep it on locally and off in production. In [LaunchDarkly](https://app.launchdarkly.com/projects/default/flags/tasting_styles/targeting?env=test&selected-env=test)
use the desired environment and keep the off variation set to false. Check
the active environment from the repository root with the following command.

```sh
docker compose exec api python manage.py check_feature_flag tasting_styles
```

Off, missing or unavailable decisions hide the picker. The draft keeps its
selected version and all three views. Refocus the tab to refresh the session.

With the flag on, the gallery fetches current choices on open. In
**Profile → Administration**, each named wheel has its own visibility and
order. Hiding a name removes its live offer and locked sample. Other names
using the same design and collection stay available.
[Premium wheels](https://app.launchdarkly.com/projects/default/flags/premium_wheels/targeting?env=test&selected-env=test)
uses the separate `premium_wheels` boolean. Enable it in Test and keep Production
off. With both flags on, accounts with the `premium_styles` grant can apply
enabled visuals while tasting. Saved editions stay unchanged. Missing or false
premium decisions and ungranted accounts keep the sample viewer. Only an active staff superuser can manage these
choices. The administrator's free default applies with either flag setting.

Private reviews always use their saved edition, including a previously
available premium drawing. Public links keep the shared tree with the
original public rendering and disclose no access or artwork metadata.
Neither review offers the picker. The administrator's free default
determines the initial wheel independently of the flag.

## Connect a LaunchDarkly environment

1. Choose **Developer** on the [LaunchDarkly plans page](https://launchdarkly.com/pricing/).
   Use one project for Tea Taster. Use **Test** for development and **Production**
   for releases. Each [environment](https://launchdarkly.com/docs/home/account/environment)
   has independent targeting and credentials. You can reserve the third slot for staging.
2. In **Flags**, create a boolean flag with the exact key `tea_taster_probe`.
   Set the off variation to `false`. In **Test**, serve `true` by default,
   enable targeting and save. Leave **Production** off.
3. In **Settings → SDK keys**, copy the **server-side SDK key** for **Test**.
   See the [Python setup guide](https://launchdarkly.com/docs/home/onboarding/python).
   Store it only in the ignored root `.env` for local development. Use the
   environment's SDK key, never a personal access token or client-side ID.
   Leave `FEATURE_FLAGS_FILE` blank because a local file takes precedence.
4. Recreate the local API and restart the gateway after changing settings.
   Run the diagnostic command. It should print `enabled`. Switch the flag off
   in **Test** and repeat just the last command. Expect `disabled`.

```dotenv
LAUNCHDARKLY_SDK_KEY=<Test server-side SDK key>
FEATURE_FLAGS_FILE=
```

```sh
docker compose up -d --build --wait api
docker compose restart gateway
docker compose exec api python manage.py check_feature_flag tea_taster_probe
```

The command initializes a separate client for up to five seconds. It exits
with an error for an unknown key, wrong type or unavailable configuration.
Use `--subject-id sample-2` to test a synthetic user. The running API receives
rule updates in the background. The first request can return false during
startup. Refocus or reload the tab to refresh its session. Inspect
`GET /api/v2/session/` for `feature_flags.tea_taster_probe` in JSON or
`data.feature_flags.tea_taster_probe` in the negotiated representation.

For [production Compose](../deployment/README.md#configure-a-private-candidate),
use the optional API-only file `LAUNCHDARKLY_SDK_KEY`. For the managed
[Lightsail profile](../deployment/DELIVERY.md), the controller maps this
optional API credential to `TEA_INPUT_LAUNCHDARKLY_SDK_KEY` in the serving
container only. Leave it absent until secret handling is verified. Remove
the credential and redeploy to disable the provider. Each connected Django
worker counts toward LaunchDarkly service connections. The Developer plan
currently includes five averaged over a month. Check the linked plan before
scaling workers, replicas or environments.

## Run locally without an account

For a private set of decisions, copy the [fixture](../backend/tea/tests/flags.json)
to `backend/config/flags.local.json` and edit the booleans. Development Compose
mounts this directory. Git and Docker builds ignore the local file. Keep SDK
keys out of the JSON. To switch between LaunchDarkly and the file, use these
lines in the ignored root `.env` alongside the development key.

```dotenv
USE_LOCAL_FLAGS=
FEATURE_FLAGS_FILE=${USE_LOCAL_FLAGS:+config/flags.local.json}
```

Leave `USE_LOCAL_FLAGS` empty to use LaunchDarkly. Set it to `1` for local
rules. Recreate the API and restart the gateway after changing settings.

From the repository root, try both values with a running development API.

```sh
docker compose exec api python manage.py check_feature_flag tea_taster_probe --datafile tea/tests/flags.json
docker compose exec api python manage.py check_feature_flag disabled_probe --datafile tea/tests/flags.json
```

To use the shared fixture directly, set `DEBUG=1` and replace the file
setting with `FEATURE_FLAGS_FILE=tea/tests/flags.json`. This enables both
published flags without a network connection. Restart the API after editing
the file. Clear the SDK key and file settings and recreate the API to turn
all flags off. Production ignores the development file setting.

## Add a key once

1. Define a lowercase snake_case key in [flag_keys.py](../backend/config/flag_keys.py).
   Keep server-only constants outside `BROWSER_FLAGS`. Add a constant to that
   tuple only after reviewing whether its name and value may be public.
2. Create the same boolean key in the dashboard. Update local fixtures, session
   examples, independent gateway expectations and the relevant specifications.
3. From `frontend/`, run `npm run api:generate` and `npm run api:check` against
   the updated development gateway. The serializer and evaluator share the
   allowlist. Generation derives [FEATURE_FLAGS](../frontend/src/shared/constants/featureFlags.ts)
   from the session schema. Commit the constants, types and validators together.
4. Preserve existing behavior when the flag is off. Cover both states and the
   applicable design system and Storybook examples for visible changes.

```python
from config.feature_flags import is_enabled
from config.flag_keys import TEA_TASTER_PROBE

enabled = is_enabled(TEA_TASTER_PROBE, subject_id=str(identity.pk))
```

```tsx
import { FEATURE_FLAGS, useFeatureFlag } from '@/features/account';

function usePreviewEnabled() {
  return useFeatureFlag(FEATURE_FLAGS.TEA_TASTER_PROBE);
}
```

Pages and the shell use the [hook](../frontend/src/features/account/hooks/useFeatureFlag.ts)
under `SessionProvider`. Pass a boolean prop to other features. The hook reads
the accepted session without additional requests or storage. It returns false
before discovery, on failure or invalidation, and when older servers omit a
decision. Public result pages stay independent of sessions.

## Provider and privacy

The [Django service](../backend/config/feature_flags.py) uses OpenFeature.
The [provider factory](../backend/config/flag_provider.py) isolates the
[LaunchDarkly provider](https://github.com/launchdarkly/openfeature-python-server).
A replacement must handle startup, shutdown, error reporting and offline
fixtures and preserve the application keys, session and hook.

Each worker starts one client on demand. Decisions use local rules and the
existing identity UUID or one common `guest` subject. Missing or invalid
decisions return false. A disconnected worker can use the last valid rules.
Analytics events and diagnostics are disabled. Keep rules, credentials and
subject selection on the server. Always enforce access, consent and
entitlements independently.

## Verification

Run the [backend checks](../testing/backend/README.md) and the following
commands from `frontend/` for both session representations and flag states.
The gateway checks use isolated stacks without personal credentials.

```sh
npm run api:test
npm run api:verify
TEA_TEST_FLAGS=on npm run api:verify
npx vitest run src/features/account/hooks/useFeatureFlag.test.tsx --environment jsdom
```
