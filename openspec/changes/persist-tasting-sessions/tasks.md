# Tasks

## 1. Session storage

- [x] 1.1 Migrate tastings, groups, measurements and picks. Register admin inspection and verify constraints against duplicate occurrences and invalid group numbers.
- [x] 1.2 Implement strict mode-specific serializers for tea, rating, measurements and pinned leaf eligibility. Test empty, mixed, unassigned, retired and foreign selections.
- [ ] 1.3 Implement owner-scoped atomic create with idempotent retries and inline tea creation. Test concurrent double submission, rollback and differing payload conflicts on PostgreSQL.
- [ ] 1.4 Add owner detail and metadata-only PATCH with schema examples. Test timestamp and observation protection, private access, and propagation of edited tea details.

## 2. Save flow

- [ ] 2.1 Route guest Save through authentication and reuse the tea form or active tea picker. Browser-test cancellation after login and archived tea conflicts.
- [ ] 2.2 Add optional stars, notes and mode-specific parameter fields to Save. Component-test local restoration and inspect payloads for exclusion of hidden values.
- [ ] 2.3 Wire submission, failure recovery and matched draft clearing. Simulate a lost response and verify one session and one inline tea after retry.
