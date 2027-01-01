# Tea Wheel transactional email

Use Amazon SES outbound SMTP in Frankfurt (eu-central-1) for verification and
password resets. Django sends as accounts@notify.teawheel.com through STARTTLS
on port 587. Use the reviewed API profile and credential binding described in
[provider bindings](PROVIDER-BINDINGS.md).

## Inspect and price

In the authorized AWS account, call STS GetCallerIdentity and verify it against
the protected production configuration before inspecting SES. In Frankfurt,
read SES GetAccount, GetEmailIdentity for notify.teawheel.com, sending quota,
account suppression configuration, production access, and any existing identity
notifications. Review current usage, the effective pricing plan and its
effective date in the SES console. Verify shared IPs and that no paid add-on is
required. Review effects on existing workloads before selecting à la carte or
changing account-wide settings. Wait for any scheduled pricing transition.

At the [AWS à la carte rate](https://aws.amazon.com/ses/pricing/) of $0.10
per 1,000 outbound recipients, 1,000 recipients cost $0.10 and 10,000 cost
$1.00. Include test messages in the count. Estimate SNS, CloudWatch, transfer,
storage and tax separately. Apply the [hosting budget](HOSTING.md) to the
combined estimate. Budget alerts can lag and allow continued spending.

Read authoritative NS, MX, DMARC and the www record before preparing changes.
Keep the existing root and www records and both Český hosting mailboxes.
The DNS proposal consists of the Easy DKIM CNAMEs generated for
notify.teawheel.com and a scoped DMARC change only if supported by the review
of the inherited policy. Use the default SES MAIL FROM domain and verify that
the aligned DKIM signature satisfies DMARC in a controlled inbox.

## Prepare and verify

- Record the account, region, incremental cost, DNS changes, test destinations
  and intended provider actions in the protected session. Bundle any missing
  authority and access into one request. Use existing authority for covered
  actions. Complete remaining independent checks during provider waits.
- Create or reuse the verified sending identity with shared IPs. Compare the
  DNS diff with the current authoritative zone immediately before applying it.
  Query the authoritative servers and an external resolver after the change.
- Review historical Lightsail deployment access, controller and inspector
  access, CloudTrail and logs with synthetic markers before storing any
  actual secret. Use the versioned SecureString path reviewed for the serving
  API. Verify the exact version and access scope. Omit the credential from
  migration, backup, recovery, retention, gateway and web workloads.
- Scope the dedicated regional SMTP principal to the verified identity ARN
  and exact From address. Test denial for another From address. Review
  effective permissions including any other attached policies. The policy
  statement below uses a synthetic account ID. Substitute the reviewed
  account in the provider session.

```json
{
  "Effect": "Allow",
  "Action": "ses:SendRawEmail",
  "Resource": "arn:aws:ses:eu-central-1:123456789012:identity/notify.teawheel.com",
  "Condition": {
    "StringEquals": { "ses:FromAddress": "accounts@notify.teawheel.com" }
  }
}
```

- Configure a restricted monitored feedback destination. Confirm receipt for
  both bounce and complaint simulator cases before disabling redundant
  forwarding. Verify hard-bounce and complaint suppression separately. The
  simulator exercises notifications and does not prove that a real bounced
  address gets added to the account list. Review access and retention with
  the privacy owner and exclude recipient information from release records.
- Set send volume, bounce, complaint and incremental spending thresholds after
  checking expected traffic and available metrics. Exercise notification
  delivery and operator response with controlled tests. Keep normal gateway
  and account throttling enabled.
- Use verified test recipients in the sandbox. Submit the
  [SES production access request](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)
  for transactional use when eligible. Describe explicit user-triggered
  verification and reset, rate limits, suppression, complaint response,
  the monitored contact and the public site URL. Poll the existing request
  and keep public mail disabled until Frankfurt has production access.

## Resume from provider state

Store a checkpoint outside Git in the protected deployment session. Record
the logical operation, intended change, relevant account and region,
authorization scope, observed status and time, and sanitized evidence
reference. Keep credentials, recipient addresses, full links and email
content out of progress records.

| Situation | Reconcile before continuing |
| --- | --- |
| Identity create or DNS update timed out | Read the identity or record. Reuse an exact match. Compare a different value with the reviewed change and pause the conflicting operation. |
| DKIM records have propagated only partly | Query each authoritative server and check SES status. Recheck with bounded backoff. Continue credential-access review and offline work. |
| SES decision pending | Read the existing case and GetAccount. Continue alert checks and isolated rehearsal. Recheck production approval before candidate testing. |
| MFA or access denial | Continue public DNS and offline checks. Request only the missing access or challenge completion for that operation. |
| SMTP credential creation or test send timed out | Check IAM for the created key and match the secure credential version before rotation or retry. Check provider delivery evidence and the controlled inbox before requesting another test. |

## Verify the closed candidate

Prepare the approved configuration through the existing guarded release.
Check the deployed region, sender, pricing, credential version, workload
recipients, alerts and access restrictions. Exercise login-only rollback
before testing the final candidate.

Use an authorized recipient and run both account journeys through
www.teawheel.com. Check the delivered From, DKIM and DMARC alignment,
verification before first login, and login with the reset password. Verify
STARTTLS from the actual serving API and confirm both human mail routes
inbound and outbound. Record pass or failure, observation time, region,
sender and the bound candidate and credential version in the existing
independently reviewed release evidence. Re-run checks on a changed candidate.
Use the normal owner dispatch and admission controls.

For rollback select login-only, remove SMTP inputs from the serving profile,
and redeploy through the existing controls. Confirm that verified users can
sign in and that signup and reset do not send. Revoke a compromised credential
immediately. To rotate a healthy credential, review and deploy the new
version and repeat private proof before retiring the old version.
