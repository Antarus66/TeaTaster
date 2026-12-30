# Spec Delta

## ADDED Requirements

### Requirement: Sharp Ink rim rotation for Cloudy Mountains

Cloudy Mountains Taste evolution 3D SHALL retain its resting detail throughout orbit, tilt, zoom and lift. Each populated cloud SHALL have rounded volume, a continuous dark ink outline and blue-green shading. The illustration MUST follow only upward-facing upper surfaces and fade toward the horizon. Side walls and undersides MUST remain free of illustration from every viewpoint.

#### Scenario: Hold and release a rotation
- **WHEN** a viewer drags a populated tower by mouse or touch through several angles and pauses before releasing
- **THEN** the orientation follows the gesture with sharp contours and stable surface detail throughout the drag
- **AND** at the same pose and zoom, release produces no resolution change, sharpening pass or accidental point selection

#### Scenario: Tilt past the painted tops
- **WHEN** a viewer tilts from above toward a grazing angle
- **THEN** the crest stays attached to its cloud, is occluded by nearer lobes and fades smoothly near the horizon
- **AND** visible side walls and lower surfaces show only shading and the contour, even while part of the top is visible
- **AND** a view directly from the side or below shows no picture

#### Scenario: Inspect a pinned tasting
- **WHEN** a live taster, owner or authorized visitor rotates by keyboard, zooms, resets or changes selection
- **THEN** the same measured points, gaps, traces, labels, leaders and inspection targets remain aligned with the pinned drawing and level heights
- **AND** access, stored observations, the full wheel and the 2D plan remain unchanged

#### Scenario: Recover after 3D drawing fails
- **WHEN** drawing fails during orbit
- **THEN** the localized retry action, table and independent 2D view remain available
- **AND** successful retry restores the current tasting with the same sharpness and placement rules
