# tea-collection Specification

## Purpose

Personal teas, shared type definitions and archiving.

## Requirements

### Requirement: Private tea collection
Registered users SHALL have a dedicated page to create, list and edit their teas independently of tastings. Name and predefined type are required. Producer and harvest year are optional.

#### Scenario: Minimal tea
- **WHEN** a member supplies only a nonblank name and valid type
- **THEN** the tea appears in their personal collection and is selectable for saving

#### Scenario: Validation
- **WHEN** a request omits the name or supplies an unknown type
- **THEN** the request fails without creating a tea

#### Scenario: Ownership isolation
- **WHEN** another member queries or tries to edit the tea
- **THEN** the record stays private and unchanged

### Requirement: Controlled tea types
Only administrators SHALL manage the shared list of predefined tea types.

#### Scenario: Type added
- **WHEN** an administrator adds a type
- **THEN** it becomes available in tea forms for every account

### Requirement: Historical references
Changing a tea SHALL update the details shown for all related tastings. Removing a tea SHALL archive it and preserve its references.

#### Scenario: Correction
- **WHEN** the owner corrects the producer of a tea used five times
- **THEN** all five sessions display the corrected producer

#### Scenario: Archive
- **WHEN** the owner removes the tea
- **THEN** it disappears from active choices and remains resolvable in earlier sessions
