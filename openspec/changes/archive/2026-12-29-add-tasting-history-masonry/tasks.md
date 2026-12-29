# Tasks

## 1. Confirm the shared design and placement contract

The existing album is available. History owns this work independently of the calendar and wheel projects.

- [x] 1.1 Verify the [selected B captures](design.md#context) and live story. Confirm reuse of RecordCard, ProfilePreview and the 16 px gap token before changing the view. Preserve existing component APIs.
- [x] 1.2 Add a typed placement helper and tests within the history feature. Cover empty and single results, equal heights, the 599/432 px pair, consecutive placements in one column, fractional sizes and the final height without a trailing gap.

## 2. Integrate the history album

After group 1, one owner edits HistoryAlbum, its styles and colocated examples. Coordinate shared page story edits with the calendar owner.

- [x] 2.1 Preserve the ordered keyed list. Implement responsive placement with batched measurements, cleanup, stable fallback and reset on result changes. Test transitions at 758 and 759 px, long translated content, unavailable artwork, empty results, retry and unmount.
- [x] 2.2 Add permanent typed History album and Pages / History examples using production components. Include the six-card fixture with 40 chips on Spring Mist, equal cards, repeated placements and phone layout. Document the story IDs in the Storybook guide.
- [x] 2.3 Use `npm run storybook` to compare against B at 1440 × 940 and 390 × 844 in English and Ukrainian. Check Czech, 320 px, rotation, font loading, focus and scrolling. Verify 16 px gaps, square minimums, complete chips and unobscured footers.

## 3. Verify and retire the prototype

Run after group 2. Serialize shared journey and board edits with other history changes. Cleanup depends on verified parity.

- [x] 3.1 Extend the history gateway journeys for uneven cards, Tab and Enter, touch, whole-card links, no popup, filtering and pagination below the tallest column. Check calendar behavior around 960 px and no extra data reads from reflow.
- [x] 3.2 From frontend run `npm run verify:architecture`, `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` with the disposable gateway. Review affected boards per the verification guide. Record owner, boundaries, readability, predictability, cohesion, coupling, TypeScript, effects, results and gaps.
- [x] 3.3 After successful comparison and checks, inspect references and local edits. Remove only `frontend/stories/HistoryTilesPrototype.stories.tsx` during Apply. Preserve shared fixtures and captures. Confirm the retired ID is absent, reopen the permanent stories, rerun `npm run verify:design` and record checkout, comparison, paths, story IDs and outcomes here.

## Apply evidence

- Baseline at `061058f9` includes the calendar, profile album and Sea of mist. The shared checkout also has unrelated vocabulary, wheel and application work. Verification copies use the baseline plus this change, including just the new story edits in the shared history stories file.
- History owns `HistoryAlbum`, reached from `HistoryResults`. Reused the ordered timeline props, stable tasting IDs, RecordCard, ProfilePreview and the 16 px gap token. No change to requests, data, card controls, filters or calendar.
- **Readability and cohesion.** The pure placement function only computes column and top offset. The hook reads all card sizes before applying positions, leaving the design system and page alone. CSS Grid reserves the deepest edge automatically from the largest top margin plus card height. This avoids a separate height write. Tested empty and single results, ties, uneven, fractional and repeated placements.
- **Predictability and coupling.** The keyed DOM stays in timeline order. The typed grid ref scopes measurements to the current card elements. Only the two-column container query applies the measured slots and margins. Ordinary grid flow handles the server, missing measurements and narrower views. There is no dependency on the calendar breakpoint.
- **Effects.** A stress check that repeatedly changed the tallest card revealed resize feedback. Observing only card border boxes and coalescing changes into an animation frame fixed the warning. Cleanup cancels queued work, disconnects and removes layout properties on replacement or unmount. Checked 320, 490, 758, 759 and 880 px in Czech with focus retained and the actual album bottom equal to the deepest card edge.
- **Parity.** Reopened `pages-prototypes-history-tiles--b` on Storybook 6047. All four original captures matched byte for byte before integration. The production page includes the shell, filter and archive controls omitted from the prototype. All 24 relative card positions, sizes and link targets matched B at 1440 × 940 and 390 × 844 in English and Ukrainian. The 599 px first card leaves the third at 448 px on the right, followed by the fourth at 615 px on the left.
- **Gateway.** Added a 21-result journey on the disposable gateway at 8457. The test checks filtering, pagination, Tab, Enter, focus through 959/960 px and phone rotation, touch navigation, no popup and no wheel or detail reads on resize. It passed alone and within the suite. Of 174 gateway cases, 171 passed initially. Two unrelated administration tests needed the missing browser-admin test fixture and one offline save check timed out. Provisioned the standard fixture and reran exactly those three successfully. Matched the retry identities against all 174 cases and the required inventory with no omissions.
- **Verification before retirement.** The isolated checkout passed `npm run verify:frontend` including architecture, formatting, lint, types, production build and continuity. `npm run verify:design` passed 783 unit cases, 809 Storybook tests and 19 visual boards including desktop and phone history, the comparison, filters and empty results. No baseline changes. Compared both verification copies with the working changes. Only unrelated ongoing wheel vocabulary edits differ in the shared history story.
- **Retirement.** Checked dependencies, references, file contents and local ownership. Removed only `frontend/stories/HistoryTilesPrototype.stories.tsx` during Apply. Kept all four approved captures, the shared fixture and the permanent examples `organisms-history-album--square-masonry` and `pages-history--square-masonry`.
- **Final checks.** Confirmed the live index no longer contains `pages-prototypes-history-tiles--b`. Reopened both permanent stories. The post-cleanup isolated run passed all 783 unit cases, 809 catalog tests, 19 boards and 174 gateway journeys in full without retries. Disposed the gateway and test volume. Main advanced to `c14e960f` during verification. Rechecked the shared checkout with TypeScript, all 69 focused history cases and the live page comparison. All passed with the same dimensions and destinations. The full suites cover the isolated masonry change at the baseline above.
