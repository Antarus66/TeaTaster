# Tasks

## 1. Baseline

- [ ] 1.1 Add component and Playwright scripts and document their invocation. Run them on the current app with a controlled session fixture.
- [ ] 1.2 Capture both locales, guest and profile controls, chart zoom, leaf selection and removal in passing regression tests.

## 2. Runtime upgrade

- [ ] 2.1 Select compatible stable versions, update Node images and lockfile, and verify a clean npm ci and production build.
- [ ] 2.2 Migrate standalone output, lint and type settings. Verify a non-mutating lint run, type check and standalone container startup.
- [ ] 2.3 Adapt client-only chart and preview dependencies as needed. Run production browser tests on desktop and narrow viewports and verify one chart after repeated resizes.
