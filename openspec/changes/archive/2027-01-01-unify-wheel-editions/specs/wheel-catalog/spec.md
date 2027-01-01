## ADDED Requirements

### Requirement: Publish the illustrated premium wheels
The catalog SHALL publish Ink currents, Ripple pools and Mountain fan as separate premium wheel editions. Each MUST use the same current `TeaWheel` composition revision as Glazed Cup and have its own wheel identity, version and supported artwork. Each design MUST occupy exactly one offer slot. The Tea Room wheel alone uses `TeaRoom`.

#### Scenario: Initialize the complete stock catalog
- **WHEN** a standard installation finishes initialization with all stock wheels present
- **THEN** it has nine wheel identities, including one each for Ink currents, Ripple pools and Mountain fan
- **AND** eight share the current `TeaWheel` revision with 16 families, 44 subgroups and 136 selectable outer aromas, and one uses `TeaRoom`
- **AND** the additional publications create no new composition, family placements, aroma memberships or copies of the shared frozen tree
- **AND** each remains premium and ineligible for the free default, even when the publication is hidden or the picker is off

#### Scenario: Identify a publication independently of its tree
- **WHEN** two designs share every aroma and position
- **THEN** a private client can identify each publication and its exact artwork
- **AND** a public reader can distinguish the three new drawings through their supported revisions without receiving a private edition, version ID, account, grant or picker metadata
- **AND** a missing, unsupported or conflicting publication fails safely without substituting Tea Room or another design

### Requirement: Migrate premium offers once
The catalog SHALL replace the three temporary offer identities atomically. The upgrade MUST preserve the administrator's effective free and premium order, hidden choices, default wheel, grants and prior publications. A refresh MUST report current selectable editions and indicate that the former temporary entries are absent.

#### Scenario: Preserve disabled positions
- **GIVEN** Ripple pools is first in the premium order, Mountain fan is hidden and Lotus folio precedes Ink currents
- **WHEN** the administrator upgrades and reloads the catalog
- **THEN** the three editions occupy those same slots with the same enabled states
- **AND** re-enabling Mountain fan restores its prior position exactly once
- **AND** a previously unconfigured installation retains the original default sequence and the production exclusion of Tea Room

#### Scenario: Refresh a legacy menu
- **WHEN** a compatible client opens the picker with an old menu cached on a draft
- **THEN** the refreshed alternatives contain exactly one entry per enabled edition, `previews` is explicitly empty and any `premium_order` references the enabled published keys in order
- **AND** disabled entries do not reappear as sample-only offers
- **AND** refresh alone leaves the pinned wheel and all observations unchanged
- **WHEN** the menu cannot refresh or a stale administrative reorder arrives after migration
- **THEN** the operation cannot select or publish a stale offer or overwrite the newer order

#### Scenario: Repeat or abort the upgrade
- **WHEN** an upgrade encounters a conflicting key or revision, an ambiguous old offer, a missing shared composition or a concurrent edit
- **THEN** it reports the conflict and preserves the existing catalog without partial publication, overwrites or lost settings
- **WHEN** setup succeeds and runs again
- **THEN** it preserves all identities, version counts, edits and settings without adding duplicate choices
