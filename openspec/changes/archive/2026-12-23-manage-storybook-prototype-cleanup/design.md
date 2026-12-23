# Design

## Context

Storybook options can share a single story module, local artwork and fixtures. Explore can edit isolated prototypes. Propose can write planning artifacts only. See proposal.md for the motivation.

## Goals / Non-Goals

Keep one interactive reference per approved decision through verification. Preserve a durable record after cleanup. Exclude unrelated prototypes, production stories, shared assets and user edits. Leave the generic prototype skill and branch workflow untouched.

## Decisions

1. **Design owns selection cleanup.** Waiting for Propose leaves rejected variants behind when exploration ends early. Until the user explicitly selects the current rendered revision, retain all candidates, including during hybrid review. On selection, echo the ID, revision, defining behavior and owned paths. Remove rejected exports, unused branches and exclusively used helpers or fixtures. Preserve the selected export and title so its link stays stable. Reopen it and check the interaction and Storybook index. Respect read-only requests and report any outstanding cleanup.
2. **Propose owns the record.** A temporary URL alone expires. Include the ID and behavior in proposal.md. Require design.md for these UI changes, with relative links to change-local phone and desktop screenshots, responsive and interaction details, and prototype paths for cleanup. Include shared design system work before screen work, permanent stories, comparison, cleanup and final checks in tasks.md. Keep prototype edits in Design or Apply.
3. **Apply owns removal.** Rebuild using production components without promoting mockup code. Verify permanent stories against the winner at phone and desktop sizes in English and Ukrainian, exercise key states, run applicable browser journeys and npm run verify:design from frontend/. Keep the reference on failure. After success remove only its temporary code and exclusive files. Recheck the catalog, permanent stories and design verification before marking cleanup complete. For parallel work the integration owner performs this once where the original prototype is available. An empty worker checkout cannot prove cleanup.
4. **Archive checks before sync or move.** A checked box alone can hide leftovers. Check recorded paths and story IDs against the relevant checkout and require verification evidence. If remnants or unresolved ownership remain, report them and return to Apply before archiving. Keep screenshots and permanent stories. Skip this check for unrelated changes.

## Risks / Trade-offs

- Shared files or concurrent edits → Inspect references and changes before removal. Preserve ambiguous content and report the exact blocker. Never delete by filename pattern.
- Missing winner before comparison → Recover the approved revision or obtain a fresh selection if it cannot be reproduced. On retries after documented successful removal, verify the recorded outcome without recreating the mockup.
- Skill instructions rely on the agent following them → Exercise the workflow in a disposable example. Direct CLI use remains outside enforcement.
