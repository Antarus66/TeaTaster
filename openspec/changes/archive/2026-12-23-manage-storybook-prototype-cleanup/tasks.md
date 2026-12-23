# Tasks

## 1. Selection and handoff

- [x] 1.1 Update openspec-design with explicit selection and scoped cleanup rules. In a disposable A/B/C example, confirm pending and read-only reviews preserve all options. Select B without requesting Propose and verify only B remains interactive at its original URL, shared data survives and rejected-only fixtures disappear.
- [x] 1.2 Update openspec-propose to capture the approved revision, story ID, paths, screenshots and behavior. Review a sample plan without a live link and confirm it describes the decision, orders shared components before screen work and includes permanent stories, verification and removal.

## 2. Completion and archive

- [x] 2.1 Update openspec-apply-change and openspec-parallel-apply with comparison, removal and post-cleanup checks. Walk through failed verification, missing local references and successful integration. Confirm only the integration owner removes the verified winner in parallel work and reports the final catalog checks.
- [x] 2.2 Update openspec-archive-change to check recorded paths, IDs and verification evidence before sync or move. Simulate a leftover with completed tasks and confirm it blocks archive while unrelated prototypes and non-UI changes pass.

## 3. Workflow verification

- [x] 3.1 Exercise the full sequence in a disposable workspace. Confirm three options become one and then zero, permanent stories and screenshots remain usable, retries preserve unrelated work and no live project prototype is changed. Run `openspec validate manage-storybook-prototype-cleanup --strict`.
