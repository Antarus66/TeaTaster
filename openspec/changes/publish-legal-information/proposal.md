# Public legal information

## Why

Guests can start a tasting and enter OAuth without a complete public explanation of the service. Readers need a stable document in their language.

## What Changes

- Publish operator, privacy, terms and storage documents in English, Ukrainian and Czech. Preserve every published revision.
- Connect the approved legal links, footer and copyright attribution to public routes and accessible in-context reading.
- Explain the free service, separate future orders, user content rights, sharing limits, retention and account requests. Check actual browser storage.

**Selected design.** The owner selected [A · One page](http://127.0.0.1:6049/?path=/story/pages-prototypes-launch--a), `pages-prototypes-launch--a`, revision 1. The left drawer leads to one account page. Legal links open a reader. Registration uses one terms checkbox. Deletion requires separate confirmation. See the [design handoff](design.md#selected-design).

## Capabilities

### New Capabilities

- `service-notices` — Versioned, localized public documents and information at collection.

### Modified Capabilities

None.

## Impact

Shell owns `frontend/src/pages/` legal routes, shared reader and footer compositions, anonymous links, sign-in context and the public review footer. A versioned public manifest feeds registration. No new HTTP API.

**Parallel implementation.** Require `centralize-application-identity` with the tested public profile and `add-czech-language` with verified `en`, `ua`, `cs` locale support for integration. Copy drafting can start earlier.

Coordinate `protect-proprietary-source-code` attribution and `implement-data-retention` periods before publication. Finish Header and public links before account navigation edits. Own the public manifest, common document links and shared paper layouts. Consumers use these exports unchanged.
