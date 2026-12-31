## Why

Release currently requires the owner to copy a revision and a candidate fingerprint between two GitHub Actions runs. One manual dispatch should authorize preparation and publication of the current protected main revision, with publication conditional on every existing production check.

## What Changes

- Make `Deploy production` default to a single release of the main commit selected by GitHub at dispatch.
- Prepare the exact CI build privately, wait for independent evidence, and pass the verified candidate to admission inside the same run.
- Keep existing identity checks, operator recovery, manual admission and rollback available for their respective purposes.
- Reject reruns, missing proof, superseded or mismatched candidates and untrusted runs.

## Capabilities

- `one-click-production-release`: Conditional end-to-end publishing from a fresh owner dispatch on protected main.

## Impact

GitHub Actions, the protected deployment controllers and relay, and the production operator runbook. No application UI, API or data contract changes.
