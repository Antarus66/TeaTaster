## Context

The smoke test checks startup and a guest tasting. Unit suites check behavior outside that journey.

## Goals / Non-Goals

Require fast unit feedback before merge. Keep the existing branch protection and protected push workflow.

## Decisions

Run three independent jobs on pull requests and merge groups. Use `npm test` for frontend units.
Use the existing Python discovery command for backend harness units. The harness units need no Django service.
Keep the existing required status names. Make Tea Taster CI accept only success from all three jobs.

## Risks / Trade-offs

Dependency setup can affect the total run time. Separate jobs let GitHub run setup and tests in parallel.
