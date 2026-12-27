# Tasks

## 1. Server and API contract

- [x] 1.1 Extend the existing server adapter and accounts session allowlist. Verify subject choice, offline decisions, privacy and defaults through Django tests. Document the contract and backend agent rules.
- [x] 1.2 Update the independent schema expectation, valid and invalid examples and strict checks for both session media. Regenerate and compare the pair with npm run api:generate and npm run api:check against the updated gateway.
- [x] 1.3 Run npm run api:test and strict npm run api:verify for account session discovery with the flag off and on. Record both sets of results.

## 2. React account interface

- [x] 2.1 Derive typed keys from the generated session and expose decisions through the account provider and public hook. Test loading, guest, member, error, overlapping refreshes and invalidation without a new request.
- [x] 2.2 Update agent instructions and the feature flag guide. Verify the documented import, local test command and default behavior.

## 3. Combined checks

- [x] 3.1 Check the backend in both verification modes and run npm run verify:frontend, including existing Storybook and design checks. Verify the affected gateway journeys. Record architecture review, evidence and any gaps.
- [x] 3.2 Repeat npm run api:check, npm run api:test and strict npm run api:verify for account discovery in both modes. Validate the OpenSpec change and record final results.

## Workflow follow-up

- Sync both spec deltas, archive the approved change and verify the resulting specifications.
