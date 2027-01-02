# Proposal

## Why

[Security findings 6, 8 and 9](../../../../security_best_practices_report.md#fix-plan-and-acceptance-criteria) remain open after local deployment hardening. The translation dependency has a recorded advisory, a single request can process an entire collection or bin, and private reads lack explicit cache controls.

## What Changes

- Upgrade the locked i18next dependency to a compatible patched release and verify the existing English and Ukrainian experience.
- **BREAKING** Replace unbounded tea and trash list arrays with bounded pages. Fetch successive pages internally so the collection, Save picker and archive drawers retain their existing behavior.
- **BREAKING** Limit each purge to 100 IDs. Process larger confirmed selections in batches, preserving owner checks and reporting partial failures through the existing retry flow.
- Apply private, no-store caching to personal API responses, including errors. Preserve session and public share protections and static asset caching.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `application-platform` defines private response caching and the common list contract.
- `tea-collection` preserves access to all active and archived teas across pages.
- `tasting-history` bounds trash reads and confirmed deletion.

## Impact

Deploy the API and first-party client together. Document the wire changes for any other clients. Localization behavior stays under the [existing compatibility requirements](../../../specs/frontend-compatibility/spec.md). No new controls, copy, schema migration or staging work is planned.

**Parallel implementation.** No hard prerequisite is known. This change owns the frontend dependency files, private list consumers, Django tea and trash APIs, cache policy and corresponding tests. The dependency upgrade can proceed independently. Agree on the page and purge contract before integrating clients. [Deployment hardening](../2027-01-01-harden-production-deployment/tasks.md) retains ownership of ingress, production settings and staging tasks 5.3 and 5.4. Serialize edits to shared settings, the security report and the application-platform spec when syncing changes. The wheel segment change has no shared API work.
