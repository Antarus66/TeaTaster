# Vocabulary upgrade evidence

The incoming local checkout was baa027371c0aba6451299448fba57f3e1f0b5188 with 344 dirty paths, including wheel services, admin, seeding, models, tastings, frontend registry, Storybook, deployment and verification. The pre-change source, full status and database dump are stored privately outside the worktree. No protected reference or unrelated source was reset.

The five prerequisites were complete in [the integrated wheel report](../2027-01-01-manage-named-wheels/integration.md). PostgreSQL restored the 0028_named_wheels backup into a disposable database. Inspection found eight TeaWheel and one TeaRoom assignment, 11 inline and nine shared publications, 81 picks and 13 supported assignment tuples in the registry. All eight named-wheel tests passed on an isolated test database.

Wheel callers include the catalog and family admins, translation review and seed commands, stock migration helpers, current and pinned readers, named assignments and publication. Tasting submission, history, sharing and portable export consume exact IDs. The historical upgrade probe and deployment role fixture query SQL directly. Preserve the protected reference files under testing/backend/reference and the original-client comparison.

The populated 0025 legacy branch, populated local 0028 copy and both fresh migration graph branches upgraded through 0029. The original 0018, 0020, 0026 and 0027 migration files remain unchanged. The 0026 caller loads its historical placement and membership models. An initial deterministic HTTP comparison caught an extra UUID allocation. Passing the original editor ID at construction restored the protected random sequence. The independent populated upgrade passed previous-client reads, replays, purges and restored read-only comparisons. The PostgreSQL role fixture passed provisioning, interrupted grants, reader isolation and runtime access. The first strict gateway report passed 393 cases, including all five consumer groups and 210 retired-route denials. Schema fingerprint d2172ae2152bd9b7706f8622bc4072e2234c002cbe8425f195dcf79ab6eb5da5.

## Review and verification

1. **Responsibility.** The wheels editor writes typed entries. The picking service reads the pinned root. VocabularyTests checks the foreign key and EditionTests checks historical rendering.
2. **Configuration.** Classification belongs to the seed-key policy in adapters. VocabularyTests covers five tastes, five textures, twelve character choices and an unknown mixed choice.
3. **Substitution.** CatalogAdmin keeps its projection and permission identifiers. The original-client upgrade and 181 historical HTTP requests check parity. The negative inventory tests reject identity, category-pick, translation, permission, publication and inactive-link changes.
4. **Consumer scope.** Current wheel reads retain the three-query assertion in EditionTests. The export and sharing contract cases check allowlists without leaking keys or classification.
5. **Application boundary.** The admin and translation commands call the same transaction services. AdminTests and Czech translation tests check stale revision and bad-input rollback.
6. **Single source.** The Pick foreign key targets SensoryDescriptor. The old Aroma permission resolves to a proxy. The migration and repeated stock seed preserve the same 341 IDs.
7. **Simplicity.** A SQL projection serves both legacy editors without a second writable node or marker table. The role rehearsal and rollback probe exercised the same view.

Both backend verification modes passed with zero findings and no legacy exceptions. The strict run included 115 harness tests, 418 Django tests, 33 tests without historical adapters, 27 schema operations and 181 historical requests. Both fresh graph starts and the separate populated upgrade passed. See [the two strict API runs](contract-evidence.md) and [shared frontend verification](../2027-01-01-deduplicate-sensory-descriptors/frontend-evidence.md).
