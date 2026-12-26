# design-tokens Specification

## Purpose

Gives application and component catalog consumers a common set of visual values while preserving historical wheel data.

## Requirements

### Requirement: Semantic theme
The design system SHALL publish a single named set of surface, text, action, state, border, focus, spacing, shape, shadow, sizing and typography values for application and catalog consumers.

#### Scenario: Consistent color resolution
- **WHEN** a consumer renders a page with a panel, input, active selection and primary button
- **THEN** the page uses paper #f5f1e6, panel #fbf8f1, field #ffffff, body ink #2b241d and action #34533f
- **AND** the selected surface, border and text use #e3eee6, #8fb5a0 and #2f5a49 in the page and in an overlay

#### Scenario: Typography and geometry
- **WHEN** consumers request desktop display, page, card, panel, body and caption styles
- **THEN** headings resolve to Lora with Georgia and generic serif fallbacks at weight 500 and sizes 48, 28, 19 and 16 px respectively
- **AND** body and captions use system sans at 13 px with 1.4 line height and 12 px respectively
- **AND** the control, chip and panel radii resolve to 6, 7 and 10 px respectively

#### Scenario: Shared state values
- **WHEN** the default focus or disabled visual style is requested
- **THEN** focus uses a 2 px #3f6b57 outline with 2 px offset and disabled controls use 55 percent opacity

#### Scenario: Wordmark and bilingual headings
- **WHEN** an English, Ukrainian or Czech page, overlay or catalog example renders at desktop or phone size with fonts loaded
- **THEN** the Tea Taster wordmark uses Shippori Mincho 500 in compact and display contexts
- **AND** page, section, card, tea and dialog titles use Lora 500 including Ґ, Є, І, Ї, Č, Ď, Ě, Ň, Ř, Š, Ť, Ů, Ž and their lowercase forms
- **AND** notes, measurements, inputs and action labels retain system sans and existing responsive sizing

#### Scenario: Local fonts and fallback
- **WHEN** third-party network access is blocked
- **THEN** the application and static catalog can render both typefaces from local assets
- **AND** if either asset fails, affected text remains readable using Georgia or a generic serif without blocking navigation or controls

#### Scenario: Czech heading glyphs offline
- **WHEN** a Czech title such as “Příliš žluťoučký kůň” renders with local fonts loaded and external requests blocked
- **THEN** Lora 500 supplies the accented characters as well as the basic Latin letters, with no change to wordmark, body or control fonts

### Requirement: Wheel color provenance
The system SHALL expose the printed wheel style separately from interface type and permit a choice to supply its version-specific color to every flavor presentation.

#### Scenario: Historical palette
- **WHEN** the same choice has different colors on two wheel versions
- **THEN** the corresponding chips retain each supplied value even when the interface theme changes
- **AND** a choice without any color of its own or its ancestors resolves to white

#### Scenario: Preserved artwork
- **WHEN** the shared theme loads
- **THEN** the wheel uses uppercase Source Sans 3 for all labels and retains its original sector colors, dividers and emblem

#### Scenario: Local wheel typography
- **WHEN** a wheel loads in English, Ukrainian or Czech in the application or offline catalog with third-party requests blocked
- **THEN** locally supplied Source Sans 3 renders family, subgroup, taste, character and outer aroma labels
- **AND** the wordmark, interface headings, controls and flavor chips retain their existing typography

#### Scenario: Font failure
- **WHEN** a wheel font file is unavailable
- **THEN** a local fallback for the affected role keeps labels visible, fitted to their sectors and operable without changing any selection

#### Scenario: Czech lettering on the wheel
- **WHEN** a wheel displays Czech category and choice labels such as “Růže”, “Višeň” and “Citronová kůra” in the application and offline catalog
- **THEN** Source Sans 3 supplies the actual accented glyphs including uppercase forms at the appropriate category, resting, hover and selected weights
- **AND** if the additional font asset is unavailable, the labels and keyboard targets stay usable

### Requirement: Application paper background
Every Tea Taster frontend page and its Storybook preview SHALL use the same local repeating paper texture as the tasting workspace over the semantic paper color.

#### Scenario: Consistent canvas
- **WHEN** a visitor navigates between guest, history, collection, live tasting, saved tasting, trash and public pages at desktop or phone size
- **THEN** the header and exposed page background retain the paper grain through loading, empty and error states
- **AND** cards, fields and dialogs retain their own legible surface colors

#### Scenario: Administration
- **WHEN** a visitor opens the administration login or an administrator opens a management screen through the gateway
- **THEN** the same paper grain appears over the active admin theme without changing the controls or access rules
