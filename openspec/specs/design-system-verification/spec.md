# design-system-verification Specification

## Purpose

Helps frontend contributors detect drift from Tea Taster’s design system and its approved reference screens.

## Requirements

### Requirement: Enforce shared presentation
A documented frontend check SHALL fail on unapproved interface color or font literals, direct use of external UI controls outside the design system and application controls that bypass their shared equivalents. Each finding SHALL identify the source location and a permitted replacement.

#### Scenario: Regression in a page or overlay
- **WHEN** a contributor adds a literal brand color, defines a separate font, imports a vendor button into a route or substitutes an unstyled form control
- **THEN** the check exits unsuccessfully and identifies the affected file, line and boundary
- **AND** replacing the usage with system tokens or components resolves the finding

#### Scenario: Authorized values
- **WHEN** the design system defines its approved tokens or passes validated version-specific colors into a wheel or choice
- **THEN** the check accepts the source value and does not require recoloring historical data
- **AND** the same allowance does not exclude unrelated application or wheel controls from verification

### Requirement: Reproducible reference coverage
The verification suite SHALL map all 19 design boards to named stories or browser states, check every public visual export for a story and report visual, interaction and accessibility failures separately.

#### Scenario: Missing coverage or regression
- **WHEN** a reference case is missing, a component lacks a story or a rendered state differs outside its approved tolerance
- **THEN** verification fails with the affected board or component, locale and viewport where applicable
- **AND** visual failures preserve expected, actual and difference images without updating the baseline

#### Scenario: Repeatable run
- **WHEN** a contributor follows the verification instructions from a clean checkout
- **THEN** deterministic comparisons use fixed data, rendering conditions and approved references without a private download, production credentials or network publishing
- **AND** skipped integration checks are reported separately and cannot count as successful coverage
