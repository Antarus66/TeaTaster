# Tasks

## 1. Provider contract

Start independently in backend/config/social.py, provider preflight and adapter tests. Reserve settings and deployment validation with the hosting owner.

- [x] 1.1 Inventory Google, Facebook and GitHub callback addresses, issued fields, scopes and retained tokens. Compare each entry to a verified application need.
- [x] 1.2 Restrict production setup to the trusted HTTPS origin. Verify requests, exchanges and redirects match for each provider. Verify exact /account return for renewed proof. Reject development overrides, unsafe destinations and missing secrets.
- [x] 1.3 Limit requested fields and stored attributes. Verify existing user recognition, absent email, no implicit email linking, obsolete token removal and private failure diagnostics.

## 2. Reauthentication and provider removal

After group 1 own the provider adapter boundary. Supply verified contracts to the acceptance and account workers before live wiring.

- [x] 2.1 Implement same-principal, action-bound verification with freshness and replay controls. Test canceled, expired, different-user and successful returns.
- [x] 2.2 Verify production privacy, terms and deletion URLs against the public routes. Check each provider’s current requirements and record its selected deletion mechanism.
- [x] 2.3 If required, implement a verified provider callback. Test forged requests, duplicate delivery, application mismatch and a valid scoped removal. Otherwise verify the instructions-only path.
- [x] 2.4 Use the integrated account erasure service for authorized full deletion. Test that unlinking an identity never erases another owner or unrelated account data.

## 2a. Independent provider flags

- [x] 2a.1 Pin three production flags. Keep GitHub on and Facebook and Google off. Check local overrides, credentials, direct sign-in and callback denial, registration and reauthentication after disabling a provider.
- [x] 2a.2 Filter both entry points through the shared provider actions and session flags. Check all, two, one and no providers in typed Storybook examples and gateway journeys. Verify phone and desktop, keyboard access, translations and accessibility.
- [x] 2a.3 Regenerate session types, validators and flag constants. Run the combined checks in 3.1–3.3 again for this revision, including strict gateway verification in both flag states. Verify the release checker rejects missing or mismatched evidence for each provider.
- [x] 2a.4 Link to the public deletion instructions from the registration tool. Verify the shared template in Pages/Notices and a signed-out gateway in three languages. Preserve all earlier documents. Record the separate Meta approval needed before Facebook activation.

## 3. Combined verification

After group 2 integrate terms and account management. Keep live provider proof separate from local evidence.

- [x] 3.1 Exercise each provider with new and returning members, both entry points, cancellation, draft handoff, logout and account deletion. Verify provider order and safe return.
- [x] 3.2 For account authentication, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for guest, member and staff discovery in both media, side-effect-free HEAD, missing identity 503, CSRF denial, bodyless DELETE 204 and retired logout 404, reauthentication and any new provider response contracts. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.
- [x] 3.3 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [ ] 3.4 Verify live GitHub sign-in, logout, callback and deletion paths on the authorized www candidate. Check the exact [registration URLs](../../../deployment/DOMAIN.md#website-and-sign-in) and reject the previous bare origin. Prove disabled providers have no controls, credentials or token exchange. Verify login POST and callback GET denial. Leave unverified cases pending and supply redacted proof to readiness.
