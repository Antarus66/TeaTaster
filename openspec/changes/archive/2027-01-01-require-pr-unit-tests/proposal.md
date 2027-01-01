## Why

Unit test failures can reach main when the pull request runs only the smoke test.

## What Changes

- Run the frontend unit suite and backend harness unit suite in parallel with the smoke test.
- Require all three results before merge.
- Keep full Django verification and the other detailed checks in the local procedure and on main.

## Capabilities

### Modified Capabilities

- `pull-request-verification`: Require fast unit suites before merge.

## Impact

This work updates the pull request workflow, its policy tests, and the verification guides.
