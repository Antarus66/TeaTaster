# Lightsail removal journal

The API uses one IAM Roles Anywhere client to deliver removal events.
The [recovery operator](DRILL.md) verifies the journal head separately.
The local checks do not authorize changes to AWS. Get separate approval
before you issue a certificate, grant access, or change any live service.

## Check the policy offline

Run these commands from the repository root. The example uses synthetic identifiers.

```sh
python3 -B deployment/journal_policy.py \
  --account 123456789012 \
  --anchor arn:aws:rolesanywhere:eu-central-1:123456789012:trust-anchor/00000000-0000-4000-8000-000000000001 \
  --client tea-journal-0123456789abcdef --bucket example-tea-removals
python3 -B -m unittest discover -s testing/deployment -p test_journal_policy.py
```

The script generates a trust policy, role permissions and a disabled
[CreateProfile request](https://docs.aws.amazon.com/rolesanywhere/latest/APIReference/API_CreateProfile.html).
It makes no AWS calls. Keep account-specific input and output outside Git.

The role permits HTTPS readback and [conditional creation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes-enforce.html)
with `If-None-Match: *`. The API formats the position as 20 decimal digits.
[IAM wildcards](https://docs.aws.amazon.com/en_en/IAM/latest/UserGuide/reference_policies_elements_resource.html)
check the width only. A separate deny excludes nested paths.
Keep all other data outside `removals/`.

## Prepare the six versioned inputs

Use a separate SecureString for each name in the journal group.
Deliver them only to the API container and the managed delivery and
expiry jobs. Set the bucket separately with `TEA_REMOVAL_BUCKET`.

| Name | Value |
| --- | --- |
| `TEA_JOURNAL_CERTIFICATE` | Standard base64 of the PEM client certificate |
| `TEA_JOURNAL_PRIVATE_KEY` | Standard base64 of the unencrypted PEM client key |
| `TEA_JOURNAL_CLIENT` | Approved subject CN |
| `TEA_JOURNAL_TRUST_ANCHOR_ARN` | Frankfurt trust anchor ARN |
| `TEA_JOURNAL_PROFILE_ARN` | Frankfurt profile ARN |
| `TEA_JOURNAL_ROLE_ARN` | IAM ARN for `role/tea-journal` in the same account |

Base64 provides no encryption. Do not copy values into commands, logs or tickets.
Allow the unprivileged process to use anonymous files in `/dev/shm` and
read its own descriptors through `/proc/self/fd`. Check the system clock.
The API renews on demand in the final 90 seconds of a session. It allows
five seconds of clock difference when checking the response and caps local
use at 900 seconds or the certificate expiry, whichever comes first.

## Protect the authority key

Only the owner can create or use the authority key. Use a disconnected
device by default. The owner can approve a trusted Mac that stays online
for this operation. Other programs on that Mac can still access the
network. Stop if you suspect exposure. Disable screen sharing and session
recording. Do not use a synced folder or clipboard.

On a connected Mac, complete these checks before you use the key.

1. Check the launcher and signing tool against the reviewed versions.
   Use an operating system rule that denies all network access to the
   signing process and its children. Disable core dumps.
2. With test data, confirm that the tool stops if the rule is absent or
   the verifier changes. Never retry without the rule.
3. Require the tool to check both IPv4 and IPv6 loopback connections
   before it prompts for a password, creates or uses a key, or saves
   files. Both attempts must fail with `EPERM`. Stop on any other result.
   These checks test the rule. They do not isolate the rest of the Mac.

Use a private terminal and hidden password prompts. Store the encrypted
authority key and public certificate in a separate secure backup. Keep
the password separate. Confirm that you can recover both files and the
password. Share only the public issuer certificate for trust registration.
Never send the authority key or password to AWS, a repository or a chat.

## Verify the private installation

1. Confirm the account, Frankfurt region, and separate journal bucket.
   Verify versioning, default SSE-S3 encryption, blocked public access and no expiration or deletion of events.
   Reject any extra grant to the role or its sessions.
2. Follow the [authority key procedure](#protect-the-authority-key). Use the issuer common name (CN) `tea-journal-ca`.
   Give each client a new ECDSA P-256 key, serial and unique subject CN.
   Use `tea-journal-` followed by 16 lowercase hexadecimal characters.
   Set the leaf certificate extensions to include `BasicConstraints CA:FALSE`
   and `KeyUsage digitalSignature`. Match its subject CN to `TEA_JOURNAL_CLIENT`.
   Never reuse a CN. Record the approved fingerprints and expiry dates privately.
3. Compare the trust anchor certificate with the approved fingerprint.
   Compare the installed trust and permissions for `role/tea-journal` with the generated documents.
   Check the subject and issuer CN mappings in the profile.
   Check that no other role trusts this client.
4. Record the canonical profile ARN independently. Gather all pages of
   [ListProfiles](https://docs.aws.amazon.com/rolesanywhere/latest/APIReference/API_ListProfiles.html)
   in Frankfurt. Combine the rows under `profiles` only after the last page.
   Call `journal_policy.verify_profile(account, profile_arn, inventory, enabled=False)`.
   Stop on any error. The [trust policy](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/trust-model.html)
   checks the anchor ARN. Only the inventory check detects another profile
   that lists the role. Restrict changes to profiles and repeat this check after each change.
5. Test the [protected credential path](PROVIDER-BINDINGS.md) with harmless markers.
   Check logs, deployment history and diagnostics. Stop if a marker reaches an unintended recipient.
   Deliver the client certificate and key as separate base64 values of PEM files.
   Use the reviewed client CN and canonical anchor, profile and role ARNs.
   For both the API and retention, set `AWS_DEFAULT_REGION=eu-central-1`.
   Remove all other `AWS_*` environment variables from both workloads.
   Never deliver the authority key or a fixed AWS session.
6. After approval, enable the profile. Repeat step 4 with fresh data and `enabled=True`.
   Use isolated data to test a conditional write, a lost reply and an exact byte comparison.
   Test another write after the first [900-second session](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/authentication-create-session.html) expires.
   Verify that renewal failure leaves the event pending for retry.
7. Verify denied overwrite, deletion, listing and access to verified heads, archives, releases and other buckets.
   Verify rejection of other identities, expired certificates and other profiles.
   Keep the service closed if any check fails. Save only redacted results.

## Replace or revoke the client

1. Test independent expiry alerts for the authority and the client. Schedule replacement before either expires.
   Session renewal does not renew certificates.
2. Close access and drain requests. Record the last confirmed position.
   Repeat the private checks with a new client and its matching policies.
   Keep only one client CN in each policy. Verify delivery before retiring the old certificate.
3. Revoke the old certificate. Import the updated certificate revocation list into IAM Roles Anywhere.
   Verify that AWS uses the list for this anchor. Update it after every change.
   Confirm that the old certificate cannot start a session.
4. Test an existing old session separately. The role policy denies the old subject after propagation.
   Confirm denial and expiry before reopening. For suspected compromise, disable the profile immediately
   and [revoke role sessions](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_revoke-sessions.html).
   Repeat the private checks with a trusted replacement.
5. Confirm that all pending removals reached the journal in order.
   If a check fails, keep access closed. Preserve the journal and pending events.
   Never restore a revoked key or erase an event to retry delivery.
