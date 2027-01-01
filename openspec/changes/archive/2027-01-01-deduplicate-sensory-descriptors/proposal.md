# Reuse one descriptor for each reviewed sensory meaning

## Why

The two active collections already share many descriptor UUIDs, yet other entries might describe the same sensation under different names. Text alone gives false matches, including two English choices called Lime that mean fruit and mineral lime.

## What Changes

- Audit the entire vocabulary, including retired and historical entries, in English, Ukrainian and Czech. Report actual shared IDs separately from possible duplicates and ambiguous labels.
- Support a reviewed decision to reuse one canonical descriptor across collections, keep meanings distinct or defer judgment. Keep the approved meaning key unique and retain earlier keys and UUIDs as traceable aliases.
- Provide a private, repeatable dry run and atomic application of an exact reviewed decision set. Reject stale, ambiguous or structurally unsafe merges. Prevent recreation of a known canonical or alias identity through seed, import or administration.
- Preserve existing selection IDs, collection wording, historical picks, drafts, receipts and immutable publications. No candidate pair is approved by this proposal. No new admin page, automatic name matching or analytics feature.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `sensory-vocabulary`, introduced by [separate-sensory-vocabulary](../2027-01-01-separate-sensory-vocabulary/proposal.md), gains a reviewed identity audit, canonical reuse, provenance and duplicate prevention.
- `wheel-catalog` requires lossless membership reconciliation and stable selection IDs when distinct source descriptors resolve to one meaning.

## Impact

`backend/tea/features/wheels/` owns resolution and review, with a thin operator command under `backend/tea/management/commands/`. Existing admin and import callers share the policy. Tastings, sharing and accounts/data retain exact published IDs. There is no new HTTP surface or visible interaction.

Verify the existing v2 GETs for `wheels/current/`, `wheels/{id}/`, `tastings/`, `tastings/{id}/` and `public/tastings/{token}/`, POST `tastings/` and account export with strict real requests in `npm run api:verify`. Preserve the picker, draft, history, sharing and export contracts, including private and public field boundaries.

**Parallel implementation.** Require [normalize-collection-memberships](../2027-01-01-normalize-collection-memberships/proposal.md) with independently editable placements, preserved archives and stable publication IDs, following `separate-sensory-vocabulary`. Language review and audit fixture design may proceed independently. This change owns the last vocabulary migration, review command and integration of the resolver into the wheel services and harness. Serialize these edits with both predecessors. Keep the named-wheel contract of `manage-named-wheels` and the profile inputs of `trace-consecutive-aromas-in-3d` unchanged. The deployment owners retain control of production operations and recovery.
