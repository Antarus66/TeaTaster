# Email and password accounts

## Why

Guests currently need a supported social account to sign in and save tastings. Email and password give guests another way to create and recover a Tea Taster account.

## What Changes

- Add “Sign in with email” below the currently available social icons in the guest sign-in dialog. It opens a dedicated email sign-in page with links to create an account and reset a password. Keep the existing provider order and direct tasting Details actions.
- Use email as the login identifier. Verify the address before the first password sign-in in production, then show the existing terms review before enabling member access. Preserve guest work and return to the current tasting under the existing return rules.
- Add confirmation, expired-link and password recovery screens. Reuse Django sessions, password validators and the installed django-allauth package. Give password members the existing account data controls with equivalent recent password proof.
- Use Django's console mail backend for local testing. Enable production signup and mail-based recovery after an authorized delivery test with a transactional SMTP service. Keep the application sender separate from the human support and privacy mailboxes.

The approved Storybook option is **Email sign-in below social sign-in**, story `pages-prototypes-email-and-password--a`, revision 1. Its paper chooser links to separate paper account pages. The [design](design.md) records the source fingerprint and phone and desktop references.

## Capabilities

### New Capabilities

Email and password belong under the existing account capabilities.

### Modified Capabilities

- `account-access` adds email sign-in, signup, email confirmation, recovery and release behavior.
- `terms-acceptance` extends first registration to a verified password account.
- `account-data` extends recent identity proof to password accounts for export and erasure.

## Impact

Django Accounts owns the password flow, account discovery, identity provisioning and proof. Its Terms and Account Data packages own auditable acceptance and export and erasure. Frontend Account owns route views and service contracts. Shell mounts the existing chooser. Use the existing design system and add permanent Storybook coverage for visible states.

Add versioned password actions for signup, sign-in, verification, reset request, reset completion and password reauthentication. Update guest discovery in `v2_session` and password method and proof controls in `v2_account`. Exercise `v2_accept_terms`, `v2_export_account` and `v2_delete_account` with the new account type. Generate client contracts from the development gateway and verify actual variants through strict `npm run api:verify`.

**Parallel implementation.** Local implementation has no hard prerequisite change. Account views and permanent stories can advance against agreed fixtures once the shared components and operation shapes are settled. The account integrator owns the contract and generated pair. Coordinate provider settings and callback behavior with [production authentication](../../complete-production-authentication/proposal.md), gateway and settings with [deployment hardening](../2027-01-01-harden-production-deployment/proposal.md), and release evidence with [first production release](../../prepare-first-production-release/proposal.md). Serialize edits to overlapping settings, gateway routes and API artifacts. Live delivery requires a verified sender and authorized SMTP configuration for the existing production environment.
