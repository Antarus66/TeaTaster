# Spec Delta

## ADDED Requirements

### Requirement: Czech public result isolation
A public result SHALL carry the reviewed Czech labels of its own historical wheel alongside the original English and Ukrainian labels. Switching languages SHALL use that result alone and preserve the public field restrictions and note consent.

#### Scenario: Anonymous historical result
- **WHEN** a signed-out visitor opens a link issued before Czech support and selects Čeština
- **THEN** the public wheel exposes only its existing revision and root, with `cs` added to each named node
- **AND** the visitor sees the same historical Czech names, values, colors and selected infusion as in the corresponding private review
- **AND** the page makes no separate translation, session, draft, private detail or wheel request and receives no review metadata, owner identifiers or private wheel version ID
- **AND** unshared notes remain absent and any shared notes remain verbatim

#### Scenario: Language control across access changes
- **WHEN** a public result is loading, unavailable or revalidated after revocation while Czech is selected
- **THEN** the same language picker and Czech status remain available without member controls
- **AND** invalid access leaves no tasting or translations from the previously visible result on the page
