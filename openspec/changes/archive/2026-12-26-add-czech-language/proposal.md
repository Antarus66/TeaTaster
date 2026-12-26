# Proposal

## Why

Czech speakers should be able to taste, resume a draft and read a shared result in their language. A translation of today's interface alone would leave earlier tastings in English or give an aroma a name it acquired after the tasting.

## What Changes

- Adopt the selected Storybook design [B · Native names](http://127.0.0.1:6025/?path=/story/pages-prototypes-czech-language--b), `pages-prototypes-czech-language--b` revision 1. The existing globe opens English, Українська and Čeština in that order. A check identifies the active language. Use the same picker in the application and on public results.
- Add Czech interface copy, accessible names, errors, profile views, date formatting, plural forms and sorting. Store `cs` alongside existing `en` and `ua` preferences. Keep English as the default. Keep user text, tea type records and URLs unchanged.
- Translate all 170 named nodes in the standard wheel, including categories and the two inner rings. Publish all configured languages together in each new version. Use one language registry per application and keep the feature code independent of the number of languages.
- Check each Czech translation in the context of preparing and tasting tea. Review the intended sense of each wheel entry and the complete phrases a taster sees or hears. Resolve ambiguous meanings with the catalog owner. The owner accepted a documented AI walkthrough in Czech for task 5.7 and kept deployment approval separate.
- Preserve original snapshots. As selected during Explore, supply a separate reviewed Czech mapping **for each previously bilingual version**, including retired and renamed nodes. Use it for history, detail, public links and previously saved drafts. Enable Czech only after historical coverage has been verified.
- Supply local fonts for Czech characters, permanent production stories, keyboard and touch checks and regression coverage for all three languages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-compatibility` adds Czech selection, preference recovery and localized interaction across the app.
- `wheel-catalog` supplies complete Czech labels on new and previous versions while preserving their original data.
- `tasting-drafts` recovers Czech labels on the original wheel, including offline continuation.
- `tasting-history` returns the correct Czech choices for cards and filters across versions.
- `tasting-wheel` preserves historical label meaning, fitting and selection in Czech.
- `tasting-sharing` supplies Czech in the public response within the current privacy boundary.
- `design-tokens` extends the local heading and wheel fonts to Czech.
- `component-catalog` exposes the Czech preview and verified production examples.

## Impact

`frontend/src/shared/i18n` owns language resources and formatting. The design system supplies fonts and controls. The shell, wheel and tasting domains, history, tasting, review and sharing consume them. Storybook uses isolated instances of the same language configuration.

Django's `tea.features.wheels` owns catalog administration, the migration, review import and versioned label lookup. `tastings` and `sharing` use the lookup in existing reads. Wheel nodes and timeline choices gain an additive `cs` field. Existing clients retain English and Ukrainian, the same IDs and unchanged save requests. Review the intentional schema, seed, HTTP and model differences against the backend verification references.

**Parallel implementation.** No hard prerequisite change is known. Agree on the label contract first. Backend publication and frontend resources can then progress independently. Verify shared fonts, menu controls and formatters before integrating screens. Keep this one change because the picker needs both complete current copy and historical support.

- `enforce-frontend-architecture` owns moves and verification policy. Serialize edits to `LangControls`, i18n, story imports and tests on its current paths. This change owns localization there.
- `extend-selected-wheel-segments` owns sector geometry. Coordinate shared wheel stories and assertions while leaving geometry intact.
- `harden-production-deployment` owns production configuration and staging evidence. Coordinate migration rehearsal, `testing/deployment/application.py` and README edits. This change owns label data, import instructions and compatibility evidence.
