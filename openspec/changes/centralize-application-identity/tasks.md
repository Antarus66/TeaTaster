# Tasks

## 1. Define the public profile

Start independently under `frontend/src/shared/constants/`. Reserve the two brand consumers before changes to legal links.

- [ ] 1.1 Inventory literal display names and metadata. Categorize each hit as public text, historic content, attribution or stable technical key. Check both header implementations.
- [ ] 1.2 Define the typed public profile, operator fields and separate copyright identity. Test missing values, invalid origins, development defaults and a second display name.
- [ ] 1.3 Validate the build allowlist. Check the generated output against sentinel secrets and verify public production placeholders fail preflight.

## 2. Connect existing surfaces

After group 1 edit only brand references in Header, PublicReview, current metadata and corresponding fixtures.

- [ ] 2.1 Replace literals with the shared profile without changing structure. Verify the existing history and public review stories show the same default rendering.
- [ ] 2.2 Expose typed document substitutions. Test that a rename affects new output and leaves a previous snapshot byte-identical.
- [ ] 2.3 Run same-origin rename tests for draft keys, routes and identity. Confirm technical identifiers and private configuration remain unchanged.

## 3. Integration

After group 2 release the brand imports to publish-legal-information.

- [ ] 3.1 Run `npm run verify:frontend` and affected guest, history and public review journeys. Record both profile cases, owner boundaries, four quality decisions, TypeScript review and verification gaps.
