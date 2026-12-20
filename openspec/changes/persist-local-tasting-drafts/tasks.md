# Tasks

## 1. Draft persistence

- [x] 1.1 Implement the versioned local envelope and plain tree serializer. Test reload, corrupt records, unavailable storage and quota failures.
- [x] 1.2 Implement revision checks and guarded replacement. Simulate competing tabs and assert stale edits never overwrite newer work.

## 2. Lifecycle

- [x] 2.1 Wire Start, direct navigation, automatic resume and explicit replacement. Verify timestamps and wheel IDs through refresh, discard and failed initialization.
- [x] 2.2 Handle guest claim, conflicting drafts, logout and return. Test cancelled OAuth and two accounts in the same browser without exposing another draft.
- [ ] 2.3 Document storage limits and exercise network disconnection in Playwright. Confirm local edits survive reconnection without a tasting write.
