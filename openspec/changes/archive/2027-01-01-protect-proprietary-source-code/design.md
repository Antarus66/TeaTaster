# Source ownership

## Context

The repository contains application code, installed tooling descriptions, upstream fonts and other material with separate ownership. A single blanket grant would misstate those rights.

## Goals / Non-Goals

Document which original files the operator controls. Preserve required notices. Exclude CI license enforcement, contribution rules, asset negotiations and changes to application behavior.

## Decisions

### Public permission boundary

Use a name-independent proprietary notice for verified original work. State the actual year and confirmed rights holder. Permit portfolio inspection and professional review. Reserve commercial reuse, public non-commercial products, modification, redistribution and deployment absent written permission. Preserve mandatory legal exceptions, existing grants and platform permissions.

Describe the distinction between public visibility and general reuse in the README. A public GitHub repository allows viewing and forking under [GitHub’s terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content). A permissive or general non-commercial grant exceeds the approved scope. Keep service terms and account content outside this notice.

### Third-party notices

Review the frontend lockfile, backend requirements, browser bundles, downloadable resources and redistributable repository files. Separate dev-only dependencies from distributed code. Check transitive notices and any earlier grants. Inspect `frontend/src/design-system/tokens/fonts/` for the Lora, Shippori Mincho and Source Sans 3 terms. Keep embedded upstream notices in place.

Record each included component, version, provenance, applicable license, required text, shipped location and commercial restriction in a manual inventory. Create `THIRD_PARTY_NOTICES.md` where distribution needs a notice. Keep each required copy with its component. Pass only the approved holder and scope to the legal writer.

## Risks / Trade-offs

- Unverified ownership or incompatible grant → isolate the affected item from release and record the precise unresolved rights.
- A repository file alone can miss browser distribution requirements → inspect the actual release archive and static bundle.

## Migration Plan

The owner confirmed authorship of the project designs. The free release has no separate design clearance step. Publish only verified claims. Correct inaccurate notices by versioned amendment. A later notice cannot withdraw an earlier valid license.
