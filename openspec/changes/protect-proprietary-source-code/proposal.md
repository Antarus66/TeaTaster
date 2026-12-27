# Source ownership

## Why

The public repository currently has no root license. Employers should be able to inspect the work without receiving general product reuse rights.

## What Changes

- Add a proprietary notice to `LICENSE` and a portfolio explanation to `README.md`.
- Audit distributed software and resources. Preserve required terms and attribution. Record commercial restrictions before relying on future resale rights.
- Keep the application name out of the notice. Exclude automated license checks and contribution policy work.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None.

## Impact

The repository owner edits `LICENSE`, the root README licensing section and `THIRD_PARTY_NOTICES.md` where necessary. Review the dependency locks and bundled assets read-only. This documentation change sets `skip_specs: true` and changes no runtime behavior.

**Parallel implementation.** None. Verify the terms and ownership boundary against files actually distributed.

Supply the confirmed rights holder and exclusions to `publish-legal-information`. Its worker owns the footer and website contract. Reserve unrelated README sections for their existing owners.
