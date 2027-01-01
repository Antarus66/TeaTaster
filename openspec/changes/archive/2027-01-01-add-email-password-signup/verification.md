# Email and password implementation evidence

## Ownership and design review

Accounts owns authentication outcomes, session discovery, account pages and the proof flow. Django 5.2.20 and django-allauth 65.23.2 own password validation, address and reset tokens, and session authentication. The API wraps the pinned browser operations under the existing v2 boundary. Frontend input and response types trace to the operation schema, with explicit promise results and a discriminated screen state.

| Decision | Implementation |
| --- | --- |
| Readability | Named routes and screen states keep credential entry, link inspection and completed screens visible at their call sites. |
| Predictability | Inspections use GET. Explicit writes use CSRF. The client cancels stale flows and allows one pending submit. Verification and reset return to separate sign-in. |
| Cohesion | The account service owns password requests. The production view owns input focus and shared paper composition. Terms and account data reuse their existing acceptance, proof and erasure services. |
| Coupling | The account views depend on published session controls and the generated API. Routes compose the feature through its public export. The adapter limits the allauth browser surface. |

The password subfeature uses the Accounts session method and purpose-bound proof interface. Terms reads the existing receipt and login method. Signup retries a competing creation after transaction rollback. Verification uses allauth's address constraint and rejects a conflicting confirmation. Staff uses the separate staff admission and Django admin flow. Request and mail keys stay in purpose-specific input or fragment handling. The active compatibility projection adds only the six named routes, eight operations, password response schemas and the reviewed account and session discovery variants.

## Contract cases

The [independent fixtures](../../../../frontend/verification/api/password/cases.mjs) name each published success and problem. The [live flow](../../../../frontend/verification/api/live/password/flow.mjs) collects independent validator evidence against a disposable Django gateway. Both JSON and negotiated JSON successes reach the same operation. Problems use `application/problem+json`.

| Operation | Live outcomes covered |
| --- | --- |
| Signup and sign-in | Generic check-email, duplicate acknowledgement, verified sign-in, mail availability, invalid fields, CSRF, conflict, inactive routes and throttling. |
| Inspect and submit verification | Valid link and confirmation in separate browsers, disallowed media, used link, CSRF and incompatible session state. The Django suite also checks expiration and absence of an implicit session. |
| Request and complete reset | Generic acknowledgement, valid and used keys, expired reset, throttled requests, password replacement, and an earlier session losing access. |
| Password proof | Correct password, invalid settings and credentials, anonymous rejection, rate limit, export and separately confirmed erasure. |
| Session, terms and account | Guest email offers, first-review session, denied private access before acceptance, recorded terms, verified account method and purpose-specific controls. Existing social, staff, terms and export cases use the same gateway. |

The full fixture suite validates 218 response examples, including 214 JSON validator executions, and 22 strict transport cases. The integrated gateway checks passed with flags enabled and disabled. The flag-on run recorded 602 observations. The flag-off run recorded 530. Both checked 210 retired-route denials.

The isolated Django regression suite covers two simultaneous case-variant signup submissions, a single verified address, email-only discovery without social providers, same-browser and separate-browser confirmation, expired links, unavailable SMTP, staff separation and local verification-off behavior.

The backend compatibility run passed 488 Django tests, 117 harness cases, the protected 181 historical HTTP requests and the reviewed active contract with 35 operations. The isolated production configuration test rejected the local verification bypass. The populated upgrade and read-only rollback rehearsal passed with the reviewed headless app registration. Historical records, sessions and links matched the protected reference.

The development gateway browser journey confirmed signup, blocked sign-in before verification, confirmed the address in a second browser context, and accepted terms after cancelling and trying again. A one-pick guest draft stayed in its original slot during the review. After acceptance the same draft returned on the allowed tasting page with zero save requests. The journey also exercised incorrect password proof, JSON export, reset, logout, a fresh password sign-in and explicit permanent deletion.

## Storybook review

The permanent entries are under **Pages → Account → Email and password**. The production view is exercised in 19 typed states. **Pages → Account → Password Member** shows the localized account method and verification actions. The existing Live Tasting guest sign-in stories cover the modified chooser and retain dismissal and focus return. The existing Account Registration stories cover first agreement and stale, unavailable and pending states.

Reviewed the approved [reference captures](design.md#design-reference-and-responsive-composition) side by side with the permanent story renders for the English desktop chooser and sign-in, Ukrainian phone signup and English phone check-email. The integrated browser uses the full application header and backdrop. The standalone stories render the shared page content. Verification uses a disposable Django console-mail link. Czech was checked at 320 pixels. The focused run found no axe violations or horizontal overflow in the 19 password states. The offline catalog passed all 24 account and guest sign-in cases selected for review. Both gateway journey shards passed all 180 browser tests, followed by 15 flag-on checks and all four provider configurations.

The full design suite passed before and after prototype retirement on macOS arm64 with Node 24.17 and the locked Chromium. Each run passed 827 unit tests, 919 catalog checks and 19 visual boards. The 19 Linux x64 boards also matched their reviewed references. `npm run verify:frontend` passed. Its build and continuity check cover all four account routes and all 20 new story IDs.

After the approved directory fingerprint matched, retired `EmailForm.tsx`, `EmailPasswordPrototype.stories.tsx`, `copy.ts` and `preview.module.css` from the source checkout recorded in the design. Its refreshed Storybook index excludes the prototype. The permanent index retains `pages-account-email-and-password--chooser`, `pages-account-email-and-password--sign-in`, `pages-account-email-and-password--sign-up`, `pages-account-email-and-password--ukrainian-phone`, `pages-account-email-and-password--check-email` and the remaining account states.

The release verification and transition inventory include the eight password operations, each backed by its own strict live response. The deployment suite passed 352 tests. The transition and recovery checks passed seven tests.

A production operator must bind an authorized SMTP sender and test delivery through a closed candidate before public enablement. Development verification runs on console mail.
