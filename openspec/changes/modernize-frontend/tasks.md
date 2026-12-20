# Tasks

## 1. Baseline

- [x] 1.1 Add component and Playwright scripts and document their invocation. Run them on the current app with a controlled session fixture.
- [x] 1.2 Capture both locales, guest and profile controls, chart zoom, leaf selection and removal in passing regression tests.

## 2. Runtime upgrade

- [x] 2.1 Select compatible stable versions, update Node images and lockfile, and verify a clean npm ci and production build.
- [x] 2.2 Migrate standalone output, lint and type settings. Verify a non-mutating lint run, type check and standalone container startup.
- [x] 2.3 Adapt client-only chart and preview dependencies as needed. Run production browser tests on desktop and narrow viewports and verify one chart after repeated resizes.

## 3. Language preferences

- [x] 3.1 Localize all application actions and accessible button names in English and Ukrainian, remember the selected language in the browser, and test reload, fallback and switching across private and shared pages.
