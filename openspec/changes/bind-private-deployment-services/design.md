# Design

## Context

See [proposal](proposal.md) and [provider duties](../../../deployment/DELIVERY.md). Only local and production exist. Use synthetic data and disposable restore targets. Keep provider source in the same public repository as the application. Keep account configuration and receipts outside the application checkout.

## Goals / Non-Goals

Prove each workload can reach exactly its intended resources. Distinguish local checks, live isolated checks and deferred candidate checks. Setup cannot dispatch Prepare or Deploy. Leave DNS, mail, OAuth, public routes, Lightsail creation and application schema changes to their owners.

## Decisions

1. **Freeze a private configuration before granting trust.** Record the account, Frankfurt region, repository and owner IDs, main SHA, workflow hashes, role and parameter references, bucket purposes, topic, database fingerprint and controller digests. Use a single operator and compare current state before each write. Avoid bulk console edits that could overwrite concurrent changes. Test the public interface with synthetic values first. Keep sensitive identifiers and raw evidence private.
2. **Use temporary workflow identities.** Render authority.py, evidence_policy.py and recovery_setup.py with known targets. Compare trust conditions with supported provider claims and test effective access on isolated targets. If any claim cannot be enforced, block and return the contract to deploy-lightsail-neon for revision. Never silently drop a condition. Avoid shared AWS keys. Keep tea-prepare and tea-admission invoke-only on their respective numbered functions. Separate execution, registration, evidence writers, lock setup and audit access. Install the numbered targets before granting invocation to avoid bootstrap trust in an alias.
3. **Separate database privileges.** Check Neon Free PostgreSQL 17 capacity and direct verify-full TLS to tea. Use tea_owner only through the protected setup channel. Reuse backend/config/database_roles.py for tea_migrate, tea_runtime and tea_backup. Check ownership before grants, serialize changes in transactions, and recheck privileges after migrations on isolated data. Prevent inherited owner access. Deliver versioned SSM SecureString values by purpose after reviewing effective access. Treat Lightsail service descriptions and deployment history as credential-bearing. Check output and error handling and use harmless values where the access review leaves a gap.
4. **Separate recovery from release.** Reuse recovery.yml for daily 03:17 UTC backups and 04:17 UTC first-of-month drills. Only tea-backup reads the backup parameter and conditionally creates archives and receipts. tea-drill reads exact versions and independent journal events and verified heads, writes drill receipts and has no source connection. Use a separate hourly monitor and existing SNS topic so missed jobs remain detectable. Check freshness and all object versions per DRILL.md. Preserve lifecycle on backups alone. Test time boundaries with synthetic clocks and compare live readbacks separately.
5. **Keep the provider implementation independent.** Build deployment/provider/tea_host as a standalone Lambda layer from a reviewed revision. Pin its digest outside Git. Exclude it from controller ZIPs and application images. Review tea_host.bindings() against release_runtime.invoke and controller.Controls. Supply storage, github_token(), protections(revision, environment) and site. Test the six request fields owner, action, run, candidate, revision and ci. Reject extras. Obtain an independent read-only GitHub credential, verify dispatch actor and trigger, protected main, workflow pins, CI and artifact provenance. Bind the exact invoked version ARN and reviewed ZIP and layer hashes. Test version matching before allowing callers.
6. **Observe actual effects.** Implement site checks for cost, quota, configuration, restricted credentials, closure and drain, backup, one-shot setup, private readiness, recovery, admission and smoke checks. Exercise traffic-changing operations only against isolated substitutes. Use a clean disposable registration worker for verified image bytes because the controller must remain independent of Docker. Compare returned IDs with provider digests. Initialize the evidence lock once with setup authority after independently confirmed closure. Conditional updates must reject races. Never initialize on read failure.

7. **Separate the removal journal identity.** Bind one client certificate
   to one trust anchor, profile and role in Frankfurt. Restrict its role
   to conditional creation and readback under the removal prefix.
   Deny access to verified heads, backup contents and release records.
   Check the certificate identity and the account before use. Only the owner
   can use the authority key. Use a disconnected device by default. With
   explicit owner approval, use a trusted connected device if the operating
   system denies network access to the signing process and its children.
   Stop if the tool or the network restriction fails verification. Other
   programs on the device can still connect and may expose sensitive data.
   Keep the encrypted backup separate from its password. Require separate
   approval for live keys, grants and provider changes. Revoke the previous identity after
   the replacement passes a delivery check. Account for existing sessions
   during revocation. Verify access to history and verify log redaction. Use harmless values when other evidence is insufficient.

## Risks / Trade-offs

- Partial setup or timeout → keep release disabled, reconcile provider state before retry and reject missing observations. Bound worker duration, temporary storage and costs.
- Credential disclosure → stop, revoke exposed access, rotate affected versions and repeat marker checks. Keep logs and reports redacted.
- Unavailable service or missing journal proof → leave dependent checks pending. Never use a fixture to satisfy a live check.

## Migration Plan

Verify the interface and isolated tests before installing private resources. Require owner recovery confirmation, reviewed protected main, approved access and current cost checks before live trust. Respect $15 monthly hosting and $25 total including tax after credits expire. Keep TEA_RELEASE_ENABLED off. Enable TEA_RECOVERY_ENABLED and hourly monitoring only with separate recurring-work approval and successful isolated proof. If an actual service is needed, defer that activation to the parent.

On rollback disable new triggers, revoke new trust and grants, restore previously verified configuration where safe and retain archives, journal, evidence and independent alerts. Record partial state and blockers for the parent. Never recreate the lock or erase data during rollback.
