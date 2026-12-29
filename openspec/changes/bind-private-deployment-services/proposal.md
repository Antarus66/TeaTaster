## Why

TeaWheel has deployment workflows and a provider-independent controller, but the controller cannot run without trusted account bindings. The four GitHub environments and three buckets exist, while the Chrome inspection found no IAM identity provider and only tea_owner on Neon.

## What Changes

- Bind the four workflow identities to separate AWS permissions and verify both allowed and denied operations.
- Configure restricted PostgreSQL identities and protected credential delivery, then prove separation and safe retries with isolated data.
- Connect scheduled backups, restore drills and independent monitoring to the existing storage and alert channel. Test before enabling recurring work.
- Supply the separately built tea_host layer, independent observations and isolated image worker. Produce a redacted record of what is verified and what still requires a private candidate.
- Keep publication, DNS, production migrations, release dispatch and service provisioning out of scope.

## Capabilities

### New Capabilities

- `deployment-provider-bindings`: Verify that the actual provider identities, targets and observations match a reviewed deployment configuration and reject mismatches.

### Modified Capabilities

None.

## Impact

This change owns the public deployment/provider/tea_host package, separate layer build and its tests, account-specific policies and configuration, deployment/PROVIDER-BINDINGS.md and testing/deployment/test_provider_bindings.py. It consumes backend/config database role and connection checks, GitHub Actions, AWS IAM, Lambda, SSM, S3, SNS and Neon. No application API, schema, UI, design system or Storybook changes.

**Parallel implementation.** Local contract tests can start independently. Live trust requires deploy-lightsail-neon 1.1 and 6.1–6.2 with verified owner recovery, protected green main and current cost evidence. This change supplies evidence for its 6.3–6.5 and 6.8 under one account operator. That parent owns workflows, public controller modules, database tooling and later service tests. Serialize edits to those interfaces through the parent. harden-production-deployment and verify-public-launch-readiness own hardening and launch checks respectively and can consume redacted results independently. complete-production-authentication owns OAuth settings. Recheck repository visibility and access if protect-proprietary-source-code changes them.
