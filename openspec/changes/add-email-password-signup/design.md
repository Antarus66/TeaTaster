# Email and password account design

## Context

Django 5.2 and django-allauth 65.23.2 provide the current social sign-in stack. The deployment config currently disables account email verification and has no transactional mail sender. Accounts provisions the application UUID on Django's `user_logged_in` signal. The v2 session read reports that identity and offers server actions. Terms can already require and record affirmative acceptance for an authenticated account. Account data currently derives recent proof from the active social provider.

## Goals / Non-Goals

**Goals**

- Use Django's existing user, session and password mechanisms. Delegate email confirmation and password recovery to allauth.
- Reproduce the approved account screens with Tea Taster's design system. Preserve existing account ownership, terms and data rights.
- Verify the full flow locally before binding production SMTP.

**Non-Goals**

- Provider linking, local credentials for existing social accounts, changes to staff login or a change of mail host for human correspondence.
- A separate user model, a second session system or a production rollout with unverified email addresses.

## Decisions

### Design reference and responsive composition

The approved story `pages-prototypes-email-and-password--a`, revision 1, opens a dedicated sign-in page from the link below the social buttons. The chooser keeps its notices, icon order, plum illustration and dismissal behavior. Use `Spread`, `FormField`, `Input`, `Button`, `Link`, `Alert` and the existing legal footer. Keep the introductory title beside the form panel at desktop widths. The panel stacks below the title on a phone. Match the shared form and target sizes. Use the existing first-registration component after the first verified sign-in.

The approved source is `frontend/stories/EmailPasswordPrototype/` in `/Users/Andrii/Code/Pet/tea-taster-email-signup` on `explore/email-password-signup`, based on `008d8cb20a5597470da0a07064f4d7a122764935`. The four local files are `EmailPasswordPrototype.stories.tsx`, `EmailForm.tsx`, `copy.ts` and `preview.module.css`. The revision fingerprint is `2a277c48add29537734d0d14fa0fc078954da71cee72bb73ed72defce532e675`, the SHA-256 of sorted lines containing each file's SHA-256, two spaces and its basename, with a final newline.

| Screen | Reference |
| --- | --- |
| Guest chooser, English desktop | [1440 × 900](references/email-sign-in-chooser.png) |
| Sign-in, English desktop | [1440 × 900](references/email-sign-in-page.png) |
| Sign-up, Ukrainian phone | [390 × 844](references/email-sign-up-ukrainian-phone.png) |
| Check your email, English phone | [390 × 844](references/email-verification-phone.png) |

The prototype simulates inbox links. The live pages use links delivered by mail. Preserve initial focus, visible focus, field errors, password visibility, pending submit, invalid credentials, success, expired links, unavailable email delivery and the return to sign-in. Keep the temporary story and its fixtures until permanent stories and live layouts pass comparison. Reopen the original story and check parity before removing only the four exclusive prototype files from their source checkout.

### Django and allauth boundary

Use the installed allauth version's documented [browser flow](https://docs.allauth.org/en/latest/headless/installation.html) for email account signup, password login, verification by link, password reset and password reauthentication. Keep allauth behind the Accounts adapter and expose the allowed operations through same-origin Tea Taster routes. Use Django's existing validators and login hook, allauth's address and account checks, and Django's existing cookies. Limit the adapter to the browser operations in the table below. Preserve explicit existing social URLs, provider controls and callback handlers. Test configuration against the pinned allauth version.

Enable email as the login identifier for this flow and require unique verified addresses. Inspect existing email data and the allauth uniqueness constraint before deployment. An address match never links to a social identity, changes a password on an unrelated user, or changes the owner UUID. Generate any internal username through allauth and use a neutral display label for a password member without a profile name. The session read remains side-effect-free with respect to account and identity records.

Use allauth's production mandatory verification and enumeration prevention. Keep automatic login on verification and reset off. Use allauth's link construction and point links to the canonical frontend origin with the key in the URL fragment. Extract and clear it before page instrumentation or navigation. Keep the value in memory and send it in the request body or a dedicated validation header, with no-store and no-referrer across key pages. Confirm and reset only on an explicit protected write. A valid link works from another browser, with a normal sign-in afterwards. Map missing, expired and rejected keys to the same recovery screen. Respect allauth and gateway throttles and redact credentials, raw links and keys from application and gateway telemetry.

### Terms, drafts and account data

Bind return destinations to the existing local allowlist at the server edge and use the normal fallback when the context is missing. In the first verified password session, derive registration review from the password sign-in method and the absence of an acceptance receipt. Show first-registration copy through the existing terms gate. Reuse its session lock and receipt transaction and enforce the terms boundary on private reads and writes. The account can authenticate before acceptance. Member actions become available after valid acceptance. Cancellation leaves guest work available and follows the existing logout behavior. Refresh shared discovery after login and terms acceptance before rebinding the draft. Saving remains explicit.

Use the existing Account details, export and deletion controls. Show an email-and-password method and the verified address to the owner. Reuse the approved email sign-in form for password proof initiated by Account. Purpose and account identity come from the server-issued action and current session. A successful password challenge binds recent proof to that session, owner and requested purpose. Preserve the existing export service and explicit deletion confirmation. Reject account switches, expired or reused proof and a proof from a prior password session. Reuse the owner lock for erasure and preserve the staff protection rules.

### Browser contract and sequencing

The routes below are additions under `/api/v2/account/auth/`. Use the existing guest discovery CSRF token for writes, including anonymous signup, sign-in and reset requests. Enforce CSRF explicitly for any anonymous wrapper. Offer routes and capabilities through server discovery so an empty provider list cannot hide available email sign-in. Document the shaped responses in development OpenAPI. Keep same-origin actions, both applicable media variants, caching and problem handling consistent with existing v2 operations.

| Operations | Consumer and verified outcomes |
| --- | --- |
| POST `signup/`, POST `sign-in/` | Account forms. Verify generic signup acknowledgement, password validation, duplicate handling, verified login, valid credentials pending verification, invalid credentials, CSRF, throttle and unavailable mail. |
| GET and POST `verify-email/` | Confirmation page. Inspect an opaque key without mutation and confirm on POST. Verify valid, expired or consumed key, cross-browser flow and absence of an authenticated session after confirmation. |
| POST `password-reset/`, GET and POST `password-reset/confirm/` | Recovery pages. Verify uniform reset acknowledgement, valid and rejected keys, explicit completion, password policy and prior session invalidation. |
| POST `reauthenticate/` | Existing Account actions. Verify current-owner and purpose binding, wrong password, stale proof, reuse and cross-session rejection. |
| `v2_session`, `v2_account`, `v2_accept_terms`, `v2_export_account`, `v2_delete_account` | Verify changed discovery, method and actions, plus stable owner identity, first terms acceptance and erasure with password proof. Exercise existing social contracts and guest and staff behavior. |

Only the Account feature's `types/` imports the generated operation types. Account services return explicit outcomes, map errors to localized form and status views, and use the existing strict response validation. Pages own router parameters and account components own fields and focus. Components use a discriminated state for pending, ready, rejected and completed actions. Shared discovery owns refresh and owner changes. Ignore stale results after route changes and use a single submission per pending form. Build deterministic fixtures for both valid outcomes and rejected requests, separate from the real requests in the gateway verifier.

Keep ownership clear. Readability comes from named route states and ordinary form controls. Predictability comes from explicit submit events and refresh only after a state-changing success. Cohesion keeps credential fields, outcome messages and route stories in Account. The design system takes ordinary field and dialog props without importing account APIs. Verify the shared component composition before feature views and agree on the operation shapes before generating the browser client.

## Risks / Trade-offs

- **Account or address disclosure** → Keep signup and reset acknowledgements generic and issue verification guidance on login only after valid credentials. Check case variants and concurrent signup against the actual database constraints.
- **Unavailable or ambiguous mail delivery** → Keep production signup and mail reset disabled until configured. On send failure, provide a bounded retry and keep confirmation mandatory. A previously confirmed member can sign in without successful mail delivery.
- **Key leakage or scanner activation** → Use canonical fragment links, clear the fragment, keep key-bearing requests out of logs and require an explicit POST. Confirm that email click tracking and gateway routing preserve the intended URL and headers.
- **Proof leakage across sessions** → Use the current owner, purpose and short expiry. Preserve the existing session protections and erasure transaction. Verify the effects of password reset on prior sessions and proof.

## Migration Plan

1. Exercise signup, verification and reset locally with Django's console backend and the disposable test mailbox capture. An isolated local test can use verification off for sign-in smoke tests. The main local journey keeps verification on.
2. Ship the protected server routes with production signup and reset disabled until an authorized transactional SMTP service and app sender are configured. The existing production environment is sufficient. Verify sender identity and deliverability privately with real messages and redacted link evidence before enabling public signup. Keep support and privacy mail on their current human mail path.
3. Disable new signup and reset to roll back mail-dependent entry. Check that confirmed password account sign-in, export and erasure continue to work. Leave existing accounts, terms receipts and records intact.

## Open Questions

Choose the production SMTP service and verified sender during deployment setup. Local development and account implementation are independent of that choice.
