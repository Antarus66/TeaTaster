# Proposal

## Why

The app couples Next.js 12, React 17 and TypeScript 4.5 to a Node 16 container. We need a tested baseline before introducing a second runtime.

## What Changes

- Upgrade the supported frontend toolchain and lock dependencies.
- Exercise the real Pages Router, OAuth controls, translations and interactive chart in a production build.
- Add repeatable component and browser regression checks.

## Capabilities

### New Capabilities

- `frontend-compatibility` — Browser behavior and production build compatibility across framework upgrades.

### Modified Capabilities

None.

## Impact

Root package files, Dockerfile, Next configuration, dev previews, pages and chart dependencies.

First change in the [roadmap](../../../roadmap.md). See the [architecture](../../../architecture.md).
