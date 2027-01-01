# Tasks

## 1. Shared account interfaces and design system

Start here. Accounts owns the backend operation table and the frontend account service types. The design system owns shared control behavior.

- [x] 1.1 Review the [operation table](design.md#browser-contract-and-sequencing) against the pinned allauth browser operations, session discovery, account controls and gateway paths. Record the request and response variants, action relations and CSRF, caching and throttling behavior with a fixture for each client outcome.
- [x] 1.2 Reopen the approved story and check the [reference captures](design.md#design-reference-and-responsive-composition). Confirm the existing paper dialog, forms, spread, alerts and links cover the chosen design. If needed, add shared control or state behavior before composing pages and verify it in typed design-system stories.

## 2. Password authentication and mail

After 1.1, Accounts owns password URLs, the allauth adapter and settings. The gateway owner serializes shared server config edits. Frontend composition can use the agreed fixtures after 1.2.

- [x] 2.1 Add email-only signup and sign-in using the installed Django and allauth stack, verified address uniqueness and the existing identity hook. Test normalized and concurrent duplicate signup, incorrect credentials, login before verification, stable UUIDs and social isolation.
- [x] 2.2 Wire confirmation and reset link inspection and submission on the canonical origin. Test side-effect-free reads, another browser, email/password policy, invalid and used keys, expired links, generic reset acknowledgement and prior password session invalidation.
- [x] 2.3 Wire server-offered actions and mail readiness. Apply existing gateway request classes, explicit anonymous CSRF protection, private caching policy and redaction. Verify both availability states, unavailable mail handling, retries, no-provider availability, throttle and lack of secret data in logs using disposable mail and gateway tests.
- [x] 2.4 Document local console mail, an isolated verification-off smoke option, production SMTP and sender settings and how to disable mail-dependent entry. Test the normal local flow without remote SMTP and verify production rejects a configuration that would allow unverified signup.

## 3. First registration and account data

After password sign-in in group 2, the terms and data packages can work independently. Serialize changes to shared account proof and generated contracts through the Accounts integrator.

- [x] 3.1 Connect the first verified password sign-in to the existing registration view and versioned receipt service. Test denial before acceptance, cancel, document change, retry, receipt persistence and safe return without saving a draft.
- [x] 3.2 Extend Account details, export and deletion with the password method and purpose-bound recent proof. Reuse existing controls, export and erasure. Test incorrect passwords, account and session mismatch, expired or reused proof, password reset invalidation, explicit deletion and staff protection.

## 4. Account pages and permanent Storybook coverage

After 1.1 and 1.2, work within frontend Account and its stories against typed fixtures. Connect live responses after groups 2 and 3. Shell owns only the chooser mount integration.

- [x] 4.1 Add the email sign-in link below available provider icons and connect the dedicated sign-in and signup pages using the shared paper layout. Test keyboard order and focus return, no-provider access, safe navigation, repeated submit, and validation, pending and error states.
- [x] 4.2 Compose confirmation, expired-link, reset and first-registration pages. Reuse the sign-in form for password proof initiated by Account. Check localized labels, password visibility, expired-link recovery, separate sign-in after verification or reset, and return to Account after proof.
- [x] 4.3 Add permanent typed examples under the Account pages and extend the existing guest sign-in story with the real provider-and-email layout. Inspect desktop and phone with English and Ukrainian fixtures, plus Czech and a compact phone. Compare the chosen layout and interactions to the approved revision. Cover offline or mail-unavailable, error, success and pending states.

## 5. Contracts and integration evidence

After groups 2 through 4 expose and consume the agreed operations, the integrator owns the generated pair, contract cases and combined verification.

- [x] 5.1 From `frontend/`, run `npm run api:generate` and `npm run api:check` against the updated development gateway. Review and commit the paired schema and validators. After regeneration, run `npm run api:test` and strict `npm run api:verify` for the password actions and guest, member, staff, social and password session discovery.
- [x] 5.2 Verify terms and Account data independently through the actual endpoints with `npm run api:test` and strict `npm run api:verify` after regeneration. Record first acceptance, stale terms, account details, reauthentication, export and deletion responses, both applicable media and failure cases.
- [x] 5.3 Run `python3 testing/backend/verify.py`, `npm run verify:design`, `npm run verify:frontend` and relevant gateway journeys. Include full signup, verification on another browser, sign-in, terms, draft return, reset, logout, export and deletion, plus existing social and staff paths. Record the story, supported visual baseline, browser and backend results.
- [x] 5.4 Before completion, repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` on the integrated development gateway. Record evidence by operation and variant. Record frontend ownership, the four quality decisions, TypeScript review, backend design findings and any gaps.
- [x] 5.5 After production-component parity and permanent Storybook coverage are verified, check references and local edits, remove only the four exclusive prototype files from their source checkout and verify the resulting catalog still opens the permanent stories. Record the replacement story IDs and cleanup result.

## Workflow follow-up

- With production account access and sending authorization, bind the chosen SMTP service and verified application sender. Confirm delivery and the exact canonical sign-up and reset links on the closed production candidate before enabling the public mail-dependent actions. Give redacted evidence to release readiness.
