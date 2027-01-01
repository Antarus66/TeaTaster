# Verification

## Provider preparation

Public DNS resolves the teawheel.com nameservers and MX records to Český
hosting. www.teawheel.com resolves to CloudFront. The parent DMARC record
uses monitoring policy and the sending subdomain returned no direct DMARC
record. Save authoritative values again before making changes and obtain
the actual DKIM names and values from SES. Public DNS cannot establish
two-way mailbox delivery.

AWS STS rejected the available local credential with InvalidClientTokenId.
The Frankfurt SES console displayed its sign-in form. The production plan,
quota, suppression, seller charges, identity and access scope remain
unverified. The runbook's $0.10 and $1.00 estimates use the published rate
for 1,000 and 10,000 single-recipient sends before ancillary costs.

The synthetic setup review used the runbook's sample policy and five
checkpoint cases. An exact identity match resumes without creation.
An ambiguous DNS write requires a fresh authoritative read and pauses on
a conflicting value. Partial propagation and pending AWS review leave
offline work eligible. A provider challenge pauses only that provider
operation. Ambiguous credentials or sends require IAM, secret-version
or delivery evidence before any repeat. Live setup and inbox verification
require authorized access and the reviewed independent inspection writer.

## Integrated implementation

The combined deployment suite passed 363 tests, including private startup
before inbox proof, evidence rejection at admission, password-mode rollback,
credential rotation and isolation, mail input validation, and controller package
contents. A synthetic profile for each of the three states went through the
Lightsail builder into production Django settings. Only account-mail loaded
the password and enabled STARTTLS. All states retained mandatory verification.
Strict OpenSpec and Git whitespace checks passed.

The backend configuration validates runtime inputs, the deployment provider
owns versioned references and isolation, and the controller and release
checklist enforce publication evidence. Django and allauth own SMTP, account
proofs and authentication. The implementation uses the existing account
transactions, API contracts and data model.

The full backend verifier passed on the integrated code after correcting the
login-only test to negotiate the session representation that includes action
links. The existing strict live gateway suite passed 530 observations and
210 retired-route denials. It exercised signup, confirmation, reset, delivery
failure, rate limits and the existing authentication routes. Combined tests
used disposable PostgreSQL and SMTP substitutes or console mail. Real inbox
delivery and provider readiness remain unchecked.

## Frankfurt SES and feedback delivery

The Frankfurt SES account has production access and uses à la carte pricing.
SES verified the application sender domain, and authoritative DNS resolved all
three Easy DKIM records. Account-level bounce and complaint suppression is
enabled. SES points both feedback types to a dedicated SNS topic. Its policy
allows the specific Frankfurt sender identity to publish. The support mailbox
subscription was confirmed. A bounce simulator send and a complaint simulator
send each produced the expected notification in the support mailbox.

The strict gateway verification was rerun on an isolated stack and passed the
signup, email verification, password reset and login with the new password
journeys. These used disposable mail. Real delivery through the production
Lightsail gateway still requires the SMTP credential, protected controller
bindings and a reviewed release candidate.


## Production outcome and remaining evidence

The owner authorized deployment and real email tests on production in place of
the proposed closed-candidate mail test. GitHub Deploy production run 53205964781
published Lightsail version 11. The API held the SES SMTP credential and the
web and gateway containers did not. The temporary preparation-role permission
was removed and the ordinary hosted profile was updated to the deployed
configuration. SES production sending was enabled, DKIM succeeded, and the
1,000-recipient daily warning was enabled for the confirmed support mailbox.

A controlled signup and password reset sent real messages to the inbox. Both
passed SPF, DKIM and DMARC, used canonical HTTPS links, and resulted in
successful login after verification and after password reset. The owner
subsequently confirmed that signup email works. These observations do not
establish a private candidate mail test or a publication gate requiring
independent inbox proof. Historic statements above about missing production
credentials and blocked delivery describe earlier checkpoints.

The unchecked tasks remain as historical gaps. In particular, the proposed
closed-candidate test was superseded by the owner's production-test decision.
The available record does not establish a complete current hosting cost
comparison, all live human-mail checks, or an end-to-end live test of every
alert and operator response. These are not represented as completed.
