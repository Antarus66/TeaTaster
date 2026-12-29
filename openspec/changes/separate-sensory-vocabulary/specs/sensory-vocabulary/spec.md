# Sensory vocabulary

## Purpose

Define the reusable sensory meanings people can select and the families that organize them across collections, languages and publication history.

## ADDED Requirements

### Requirement: Independent descriptor and family identities
The catalog SHALL assign a stable UUID and a unique durable vocabulary key to each descriptor and each family. A descriptor MUST have one sensory type from aroma, taste, texture and character. A family MUST be usable only as a grouping. Labels, ring, display order and design MUST NOT determine identity.

#### Scenario: Organize a meaning without changing it
- **WHEN** an editor moves a descriptor between families, translates its name or uses it in another collection
- **THEN** its UUID and key remain unchanged and a different collection can retain a different display label
- **AND** a family with the same spelling cannot be selected as that descriptor

#### Scenario: Distinguish meaning from display
- **WHEN** Sweet and Velvety occur in the same taste and texture ring
- **THEN** the vocabulary can identify Sweet as a taste and Velvety as a texture while preserving the original ring
- **AND** a family called Sweet remains a separate grouping

#### Scenario: Create a custom entry
- **WHEN** the administrator saves a valid new entry without a stock seed
- **THEN** the catalog assigns a durable key independent of the display text and preserves the existing edit, permission and publication rules
- **AND** an attempt to reuse an existing UUID for the other role or to supply an invalid type fails without writing a partial entry

### Requirement: Lossless vocabulary conversion
The upgrade SHALL retain exactly one descriptor per existing selectable identity and one family per category. It MUST preserve original UUIDs, seed associations, localized labels, retirement state, editable source data and historical references. Equal words MUST NOT cause a merge during conversion.

#### Scenario: Upgrade a populated catalog
- **WHEN** the upgrade receives the reference fixture with 237 leaves, 104 categories and 48 descriptor UUIDs shared by both active collections
- **THEN** it retains 237 descriptors including seven outside current collections and 104 families with the original identities
- **AND** the 48 shared UUIDs still resolve once each and all earlier publications and translations retain their exact contents

#### Scenario: Upgrade a customized installation
- **WHEN** other counts, unseeded entries, unpublished edits, retired branches or empty families exist
- **THEN** the upgrade reconciles each source identity and all its links against that installation
- **AND** repeated initialization preserves the result, historical-only choices, reviewed language supplements and current publication pointers

#### Scenario: Unresolved source identity
- **WHEN** the source contains an inconsistent role, unresolvable reference or missing required classification decision
- **THEN** the upgrade identifies the affected entries for review and leaves the original catalog and observations recoverable without a partially converted graph
