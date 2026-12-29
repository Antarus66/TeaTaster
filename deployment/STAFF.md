# Independent staff admission

The [gateway](gateway/nginx.conf.template) calls a verifier for every admin
request. The verifier decides whether the request can reach Django.
[Django](../backend/tea/site.py) still requires an active staff superuser.
Member sign-in and the account API stay independent.

This package supplies the verifier, a private issuer and an emergency
revoker for **one enrolled operator with one current session**. It does
not install resources or supply the trusted browser entry broker.
Keep [hardening 5.4](../openspec/changes/harden-production-deployment/tasks.md)
open until the operator verifies the whole path on closed production.

## Protected setup

Obtain separate authorization for permissions, billing and installation.
Use the reviewed Frankfurt account. Keep identifiers, settings, approval
and live evidence in restricted operator records.

1. Prepare a dedicated Cognito user pool with administrative enrollment,
   native usernames, required [authenticator codes](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html)
   and no remembered-device bypass, federation, public sign-up or alternative
   factors. Use a dedicated [app client](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_CreateUserPoolClient.html)
   with no client secret, only `ALLOW_ADMIN_USER_PASSWORD_AUTH`, no OAuth
   grants and a three-minute challenge lifetime. Enroll and confirm the
   operator separately under independently authenticated supervision.
   Verify the authenticator and recovery path before adding the account
   to the `tea-staff` group. Restrict changes to enrollment and membership
   to the separate MFA-protected setup identity. Empty, incomplete or
   multiple-member results deny admission.
2. Use a dedicated encrypted DynamoDB table with string partition key
   `slot`, no sort key or indexes and TTL on numeric `expires`. Use one
   region. The only key is `staff`. A successful issue replaces the
   previous session. The table stores a random revision, expiry, token
   digest and an account binding derived with the ephemeral token. No
   password, OTP, Cognito token, cookie, username or subject is persisted
   by the handlers. Expiry is enforced on reads independently of TTL
   cleanup. A revoked slot retains only its key and random revision.
3. Build from the reviewed checkout. Put [handler.py](staff/handler.py)
   at the ZIP root. Use Python 3.12 with a tested Boto3 and Botocore pair
   that supports `ignore_configured_endpoint_urls`. Record package and
   dependency digests. Install three separate Lambda functions. Publish
   numbered versions and invoke only the exact qualified ARNs. No aliases,
   unqualified targets, public function URLs, asynchronous invocations,
   event destinations or automatic retries.

| Function | Entry point | Environment in addition to Lambda defaults |
| --- | --- | --- |
| `tea-staff-issue` | `handler.issue` | `STAFF_POOL`, `STAFF_CLIENT`, `STAFF_TABLE` |
| `tea-staff-verify` | `handler.verify` | `STAFF_POOL`, `STAFF_TABLE` |
| `tea-staff-revoke` | `handler.revoke` | `STAFF_TABLE` |

Use [policies.render](staff/policies.py) with the account number, pool ID,
table name and integer issue and revoke versions. Review each fragment
separately. The first three policies apply to distinct Lambda execution
roles trusted only by Lambda. The broker and recovery policies apply to
separate restricted callers. Only the broker may invoke issuance. Only the
independently authenticated recovery operator may invoke revocation.
Constrain additional grants, resource policies and role passing. Test
[table restrictions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/specifying-conditions.html)
including denial of a session write by the revoker. Confirm denial from
member, application, CI, backup and unrelated principals. No caller
receives general Cognito, database or deployment authority.

## Missing entry broker

A trusted service must complete these steps outside the product application.
The existing verifier subrequest cannot set a host-only browser cookie.

1. Bind each sign-in attempt to the initiating browser on the canonical
   HTTPS origin. Require a dedicated route outside `/admin`, same-origin
   POST, anti-forgery proof, single-use state, short expiry and finite
   limits. Separate its credentials from the app. Review any new edge
   forwarding rules. Never return challenge state or codes in a URL.
2. Complete the password step with Cognito
   [AdminInitiateAuth](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminInitiateAuth.html)
   on the reviewed client. Continue only on `SOFTWARE_TOKEN_MFA`. Bind
   that challenge to this attempt in protected volatile memory. Discard
   it on use, failure or expiry. Do not retain factors or provider tokens.
3. Send exactly `session` from Cognito and `code` from the operator as
   strings in a synchronous IAM-authorized Lambda invocation. The issuer
   supplies the current username from Cognito, completes
   [AdminRespondToAuthChallenge](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminRespondToAuthChallenge.html)
   and checks [GetUser](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_GetUser.html)
   against the active group member. No assertion from the caller can
   satisfy membership or MFA. Require the exact invoked version, successful
   transport, no function error and only the expected `set_cookie` field.
   Reject all other results, including `{"denied": true}`.
4. Return the validated value as one `Set-Cookie` header on that canonical
   HTTPS response only. Require `tea_staff`, 64 lowercase hex characters,
   `Path=/admin`, `Max-Age=600`, `Secure`, `HttpOnly`, `SameSite=Strict`
   and no Domain attribute. Use private no-store responses. Never return
   the value in JSON to the browser. Discard all intermediate material.

## Verification and recovery

Use a regional HTTP API with [the default stage](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-stages.html)
and exactly `GET /verify` with
[Lambda payload format 2.0](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html).
Only this route can invoke the numbered verifier. Scope its Lambda
permission to API Gateway, the exact source account, API, stage, method
and resource. Set `STAFF_HOST` to that distinct trusted TLS hostname.
Verify the gateway supplies only the staff cookie and its generated
32-character hex request ID. Disable caches, CORS, payload logs, traces
and request dumps. Throttle the route. Keep the existing sanitized gateway
denial events and verify receipt through the restricted alert path.

Require an empty 204 on valid admission and 403 on malformed, expired,
revoked or unauthorized requests. The verifier checks the current account
and rereads the slot after checking membership. Test timeouts, certificate
failures, provider outages and throttling against the five-second gateway
read timeout. Any non-success must leave all admin paths inaccessible.
Confirm ordinary traffic still works independently.

On compromise, stop the broker, invalidate pending challenges and invoke
the numbered revoker privately with `{"action":"revoke"}`. Require
`{"revoked":true}` and test the old cookie. Keep admission unavailable on
any uncertainty. Revoke before membership or factor changes. Confirm
provider propagation, remove lost factors, terminate provider and Django
sessions, re-enroll independently and test recovery before restoring
entry. A concurrent issue that read the older slot cannot overwrite
revocation. A fresh authorized challenge can issue a new session.
Never restore old session rows. During rollback revoke first, keep entry
off and recheck the previous versions and their exact permissions.

Run the fixture tests from the repository root.

    python3 -B -m unittest discover -s testing/deployment -p test_staff_admission.py

These tests simulate AWS responses. Live sign-off still requires the
broker, protected issuance, real MFA and recovery, effective permissions,
TLS, latency, alerts, denial on root, login and nested paths, independent
Django authorization and proof that logs exclude all sensitive inputs.
