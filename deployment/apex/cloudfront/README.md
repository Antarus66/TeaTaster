# Bare domain edge

Run `python3 -B -m unittest discover -s deployment/apex/cloudfront` with Node
installed. [redirect.py](redirect.py) builds SDK inputs offline. Keep the
[www viewer](../../EDGE.md), KVS and release controller unchanged.

## Stage after authorization

1. Confirm account and inventory first. Use an empty, private, account-owned
   `teawheel-apex-deny-<account>` bucket in us-east-1 with all four public
   access blocks, ACLs disabled, no public or CloudFront grants and no website
   hosting. Verify an anonymous object GET returns 403. Stop on name collision
   or unexpected contents. Retain the bucket while the distribution exists.
2. Use a DNS-validated, non-exportable public ACM certificate in the same
   account in us-east-1 covering `teawheel.com`. Keep every ACM validation
   CNAME on both authorities. Require ISSUED and check SAN, dates and CAA.
3. Stage `FUNCTION_NAME` with `FUNCTION_CONFIG` and `viewer_code()` as bytes.
   Match the DEVELOPMENT bytes and ETag before TestFunction. Use the synthetic
   requests from [the tests](test_redirect.py) in viewer-request events with
   version 1.0, context, viewer IP and request. Require no errors or logs,
   4xx without Location on denials, otherwise the exact headers and 302.
   Publish only those tested bytes under the same ETag. Check LIVE readback.
4. Use `distribution(account=..., cert_arn=...)` for DistributionConfig.
   Check assigned hostname, exact association, both viewer protocols, IPv6,
   disabled cache, no log delivery, deployment complete and zero origin
   requests during candidate probes. The function always returns a response.
   CloudFront may reject unsupported methods before invoking the function.
   Verify ACM attachment and renewal eligibility. Test expiry alerts and
   renewal-failure monitoring. Escalate below 21 days or on renewal failure.
5. Probe with apex SNI against every candidate address. After the DNS and
   mail gates, use only A and AAAA aliases at `teawheel.com.` to the new
   distribution DNS name with HostedZoneId `Z2FDTNDATAQYW2` and
   EvaluateTargetHealth false. Preserve the previous web records privately.
   Require public checks, direct www 200 and expiry of the prior web TTL
   before repeating step 3 with `viewer_code(permanent=True)`, 301 and
   max-age=300. Repeat probes. Restore the tested temporary function or
   saved apex web records on failure. Keep the candidate through cache expiry.
   Confirm actual certificate replacement separately by new served serial,
   later expiry and trusted chains on both address families.

## Check managed renewal and notification delivery

In us-east-1, match the distribution's viewer certificate ARN to the
certificate dimension of the enabled DaysToExpiry alarm. Check for an
actual daily data point, a threshold of 30 days or less, and the intended
confirmed SNS email subscription. Investigate missing data before relying
on the alarm. Check the ACM validation CNAME on each serving nameserver.

For an authorized delivery drill, start with a healthy metric and an OK
alarm. Inspect all actions and subscribers first. Proceed only for the
owner's email notification with no other automation. Use CloudWatch
SetAlarmState with an explicit test reason, then return the alarm to OK
if still healthy. Verify the action in alarm history, delivery in the
independent inbox, and normal metric evaluation afterwards. Do not edit
the threshold, disable actions or clear a real incident.

The deployment owner checks ACM renewal status and validation at the
30-day warning. On failure check DNS, CAA and distribution attachment
immediately. Confirm replacement with a new serial and later expiry on
each serving address, then confirm the metric reflects the new expiry.
A delivery drill and renewal eligibility alone cannot prove replacement.
