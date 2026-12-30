# Independent staff admission

The [gateway](gateway/nginx.conf.template) calls a verifier for every admin
request. The verifier decides whether the request can reach Django.
[Django](../backend/tea/site.py) still requires an active staff superuser.
Member sign-in and the account API stay independent.

This package supplies a same-origin [challenge broker](staff/broker.py),
a private issuer, a verifier and an emergency revoker for **one enrolled
operator with one current session**. The protected browser client, resource
installation and edge binding are separate integration steps.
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
3. Create a separate encrypted attempts table with the same key definition,
   region and TTL. It holds only per-minute counters, derived attempt keys,
   proof digests, slot revisions and expiry times. Do not copy or restore
   either table. The broker enforces expiry even before TTL cleanup.
4. Build from the reviewed checkout. For issue, verify and revoke, put
   [handler.py](staff/handler.py) at the ZIP root. For the broker, package
   `staff/broker.py`, `staff/handler.py` and an empty `staff/__init__.py`
   together. Use Python 3.12 with a tested Boto3 and Botocore pair that
   supports `ignore_configured_endpoint_urls`. Record package and
   dependency digests. Install four separate Lambda functions. Publish
   numbered versions and invoke only the exact qualified ARNs. No aliases,
   unqualified targets, public function URLs, asynchronous invocations,
   event destinations or automatic retries.

| Function | Entry point | Environment in addition to Lambda defaults |
| --- | --- | --- |
| `tea-staff-broker` | `staff.broker.entry` | `STAFF_POOL`, `STAFF_CLIENT`, `STAFF_TABLE`, `STAFF_ATTEMPTS`, `STAFF_API_ID`, `STAFF_ORIGIN`, `STAFF_ORIGIN_KEY_SHA256`, `STAFF_DEPLOYMENT`, `STAFF_ISSUE_ARN` |
| `tea-staff-issue` | `handler.issue` | `STAFF_POOL`, `STAFF_CLIENT`, `STAFF_TABLE` |
| `tea-staff-verify` | `handler.verify` | `STAFF_POOL`, `STAFF_TABLE` |
| `tea-staff-revoke` | `handler.revoke` | `STAFF_TABLE` |

Use [policies.render](staff/policies.py) with the account number, pool ID,
session table name, integer issue and revoke versions and the keyword
`attempts` for the separate attempts table name. Review each fragment
separately. Use four distinct execution roles trusted only by Lambda.
The broker reads only the slot revision, controls attempt rows and starts
authentication for the enrolled member. Pin `STAFF_ISSUE_ARN` and the
invoke grant to the same numbered issuer. Only the broker may invoke it.
Use the recovery policy for a separate restricted caller. Only the
independently authenticated recovery operator may invoke revocation.
Constrain additional grants, resource policies and role passing. Test
[table restrictions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/specifying-conditions.html)
including denial of a session write by the revoker. Confirm denial from
member, application, CI, backup and unrelated principals. No caller
receives general Cognito, database or deployment authority.

## Broker and edge binding

Use a separate regional HTTP API in Frankfurt. Set `STAFF_API_ID` to its
API ID. Use the `$default` stage, Lambda payload 2.0 and exactly two routes,
`POST /staff-access/begin` and `POST /staff-access/finish`. Disable CORS,
OPTIONS, default routes, caches, request dumps, payload logging, traces,
automatic retries and redirects throughout the path. Permit only API
Gateway to invoke the numbered broker from the exact source account
and each route ARN ending in `/<api-stage>/POST/staff-access/<action>`
with the literal stage `$default`. Keep the verifier on its own API.
Throttle both routes. Give the issuer less than the broker's 12-second
invoke timeout. Test the full chain against the HTTP integration timeout.

Use separate HTTPS-only CloudFront behaviors for these exact paths. Keep
the viewer admission gate and require a separate restricted operator
access policy. Reject other methods, query strings, ambiguous paths and
oversized payloads. Deny all other paths under this prefix. Do not fall
back to the application. Forward to the regional execute-api hostname
with its own Host header and no path rewrite. Forward only the attempt
cookie and the required viewer headers `Origin`, `Sec-Fetch-Site`,
`Content-Type` and `X-Tea-CSRF`. Strip the attempt cookie on all other
behaviors. Reject encoded bodies. Never forward product credentials.

Set `STAFF_ORIGIN` to `https://www.teawheel.com` without a trailing slash.
Overwrite `X-Tea-Deployment` at the trusted edge with the active 64-digit
lowercase hex digest in `STAFF_DEPLOYMENT`. Use a separate
[origin custom header](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/add-origin-custom-headers.html)
to overwrite `X-Tea-Staff-Origin` with 32 random bytes encoded as lowercase
hex. Set `STAFF_ORIGIN_KEY_SHA256` to the lowercase SHA-256 hex digest of
those **64 ASCII characters**. Restrict access to distribution settings.
Verify direct requests without this secret fail. Rotate it under a closed
gate, revoke existing access and retest. Never record header values,
cookies, codes, passwords, payloads or provider tokens in logs or URLs.

## Restrict staff entry independently

Use [the staff builder](edge/staff.py) for the distribution. Supply
`with_staff` with the reviewed application settings, `broker_host`,
`broker_key`, the ID of `staff_policy(name)` as `broker_policy_id` and
the dedicated CloudFront key group ID as `operator_key_group_id`. Keep
the key group separate from every application and tester credential.
Check that only the approved public key is active. Verify both POST paths
enable this [trusted key group](https://docs.aws.amazon.com/cloudfront/latest/APIReference/API_TrustedKeyGroups.html)
and the default behavior stays independent. Compare the deployed function
and policies with the reviewed configuration before opening traffic.

1. Keep the signing key with an independent restricted signer. Never give
   it to the application, release workflow or broker. Independently
   authenticate the enrolled operator before issuing a grant. Sign only
   the exact bytes from `operator_policy("www.teawheel.com")` with SHA-256.
   This [custom policy](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-setting-signed-cookie-custom-policy.html)
   covers the canonical HTTPS staff entry prefix for five minutes.
2. Transfer the [signed cookies](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-signed-cookies.html)
   privately to the isolated operator browser. Set `CloudFront-Policy`,
   `CloudFront-Signature`, `CloudFront-Key-Pair-Id` and
   `CloudFront-Hash-Algorithm` with value `SHA256` for the algorithm.
   Use host-only session cookies with Path /staff-access/, Secure,
   HttpOnly and SameSite Strict. Never issue signed URLs. During private
   testing also require the separate [tester grant](EDGE.md).
3. CloudFront verifies signatures and expiry. The viewer function checks
   the cookie fields and rejects duplicates, query strings, OPTIONS and
   any Content-Encoding header before origin policy filtering. The origin
   receives only the attempt cookie. The operator must still complete
   Cognito MFA and Django sign-in.
4. Verify missing, forged, expired and wrong-key grants cannot reach the
   broker or consume its quota. Verify a valid grant works on both routes
   and no signing cookies reach either origin. Test ordinary guest and
   member access without grants. Keep the routes closed on any mismatch.
   Clear the grant after use. On suspected compromise close admission,
   revoke staff sessions, replace the signing key and verify denial with
   the previous key after propagation.

The local package generates the distribution and unsigned policy. Install
the key group and independently controlled signer separately. Local tests
use synthetic cookie fields and cannot prove provider signature checks.

## Protected browser client contract

Use an independently reviewed same-origin client. Keep credentials and
proof in memory only. Use relative POST requests with browser credentials,
`Content-Type: application/json`, no redirects and no cache. Require the
browser's exact canonical Origin and `Sec-Fetch-Site: same-origin`. Both
responses are empty and private with caching disabled. Accept only 204.
On any failure discard the proof and start again. The broker denies with
403 without a cookie or diagnostic details.

1. Send exactly `{}` with `X-Tea-CSRF: begin`. Keep the returned
   `X-Tea-CSRF` proof. The browser receives a host-only
   `__Host-tea_staff_attempt` cookie with Path /, Secure, HttpOnly,
   SameSite Strict and a lifetime of 120 seconds.
2. Within that window, submit exactly `password` and `code` as JSON
   strings to the finish route with the returned proof in `X-Tea-CSRF`.
   The password has 1–256 non-whitespace characters. The code has six
   ASCII digits. The maximum body size is 4096 bytes. Do not submit a
   username, session or membership assertion. The broker
   [consumes the attempt](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_DeleteItem.html)
   before checking credentials. It allows five starts and five completion
   attempts per UTC minute across all instances for the single operator.
   Excess attempts can temporarily block entry. Keep edge restrictions
   and throttling in place.
3. The broker selects the sole enrolled member, calls
   [AdminInitiateAuth](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminInitiateAuth.html)
   and requires `SOFTWARE_TOKEN_MFA`. It passes only the volatile Cognito
   `session`, operator `code` and original slot `revision` synchronously
   to the pinned issuer. The issuer checks the revision, completes
   [AdminRespondToAuthChallenge](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminRespondToAuthChallenge.html)
   and checks [GetUser](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_GetUser.html)
   against the active member. A changed revision prevents stale issuance.
4. Only a successful invocation of the pinned version returning exactly
   the validated `set_cookie` clears the attempt cookie and sets the
   host-only `tea_staff` cookie. Require 64 lowercase hex characters,
   Path /admin, Max-Age 600, Secure, HttpOnly and SameSite Strict.
   Verify the edge passes both Set-Cookie headers intact without caching.
   Continue to the independent Django admin sign-in.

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

On compromise, stop the broker and invoke
the numbered revoker privately with `{"action":"revoke"}`. Require
`{"revoked":true}` and test the old cookie and pending attempts. Keep admission unavailable on
any uncertainty. Revoke before membership or factor changes. Confirm
provider propagation, remove lost factors, terminate provider and Django
sessions, re-enroll independently and test recovery before restoring
entry. A concurrent issue that read the older slot cannot overwrite
revocation. A fresh authorized challenge can issue a new session.
Never restore old session rows. During rollback revoke first, keep entry
off and recheck the previous versions and their exact permissions.

Run the fixture tests from the repository root.

    python3 -B -m unittest discover -s testing/deployment -p 'test_staff*.py'

These tests simulate AWS responses. Live sign-off still requires the
protected client, broker and edge binding, real MFA and recovery, permissions,
TLS, latency, alerts, denial on root, login and nested paths, independent
Django authorization and proof that logs exclude all sensitive inputs.
