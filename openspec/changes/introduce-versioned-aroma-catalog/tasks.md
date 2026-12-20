# Tasks

## 1. Catalog data

- [x] 1.1 Migrate nodes, immutable snapshots and head. Test unique identities, protected snapshots, valid parent types and cycle rejection.
- [x] 1.2 Implement and document idempotent seed import from frozen schema and locale inputs. Run twice and compare all 146 named nodes, sibling order, colors and both labels.

## 2. Publication

- [x] 2.1 Implement transactional publication with expected head revision. Test rollback and conflicting updates with separate PostgreSQL connections.
- [x] 2.2 Add administrator operations for bilingual create, rename, reparent, reorder, color, retire and restore. Verify one version per successful edit and denied member access.

## 3. Wheel consumers

- [ ] 3.1 Expose current and version-specific reads with schema examples. Test historical retrieval after moves, translation edits and nested retirement.
- [ ] 3.2 Adapt AromaTree, chart and chips to stable IDs and snapshot labels. Run browser checks for both languages, zoom at added depths and stable identity across reloads.
