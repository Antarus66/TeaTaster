# Tasks

## 1. History queries

- [ ] 1.1 Add deletion state, owner/time and membership indexes and schema for paginated queries. Test deterministic newest-first results and owner isolation.
- [ ] 1.2 Implement the six combinable filters and owned historical aroma choices. Test retired aromas, repeated occurrences, local date boundaries and empty results.

## 2. Owner actions

- [ ] 2.1 Replace the home placeholder with timeline, filters and detail links. Browser-test guest entry and authenticated navigation, metadata edits and clearing filters.
- [ ] 2.2 Connect Taste again to guarded Start. Verify a fresh timestamp, latest wheel, empty observations, tea preselection and archived-tea behavior.

## 3. Trash

- [ ] 3.1 Implement scoped trash, restore and permanent purge with cascade rules. Test concurrent restoration, protected references and another owner's records.
- [ ] 3.2 Build trash and confirmation UI. Exercise cancel, restore and confirmed emptying in a browser and verify the resulting timeline.
