# Proposal

## Why

Tea Wheel needs a low-cost way to deliver account verification and password reset links. Django already supports SMTP, but its file-only SMTP password lookup cannot consume the reviewed credentials delivered to the Lightsail API.

## What Changes

- Use Amazon SES outbound SMTP in Frankfurt with **à la carte pricing**, shared IPs and a verified sender at `accounts@notify.teawheel.com`. At the [published outbound rate](https://aws.amazon.com/ses/pricing/) of $0.10 per 1,000 recipients, 10,000 single-recipient messages cost $1 before taxes and ancillary charges.
- Add an optional managed mail configuration and a versioned API-only credential. Keep mail off by default and retain the file input path and local console behavior.
- Preserve Český hosting DNS and human mailboxes. Verify domain signing, handling of bounces and complaints, spending alerts and delivery on a closed production candidate before enabling public mail.
- Have the agent inspect existing services, prepare a priced change list, execute authorized setup, monitor pending provider decisions and resume from verified checkpoints. Ask the owner only for unresolved access, decisions or actions that require the owner.
- Support disabling delivery while verified users retain password login. Preserve mandatory production verification, existing rate limits and public responses.

## Capabilities

### New Capabilities

- `transactional-email` covers the sending identity, pricing selection, credential isolation, operational safeguards and release evidence for account email.

### Modified Capabilities

None. The change supplies the delivery service anticipated by [email signup](../archive/2027-01-01-add-email-password-signup/specs/account-access/spec.md). Account behavior and release authority stay unchanged.

## Impact

The deployment owner connects the protected provider profile and credential review to `deployment/cloud.py`, `backend/config/managed.py` and `backend/config/production.py`. The accounts feature and django-allauth remain the callers of Django's SMTP backend. External systems include SES, IAM, Parameter Store, monitoring and authoritative DNS. There are no UI, public API, schema, database or dependency changes.

**Parallel implementation.** Use one coordinated Apply for this change. Start three subagents together for Django settings, Lightsail delivery and release evidence while the coordinator handles operational preparation. Use all available slots, immediately reassign idle workers to independent work and isolate each writer. The [design](design.md#parallel-work-and-handoffs) assigns files and handoffs. No outstanding change blocks offline work.

**Integration boundaries.** The merged code for `add-email-password-signup` supplies the mail switches and account flows. This change owns mail settings, deployment tests, sender setup instructions and mail evidence. Serialize edits to cloud configuration and provider validation with `bind-private-deployment-services` (credential review), `deploy-lightsail-neon` (hosting and DNS) and `verify-public-launch-readiness` (release checks). Coordinate settings with `complete-production-authentication`, which owns social providers. Mail operations documentation can proceed independently. Live inbox journeys require reviewed service bindings and a closed HTTPS candidate from `prepare-first-production-release`. That change owns deployment, while `verify-public-launch-readiness` owns the privacy and launch review. This proposal authorizes no live operations.
