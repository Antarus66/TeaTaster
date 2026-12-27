# Tasks

## 1. Server and contracts

- [x] 1.1 Replace the provider, pin dependencies, align the optional development and production credentials and convert the command and offline fixture. Verify both decisions, deployment isolation, error behavior, caching and lifecycle.
- [x] 1.2 Publish the allowlisted server constants through the existing account serializer. Generate and check the frontend constants, schema and validators together with npm run api:generate and npm run api:check.
- [x] 1.3 Run npm run api:test and strict npm run api:verify for account session discovery in both modes. Keep both JSON and negotiated responses under test.

## 2. Client and verification

- [x] 2.1 Export the generated constants with the React hook, use them in the provider lifecycle tests, and update agent and operator documentation.
- [x] 2.2 Verify the backend in both modes, run npm run verify:frontend including existing Storybook and design checks, and exercise the affected gateway journeys. Record the review and gaps.
- [x] 2.3 Repeat npm run api:check, npm run api:test and strict npm run api:verify in both states for account sessions. Record evidence and validate the specification.
