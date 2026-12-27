# Design

## Context

The user chose the rendered off state for both workspaces. Source checkout
`/Users/Andrii/Code/Pet/tea-taster` at `0959972`. The only temporary source is
`frontend/stories/StyleFlagPrototype.stories.tsx` at SHA-1
`55d37d9d7ab81cd9882c29c5d2c002210499e40f`. Both stories are selected.
No rejected options or exclusive helpers remain.

| Story ID | Desktop | Phone |
| --- | --- | --- |
| pages-prototypes-style-flag--live | [English](screens/live-1440-en.png) · [Ukrainian](screens/live-1440-ua.png) | [English](screens/live-390-en.png) · [Ukrainian](screens/live-390-ua.png) |
| pages-prototypes-style-flag--saved | [English](screens/saved-1440-en.png) · [Ukrainian](screens/saved-1440-ua.png) | [English](screens/saved-390-en.png) · [Ukrainian](screens/saved-390-ua.png) |

## Goals / Non-Goals

Hide the complete Style action, remove any open gallery and return to Classic on disable. Preserve the current view, draft, account grants, saved data and all three existing tab targets. The desktop tabs stay centered and phone tabs use their own row. Keep home and public pages unchanged.

## Decisions

- Accounts publishes a second reviewed key through the existing serializer and session evaluation. It uses the same server-selected subject and takes no client input. No new lock, transaction, queries or access rules. Existing sessions with just the probe stay valid. The generated Session field and FeatureFlag union reach readSession and useFeatureFlag without new casts. Strict runtime validators reject malformed values. Independent examples and npm run api:verify cover guest and member decisions with JSON and negotiated JSON, off and on.
- Reuse the optional ProfileHeaderScope access and the existing appearance reset on scope changes. The shell alone decides whether to supply access. With no access the portal and its anchor disappear. Existing gallery and profile components handle the on state unchanged. Keep grants independent.
- Readability comes from one named release condition. Predictability comes from the false fallback. Cohesion keeps release policy in the shell. Coupling stays limited to the public account interface. No new effects or persistent state.
- Keep existing enabled examples for visual continuity. Add permanent off examples using the real shell in the live tasting and saved review stories. Compare both against the selected previews, test focus refresh, then retire only the temporary source after verification.

## Risks / Trade-offs

A flag change takes effect on the next accepted session refresh. An absent configuration must leave the ordinary workflow usable. A private key stays in the server configuration. Reverting the remote decision to off restores Classic without a data migration.
