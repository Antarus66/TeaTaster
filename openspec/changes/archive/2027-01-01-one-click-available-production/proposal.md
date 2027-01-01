# Release the existing service from GitHub Actions

## Why

One owner needs to ship the current protected main revision to one Lightsail service. Requiring 31 versioned functions, 32 parameters, independent EC2 workers and a private outbound network for routine code updates prevents that release.

## What Changes

- Give the default owner dispatch a short path for compatible image-only releases. Reuse the successful CI build, the existing service configuration and the verified manual predecessor.
- Use GitHub-hosted runners and two scoped OIDC environments for registration, replacement and conditional admission. Remove per-operation installation from this change. Check CI, exclusive access, compatibility, the active images and private and public access. Restore the exact previous images after a failed test.
- Refuse database maintenance, configuration drift and missing evidence before closing the gate. Retain the separate maintenance and recovery procedures. Keep comprehensive launch review and performance certification separate from a compatible image update.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `one-click-production-release` supports a compatible image update through one dispatch without provisioning infrastructure for each commit.

## Impact

Changes affect release automation, AWS permissions, tests and operator documentation. No UI, API or backend change. GitHub-hosted jobs become trusted deployment operators. Account permissions require separate verification before activation.

**Parallel implementation.** Separate image, service and traffic packets own independent Python modules and tests. The coordinator owns integration, workflow, ledger, documentation and cloud decisions. Preserve the active maintenance, first-install and recovery work.
