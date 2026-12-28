# Citrus publication

## ADDED Requirements

### Requirement: Independent Citrus publication
The catalog SHALL support a distinct Citrus edition with its own immutable artwork and ordered hierarchy. Its first publication MUST contain the approved 16 families, 44 subgroups and 136 distinct aroma identities. The first publication SHALL be free and enabled. Existing wheel publications, visibility choices, grants and the administrator's default MUST remain unchanged.

#### Scenario: Initialize Citrus alongside existing wheels
- **WHEN** an installation prepares the first Citrus publication
- **THEN** its labels, order, relationships, family pigments and subgroup tints match the approved reference in English, Ukrainian and Czech
- **AND** Fresh fruit contains 12 choices and shared aromas retain their existing identities
- **AND** Citrus is available as a free choice when wheel picking is enabled and the existing default stays selected

#### Scenario: Repeat publication safely
- **WHEN** initialization runs again after an administrator edits a family or changes a default or visibility setting
- **THEN** it preserves those edits and decisions, without duplicating Citrus or silently updating an existing publication
- **WHEN** an identity cannot be resolved uniquely or the prepared hierarchy is incomplete
- **THEN** publication fails without exposing a partial wheel or changing any existing wheel

### Requirement: Pinned Citrus readings
A draft and each tasting recorded with Citrus SHALL retain its original wheel, localized labels, order, colors and artwork. Publication or availability changes MUST NOT rewrite earlier choices.

#### Scenario: Read a historical Citrus tasting
- **WHEN** a later publication replaces the current Citrus wheel or an administrator hides it
- **THEN** a previously pinned draft, the owner's result and an authorized public result still render the original Citrus edition and recorded strengths
- **AND** public reads reveal no new private fields, edition offers or account details

#### Scenario: Preserve other editions
- **WHEN** a saved Minimalist, Lotus folio, T room or legacy tasting is read after Citrus is introduced
- **THEN** it keeps its original artwork even if its aroma identities or counts match Citrus
- **AND** unsupported versions use the established unavailable state without silently substituting another wheel
