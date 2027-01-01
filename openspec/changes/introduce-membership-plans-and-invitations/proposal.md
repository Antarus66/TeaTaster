# Proposal

## Why

The account stores premium access as one boolean. Administrators need configurable plans, dated or lifetime gifts, reviewable grants and invitations that recipients can attach to an account.

## What Changes

- Add three initial database plans with stable keys `free`, `lover` and `master`. Names remain editable. Treat the two paid-tier names as initial labels.
- Assign supported boolean benefits to plans through migrations and a searchable administration matrix. Start with the implemented `premium_wheels` benefit only.
- Add dated and lifetime grants, an administrative history table, revocation and replacement. Resolve current access from active grants.
- Add invitations with a branded email, explicit account confirmation and registration or existing-account sign-in. Start gift duration on acceptance.
- Add the selected B membership card to the existing Profile surface. Show the plan, benefits, expiration or lifetime, and the fallback after expiration.
- Build a reusable compact Table in the design system before the administration views. Use 8px vertical and 16px horizontal cell padding through semantic tokens.
- Convert existing premium booleans to lifetime Lover grants. Keep the public `premium_styles` boolean as a derived compatibility decision.
- Keep billing, prices, purchases, quotas, generic rule engines and new external services outside this change.

## Capabilities

### New Capabilities

- `memberships`: Configurable plans, effective access, gifts, invitations, administration and private membership presentation.

### Modified Capabilities

- `api-resources`: Derive current session premium access from membership and add private current membership data.
- `atomic-components`: Add a shared compact accessible data table for matrices and record lists.
- `transactional-email`: Deliver branded membership invitations through the existing mail adapter.
- `account-data`: Include owner membership records in export and erase membership and invitation associations safely.

## Impact

Memberships owns `backend/tea/features/memberships/` inside the existing `tea` application. Accounts remains responsible for authentication, verified inbox evidence and account erasure. Tastings consumes the membership benefit decision. Coordinate model discovery, migrations, route registration and the existing `tasting_styles` command.

Frontend membership data and administration belong to `frontend/src/features/memberships/`. Shell owns placement in Profile and Administration. The design system owns Table and its stories. Reuse Button, Checkbox, Input, Select, Panel, Heading, Text and Landscape. Use the existing theme, tokens and transport.

Affected API operations include both representations of GET `/api/v2/session/`, private membership and administration resources, invitation inspection and acceptance, and the owner export. Regenerate types and validators from the development API. Require `api:check`, `api:test` and strict `api:verify` for every changed operation and media variant during Apply and final verification.

**Selected design.** Profile story `pages-prototypes-membership--b`, revision 1, retains the prominent membership card and tea terraces. Its email preview is approved. Administration story `pages-prototypes-membership-administration--review`, revision 3, uses the feature-by-plan checkbox matrix and grants table with compact padding. The user selected B, retained the invitation, requested tables and reduced padding, then approved Propose. See design.md and visuals/ for durable evidence. Rejected A and C are excluded.

**Parallel implementation.** No active change is a known local implementation prerequisite. `complete-production-authentication` overlaps account sessions and callbacks. `harden-production-deployment` overlaps staff admission. `deploy-lightsail-neon`, `bind-private-deployment-services` and `prepare-first-production-release` own live mail and release configuration. Serialize shared account and deployment edits with those owners. This proposal changes no live provider settings. The coordinator owns shared migrations, generated API files, account adapters, canonical artifacts and integration. Domain, shared Table and email-template work can proceed independently against the design contracts. Dependent screens wait for shared components and API contracts. Keep any proposal PR open through Apply, verification and archive.
