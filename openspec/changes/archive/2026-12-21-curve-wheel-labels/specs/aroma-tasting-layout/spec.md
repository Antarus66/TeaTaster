## MODIFIED Requirements

### Requirement: Printed wheel overview
The tasting screen SHALL reproduce the face of the card in `examples/tea-room-aroma-wheel-uk.jpg` as a true circle with the same clockwise order, muted sector colors, hairline dividers, uppercase lettering with radial outer aromas and character words, curved family, subgroup and taste or texture labels, narrow family band, two inner descriptor rings, blush left semicircle and central framed Tea Room teapot.

#### Scenario: Ukrainian overview
- **WHEN** a taster opens the Ukrainian wheel
- **THEN** berries begin at twelve o’clock, flowers end at six, sweets finish at twelve, and all 120 aromas appear once in the outer band of 14 families
- **AND** the inner rings show all 10 taste and texture words and 12 character words in the positions shown on the card

#### Scenario: Nested and direct choices
- **WHEN** the overview shows sweets
- **THEN** caramel, coffee and dark chocolate are directly selectable at the same radial depth and the sugar and cocoa subgroup captions span their respective leaves

#### Scenario: Family hierarchy
- **WHEN** a taster views the wheel in English or Ukrainian
- **THEN** top-level family names use regular weight and appear larger than subgroup and taste labels while remaining centered inside the existing family band
- **AND** each subgroup follows its own band above its leaves and the radial words retain their existing orientation and size
