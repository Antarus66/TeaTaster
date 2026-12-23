# Spec Delta

## ADDED Requirements

### Requirement: Continuous selected outer segments
The wheel SHALL extend each selected outer aroma by the radial distance between the normal color edge and the dashed ring. The segment SHALL retain its versioned fill, selection highlight and perimeter stroke continuously through the extension, with no stroke across the former edge.

#### Scenario: Selection at any wheel size
- **WHEN** a user selects one or more adjacent outer aromas on desktop or phone
- **THEN** each selected segment reaches radius 995 in the existing wheel coordinates, with the ordinary edge at 980 and the dashed ring at 965
- **AND** labels, dividers, unselected neighbors, inner rings and the fitted wheel stay in place

#### Scenario: Selection changes
- **WHEN** a pick leaves the active selection through removal, tapping its extended tip or switching infusions
- **THEN** its full sector immediately returns to the ordinary radius
- **AND** hover or focus alone does not extend an unselected sector

#### Scenario: Read-only review
- **WHEN** a saved or shared wheel displays selected aromas for the visible infusion filter
- **THEN** only those selected outer aromas extend and inspecting them does not edit the tasting
