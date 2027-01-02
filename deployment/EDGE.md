# Restricted Lightsail ingress

Keep the service closed until the owner authorizes publication of the exact tested deployment. The files in [edge](edge/) build the CloudFront SDK inputs and the viewer program. They do not create resources, grant roles, deploy a candidate or open access by themselves.

## Configure the private candidate

1. Read the exact Lightsail endpoint and the verified canonical and staff-verifier domains. Require distinct lower-case DNS names. Provision a viewer certificate for the canonical domain. Confirm the trusted verifier has MFA and recovery, returns success only on verification, and has a publicly trusted certificate. A failed check blocks launch.
2. Use one fresh, random 32-byte origin key encoded as 64 lower-case hex characters. Supply it privately to the origin header and the gateway. Use a distinct 64-character lower-case hex deployment identifier for the exact candidate. Keep both out of browser configuration. Restrict access to deployment history, distribution configuration, container environments and diagnostics. Verify redaction with harmless canaries before using credentials. Do not copy SDK request objects, raw exceptions, tester cookies, gateway config dumps or request details into logs or build reports.
3. Start one Small service with the gateway as its sole endpoint on port 8080. The web and API processes share the node and listen on loopback ports 3000 and 8000. Supply `PUBLIC_HOST`, `STAFF_HOST`, `LIGHTSAIL_ORIGIN`, `TEA_EDGE_KEY`, `TEA_DEPLOYMENT`, `CSP_MODE` and the four rate/burst pairs for login, callback, share and data. A partial cloud profile fails startup. When all three cloud selectors are absent the image uses the Compose TLS profile.
4. Initialize a dedicated KeyValueStore with a single `admission` entry in closed mode. Use `deployment.edge.policy.viewer_code(host)` and `function_config(kvs_arn)` to bind a CloudFront Functions JavaScript 2.0 viewer-request function to the canonical hostname and that store. Deploy the reviewed function version. Create a dedicated origin request policy using `request_policy(name)`. Use its ID, the published function ARN, the verified certificate ARN, the exact Lightsail DNS endpoint and the same origin key with `distribution(...)`. Compare the deployed resources to the expected configuration under the controller lock. Verify denial at the edge and origin before changing traffic.

### Verify the viewer before publication

A `DEVELOPMENT` test of the `www.teawheel.com` viewer failed at
line 39 of the original source. CloudFront rejected `for...of` even
though Node accepted it. Avoid this syntax in the viewer.
Check changes against the [JavaScript 2.0 features](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/functions-javascript-runtime-20.html).

Before publishing, compare the `DEVELOPMENT` code bytes with
`viewer_code("www.teawheel.com")`. Run [TestFunction](https://docs.aws.amazon.com/cloudfront/latest/APIReference/API_TestFunction.html)
with that version's ETag and synthetic viewer requests. Require an empty
or absent `FunctionErrorMessage` and check `FunctionOutput` for each case.
With admission closed, expect 503 for the canonical root, 403 for a
different host and 404 for the canonical `/api/v1/` path. A 503 alone
cannot distinguish closure from a store error. Verify the store binding
and closed record separately. Leave the gate closed.

## Admission and revocation

The KVS record has version 1, the canonical `host`, the exact `deployment` and a `mode` of `closed`, `test` or `open`. A missing record, read failure or unsupported version fails closed. The viewer rejects other hosts including the distribution hostname. It replaces the viewer address and deployment on admitted requests. CloudFront inserts the origin-only `X-Tea-Origin` header over HTTPS. The gateway checks the Lightsail Host, key, deployment, viewer address and protocol. A stale deployment cannot admit a replacement. Only an exact `GET /healthz` bypasses admission. It drops cookies and request data and tests the API worker on loopback without waking the database. Test private database readiness independently at startup and release.

* Close conditionally using the latest store ETag. Confirm propagation at all required observation points and drain writers before changing the database. Never infer propagation from an accepted write. The preparation controller retains the exact closed state and ETag across the drain. Before starting Lightsail it checks the gateway host and deployment against the reviewed configuration. It binds the closed record to the replacement with [If-Match](https://docs.aws.amazon.com/cloudfront/latest/APIReference/API_kvs_PutKey.html), reads back the new version and requires independent confirmation of closure. On drift or timeout, keep access closed and repeat the drain. This step issues no tester credentials.
* Under the preparation lock, read back the candidate, the closed record and the matching ETag. Use `stage_tester` to replace the closed state conditionally. Only its SHA-256 digest and Unix expiry are added to the record as `testerDigest` and `expires`. Transfer the returned `__Host-tea_tester` cookie directly into an authorized isolated HTTPS browser context on the canonical domain. Keep it host-only, Secure, HttpOnly, SameSite=Lax, with path / and a maximum lifetime of 900 seconds. Never use a URL token. Only that browser should pass, including the provider redirect back. The viewer removes the cookie before forwarding.
* Replace the record with closed state to revoke access. Verify denial after propagation and discard the browser context. Rotate the origin key under closure after suspected disclosure. Deployment retries and rollback need a fresh decision.
* Publication requires a separate owner decision and controller validation of the tested candidate, current checks and unchanged state. Only the publisher may authorize an open transition. Restrict KVS writes to trusted controller code. A principal that can issue arbitrary writes to the same entry could also forge an open record. Never give raw write credentials to the preparation workflow, test browser or backup job.

## Request handling

After the owner's admission decision the controller first writes an
`opening` record with a 120-second expiry. Verify the canonical public
journey within that window. The permanent `open` record requires the same
deployment and store ETag after successful smoke evidence. A failed check
closes access. A crash during the test cannot extend the window. An expired
or malformed window returns 503. Recheck real propagation and closure at
the intended host before activation.

The viewer returns a private 404 for retired v1 paths before any redirect. The distribution accepts both viewer protocols so the gateway can selectively redirect remaining admitted HTTP requests to the canonical HTTPS origin. It trusts only the protocol supplied by CloudFront through the origin request policy. Require HTTPS with TLS 1.2 to the origin. Verify the managed load balancer's final hop and exact forwarded values during commissioning. Reject any incompatible or unverified configuration.

Disable shared caching and set minimum error TTLs to zero. Forward query strings, the application and staff cookies, negotiation and conditional-write headers, CSRF, Origin and the trusted metadata in the policy. Keep access logging and raw request tracing off. The gateway emits only event type, workload class, status and request ID on bounded events. The application receives canonical forwarding values and only its session and CSRF cookies. The staff verifier alone receives the staff cookie. Failed checks or an unavailable verifier cannot admit admin access. Both deployment profiles use the same routing and browser policies.

AWS references cover [viewer fields](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/functions-event-structure.html), [KVS helpers](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/functions-custom-methods.html), [CloudFront-generated headers](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/adding-cloudfront-headers.html), [origin-only headers](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/add-origin-custom-headers.html), [cache settings](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html) and [custom origin request handling](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html).

## Private edge observations

Package [edge_jobs.py](provider/edge_jobs.py) and `journal.py` at the
[private job](PROVIDER-BINDINGS.md#private-review-and-quota-jobs) ZIP root
with the reviewed dispatcher. Use a separate numbered job per operation
and caller. Retain the protected source, revision, configuration, expiry,
nonce and caller checks. Set the following exact fields in the source
record's `data` object.

| Operation | Caller | Data fields | Single argument before revision and configuration |
| --- | --- | --- | --- |
| `fenced` | Preparation or admission | `host`, `edge` | Current deployment ID, which can still be the previous deployment |
| `smoke` | Admission only | `host`, `edge`, `bucket` | The inspected candidate's `release.digest(identity)` for publication or rollback |

Pin `host` to `www.teawheel.com`, `edge` to the exact same-account store ARN
from the reviewed distribution, and `bucket` to the approved versioned
release bucket. Confirm the SDK supports the store's signing requirements.
In addition to the job's source read and nonce creation, grant each job
only [cloudfront-keyvaluestore:DescribeKeyValueStore and cloudfront-keyvaluestore:GetKey](https://docs.aws.amazon.com/service-authorization/latest/reference/list_cloudfront-keyvaluestore.html)
on that store. Grant only the smoke job `s3:GetObject` on
`arn:aws:s3:::<bucket>/releases/<service>/candidates/*.json`. Keep candidate
creation conditional and exclusive to preparation. Deny these jobs listing,
overwriting evidence, deleting objects and changing the gate. Give them
direct HTTPS access to the canonical host. Keep HTTP tracing off.

Both jobs read the single `admission` entry in the ready store and compare
its state and version before and after the probe. Each read checks the
store ETag on both sides. Each GET uses a fresh TLS connection, validates
the hostname and certificate and sends no credentials. Reject redirects,
wrong response types, oversized bodies and timeouts. Never retain cookies,
CSRF values or response bodies.

* `fenced` requires the exact closed state and the viewer's empty 503 with
  its privacy headers at `/`. This confirms denial at one observation point.
  The separate `drain` job must establish propagation at all required
  locations and verify that writers have stopped for the same closed gate
  before database changes. Keep preparation disabled without that proof.
* `smoke` reads the current protected candidate object by digest, checks
  its checksum, encryption, version, identity and deployment, and reads it
  again after the probes. The object version and ETag must stay unchanged.
  Require the same unexpired `opening` state within the 120-second limit.
  Check the Next.js homepage and the v2 guest session with the vendor
  media type, secure CSRF cookie, no-store and GitHub as the only sign-in
  action. Revisit this expectation before adding providers. The job starts
  no OAuth flow. Keep the controller's separate live image inspection,
  private browser journeys, owner authorization and conditional gate
  transition. A successful response alone cannot identify the serving images.

Verify the packaged jobs, actual store reads, canonical responses and
failure closure on the authorized service before enabling sustained
access. Offline tests supply no live evidence.

## Local verification

From the repository root with Node 24, Python 3.12 and Docker, use disposable local images and fixture defaults.

```sh
docker build -t ttedge27-gateway deployment/gateway
docker build -t ttedge27-web frontend
docker build -t ttedge27-api backend
python3 -B -m unittest discover -s testing/deployment
python3 -B testing/deployment/cloud_smoke.py
python3 -B testing/deployment/rehearse.py
```

The smoke also accepts existing local image tags through `--gateway`, `--web` and `--api`. It isolates the three application containers in one network namespace with no external network, no published ports and combined application limits of 0.5 CPU and 1 GiB. It uses real Nginx and Next.js plus the production API image with an in-memory WSGI fixture inside the actual liveness wrapper. It tests denial, startup ordering, v2 response metadata and conditional writes, limits, share policy, sanitized events, worker outage and recovery. The separate Compose rehearsal uses Django, PostgreSQL and TLS.

These checks cannot establish managed ingress behavior, real provider callbacks, staff MFA, KVS propagation, certificate validation, secret redaction by cloud services, database suspension or user experience. Verify those on the exact closed candidate, including the v1 redirect order and the full v2 and browser journeys. Keep publication blocked until independent live evidence passes.

## Update the maintenance page on an open site

Build the viewer from the full reviewed checkout. The builder embeds the shared
maintenance document, translations and resolved design tokens. Check its byte
size and digest. An image release does not install this function.

1. Confirm no release is running. Save the current LIVE bytes, configuration,
   store association and digest. Stop if DEVELOPMENT differs unexpectedly.
2. Update DEVELOPMENT with its ETag and identical configuration. Read back the
   exact bytes. Run TestFunction against that ETag for normal public forwarding,
   wrong host (403) and retired API (404). Verify synthetic closed, private and
   invalid states offline with test_edge_cloud.py. Keep the live store unchanged.
3. Publish only the tested revision. Check LIVE bytes, binding and the public
   site. On failure restore the saved code with the current ETag, retest and
   republish. Leave admission changes to the release workflow.
4. Review the release hash in HOSTED.md. During the next release verify the
   public HTML 503, empty JSON probe and successful retry after reopening.
