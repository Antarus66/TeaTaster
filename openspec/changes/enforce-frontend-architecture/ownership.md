# Frontend ownership at 399c05d

Paths start at `frontend/`. The first table maps the 275 files at `e902b86`
and the draft replay test from the first phase. For a split file, the table
identifies the primary destination. The second table lists each additional
file by owner. Static assets under `public/` and reference images stay in place.

## Changes in responsibility

- The session provider delegates HTTP requests to `shared/http`. Account owns identity and sign-in.
- History owns purge batches. The list reader in `shared/http` owns cursor checks.
- The collection route delegates the library, reads and writes to tea collection.
- Draft storage stays with tasting. Selection and measurement rules are pure models.
  Domain modules contain the contracts for tea, the wheel, tasting and profiles.
- The new tasting route delegates rendering to LiveWorkspace. Its services own the save protocol.
- The owner route supplies callbacks to PrivateReview. The share route loads SharedResult.
  The shell connects draft preferences and grant requests to PrivacyDrawer.
- Home moves to the shell. Routes load screen entries separately from the shared providers.
- The former Atoms, Molecules, layout and compound control files split into named visual folders.
  ProfilePanel separates Infusions, Table and useReveal. ProfileScene delegates canvas effects to useStage.
- The old aroma list stylesheet had no importer at the base revision. Removing it leaves the rendered selection tray unchanged.

## Original files

| Original | Primary destination |
| --- | --- |
| `.dockerignore` | `.dockerignore` |
| `.storybook/catalog.spec.mjs` | `.storybook/catalog.spec.mjs` |
| `.storybook/coverage.mjs` | `.storybook/coverage.mjs` |
| `.storybook/main.ts` | `.storybook/main.ts` |
| `.storybook/playwright.config.mjs` | `.storybook/playwright.config.mjs` |
| `.storybook/preview.tsx` | `.storybook/preview.tsx` |
| `.storybook/profile-catalog.spec.mjs` | `.storybook/profile/profile-catalog.spec.mjs` |
| `.storybook/profile-controls.spec.mjs` | `.storybook/profile/profile-controls.spec.mjs` |
| `.storybook/profile-panel.spec.mjs` | `.storybook/profile/profile-panel.spec.mjs` |
| `.storybook/profile-scene.spec.mjs` | `.storybook/profile/profile-scene.spec.mjs` |
| `.storybook/profile-workspace.spec.mjs` | `.storybook/profile/profile-workspace.spec.mjs` |
| `.storybook/static.mjs` | `.storybook/static.mjs` |
| `.storybook/storybook.lock` | `.storybook/storybook.lock` |
| `.storybook/typography.spec.mjs` | `.storybook/typography.spec.mjs` |
| `AGENTS.md` | `AGENTS.md` |
| `Dockerfile` | `Dockerfile` |
| `INTEGRATION.md` | `INTEGRATION.md` |
| `aroma-schema.json` | `aroma-schema.json` |
| `browser/app.spec.js` | `browser/account/app.spec.js` |
| `browser/auth.spec.js` | `browser/account/auth.spec.js` |
| `browser/collection.spec.js` | `browser/history/collection.spec.js` |
| `browser/docs.spec.js` | `browser/visual/docs.spec.js` |
| `browser/drafts.spec.js` | `browser/account/drafts.spec.js` |
| `browser/filters.js` | `browser/history/filters.js` |
| `browser/fixture.js` | `browser/shared/fixture.js` |
| `browser/history.spec.js` | `browser/history/history.spec.js` |
| `browser/historyFilters.spec.js` | `browser/history/historyFilters.spec.js` |
| `browser/intensity.spec.js` | `browser/tasting/intensity.spec.js` |
| `browser/language.spec.js` | `browser/account/language.spec.js` |
| `browser/login.js` | `browser/shared/login.js` |
| `browser/phone.spec.js` | `browser/visual/phone.spec.js` |
| `browser/print.spec.js` | `browser/visual/print.spec.js` |
| `browser/privateLists.spec.js` | `browser/history/privateLists.spec.js` |
| `browser/profile-live.spec.js` | `browser/profile/profile-live.spec.js` |
| `browser/profile-parity.spec.js` | `browser/profile/profile-parity.spec.js` |
| `browser/profile-review.spec.js` | `browser/profile/profile-review.spec.js` |
| `browser/publication.spec.js` | `browser/tasting/publication.spec.js` |
| `browser/responsive.spec.js` | `browser/visual/responsive.spec.js` |
| `browser/review.spec.js` | `browser/history/review.spec.js` |
| `browser/save.spec.js` | `browser/tasting/save.spec.js` |
| `browser/share.spec.js` | `browser/history/share.spec.js` |
| `browser/tokens.spec.js` | `browser/visual/tokens.spec.js` |
| `browser/tracking.spec.js` | `browser/tasting/tracking.spec.js` |
| `browser/wheelPaper.js` | `browser/shared/wheelPaper.js` |
| `components/AssignInfusions.module.css` | `src/features/tasting/components/AssignInfusions/AssignInfusions.module.css` |
| `components/AssignInfusions.tsx` | `src/features/tasting/components/AssignInfusions/AssignInfusions.tsx` |
| `components/Counter.tsx` | `src/features/tasting/components/Counter/Counter.tsx` |
| `components/Drafts.tsx` | `src/features/tasting/hooks/Drafts.tsx` |
| `components/History.module.css` | `src/features/history/components/history.module.css` |
| `components/HistoryFilters.module.css` | `src/features/history/components/HistoryFilters/HistoryFilters.module.css` |
| `components/HistoryFilters.stories.tsx` | `src/features/history/components/HistoryFilters/HistoryFilters.stories.tsx` |
| `components/HistoryFilters.tsx` | `src/features/history/components/HistoryFilters/HistoryFilters.tsx` |
| `components/HistoryResults.tsx` | `src/features/history/components/HistoryResults/HistoryResults.tsx` |
| `components/Layout.tsx` | `src/shell/components/Layout/Layout.tsx` |
| `components/MemberHeading.tsx` | `src/features/history/components/MemberHeading/MemberHeading.tsx` |
| `components/Metadata.tsx` | `src/design-system/organisms/MetadataForm/MetadataForm.tsx` |
| `components/OwnerReview.tsx` | `src/features/review/components/OwnerReview/OwnerReview.tsx` |
| `components/Phone.module.css` | `src/design-system/styles/phone.module.css` |
| `components/Privacy.tsx` | `src/shell/components/Privacy/Privacy.tsx` |
| `components/Result.tsx` | `src/design-system/organisms/Result/Result.tsx` |
| `components/Review.module.css` | `src/design-system/styles/review.module.css` |
| `components/ReviewWheel.tsx` | `src/design-system/organisms/ReviewWheel/ReviewWheel.tsx` |
| `components/Save.tsx` | `src/features/tasting/components/Save/Save.tsx` |
| `components/SignIn.module.css` | `src/features/tasting/components/LiveWorkspace/signIn.module.css` |
| `components/SignIn.tsx` | `src/features/account/components/SignInOptions/SignInOptions.tsx` |
| `components/TastingBin.tsx` | `src/features/history/components/TastingBin/TastingBin.tsx` |
| `components/TeaForm.tsx` | `src/design-system/organisms/TeaForm/TeaForm.tsx` |
| `components/Timeline.tsx` | `src/features/history/components/Timeline/Timeline.tsx` |
| `components/Tracking.tsx` | `src/features/tasting/components/Tracking/Tracking.tsx` |
| `components/degustation/aroma-circle/AromaCircle.module.css` | `src/design-system/organisms/AromaCircle/AromaCircle.module.css` |
| `components/degustation/aroma-circle/AromaCircle.tsx` | `src/design-system/organisms/AromaCircle/AromaCircle.tsx` |
| `components/degustation/aroma-circle/labels.ts` | `src/design-system/organisms/AromaCircle/labels.ts` |
| `components/degustation/aroma-circle/useIntensity.tsx` | `src/design-system/organisms/AromaCircle/useIntensity.tsx` |
| `components/degustation/aroma-list/AromaList.module.css` | Removed unused stylesheet |
| `components/degustation/aroma-list/AromaList.tsx` | `src/features/tasting/components/AromaList/AromaList.tsx` |
| `components/header/Header.tsx` | `src/shell/components/Header/Header.tsx` |
| `components/header/LangControls.tsx` | `src/shell/components/LangControls/LangControls.tsx` |
| `components/header/auth/LoginControls.tsx` | `src/features/account/components/LoginControls/LoginControls.tsx` |
| `components/header/auth/ProfileCard.module.css` | `src/features/account/components/ProfileCard/ProfileCard.module.css` |
| `components/header/auth/ProfileCard.tsx` | `src/features/account/components/ProfileCard/ProfileCard.tsx` |
| `components/header/auth/ProfileMenu.tsx` | `src/features/account/components/ProfileMenu/ProfileMenu.tsx` |
| `components/header/auth/User.ts` | `src/features/account/types/User.ts` |
| `components/historyFilterModel.ts` | `src/features/history/models/historyFilters.ts` |
| `components/profile/panel/Panel.module.css` | `src/design-system/organisms/ProfilePanel/ProfilePanel.module.css` |
| `components/profile/panel/Rows.tsx` | `src/design-system/organisms/ProfilePanel/useReveal.ts` |
| `components/profile/panel/index.tsx` | `src/design-system/organisms/ProfilePanel/ProfilePanel.tsx` |
| `components/profile/scene/annotations.ts` | `src/design-system/profile/projection/annotations.ts` |
| `components/profile/scene/index.tsx` | `src/design-system/organisms/ProfileScene/ProfileScene.tsx` |
| `components/profile/scene/paint.ts` | `src/design-system/profile/projection/paint.ts` |
| `components/profile/scene/projection.ts` | `src/design-system/profile/projection/projection.ts` |
| `components/profile/scene/scene.module.css` | `src/design-system/organisms/ProfileScene/ProfileScene.module.css` |
| `components/profile/scene/useMotion.ts` | `src/design-system/organisms/ProfileScene/useMotion.ts` |
| `components/profile/workspace/header.tsx` | `src/design-system/profile/header.tsx` |
| `components/profile/workspace/index.tsx` | `src/design-system/organisms/ProfileWorkspace/ProfileWorkspace.tsx` |
| `components/profile/workspace/layout.ts` | `src/design-system/organisms/ProfileWorkspace/layout.ts` |
| `components/profile/workspace/workspace.module.css` | `src/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css` |
| `components/session.tsx` | `src/features/account/hooks/session.tsx` |
| `components/useSquare.ts` | `src/shared/hooks/useSquare.ts` |
| `design-system/ArcLabel.stories.tsx` | `src/design-system/molecules/selections/ArcLabel/ArcLabel.stories.tsx` |
| `design-system/ArcLabel.tsx` | `src/design-system/molecules/selections/ArcLabel/ArcLabel.tsx` |
| `design-system/Components.md` | `src/design-system/Components.md` |
| `design-system/DocumentTheme.tsx` | `src/design-system/theme/DocumentTheme.tsx` |
| `design-system/IntensitySlider.module.css` | `src/design-system/molecules/selections/IntensitySlider/IntensitySlider.module.css` |
| `design-system/IntensitySlider.tsx` | `src/design-system/molecules/selections/IntensitySlider/IntensitySlider.tsx` |
| `design-system/Landscape.module.css` | `src/design-system/molecules/feedback/Landscape/Landscape.module.css` |
| `design-system/Landscape.stories.tsx` | `src/design-system/molecules/feedback/Landscape/Landscape.stories.tsx` |
| `design-system/Landscape.tsx` | `src/design-system/molecules/feedback/Landscape/Landscape.tsx` |
| `design-system/PaperDialog.module.css` | `src/design-system/molecules/feedback/PaperDialog/PaperDialog.module.css` |
| `design-system/PaperDialog.stories.tsx` | `src/design-system/molecules/feedback/PaperDialog/PaperDialog.stories.tsx` |
| `design-system/PaperDialog.tsx` | `src/design-system/molecules/feedback/PaperDialog/PaperDialog.tsx` |
| `design-system/ProfileControls.module.css` | `src/design-system/styles/profileControls.module.css` |
| `design-system/ProfileControls.tsx` | `src/design-system/molecules/navigation/CameraControls/CameraControls.tsx` |
| `design-system/ProviderActions.module.css` | `src/design-system/molecules/forms/ProviderActions/ProviderActions.module.css` |
| `design-system/ProviderActions.stories.tsx` | `src/design-system/molecules/forms/ProviderActions/ProviderActions.stories.tsx` |
| `design-system/ProviderActions.tsx` | `src/design-system/molecules/forms/ProviderActions/ProviderActions.tsx` |
| `design-system/ReviewControls.module.css` | `src/design-system/styles/reviewControls.module.css` |
| `design-system/ReviewControls.tsx` | `src/design-system/molecules/records/ReviewRow/ReviewRow.tsx` |
| `design-system/Scroll.module.css` | `src/design-system/styles/scroll.module.css` |
| `design-system/Scroll.stories.tsx` | `stories/catalog/Scroll.stories.tsx` |
| `design-system/ScrollPanel.module.css` | `src/design-system/molecules/scroll/ScrollPanel/ScrollPanel.module.css` |
| `design-system/ScrollPanel.stories.tsx` | `src/design-system/molecules/scroll/ScrollPanel/ScrollPanel.stories.tsx` |
| `design-system/ScrollPanel.tsx` | `src/design-system/molecules/scroll/ScrollToolbar/ScrollToolbar.tsx` |
| `design-system/StatusMessage.module.css` | `src/design-system/molecules/feedback/StatusMessage/StatusMessage.module.css` |
| `design-system/StatusMessage.tsx` | `src/design-system/molecules/feedback/StatusMessage/StatusMessage.tsx` |
| `design-system/Tabs.tsx` | `src/design-system/molecules/navigation/TabPanel/TabPanel.tsx` |
| `design-system/atoms.tsx` | `src/design-system/elements/content/Chip/Chip.tsx` |
| `design-system/components.module.css` | `src/design-system/styles/components.module.css` |
| `design-system/contracts.ts` | `src/design-system/contracts.ts` |
| `design-system/index.ts` | `src/design-system/index.ts` |
| `design-system/layout.tsx` | `src/design-system/templates/WorkspaceLayout/WorkspaceLayout.tsx` |
| `design-system/molecules.tsx` | `src/design-system/molecules/feedback/Alert/Alert.tsx` |
| `design-system/overlays.tsx` | `src/design-system/overlays.tsx` |
| `design-system/paper/DeepGrain.module.css` | `src/design-system/assets/paper/deepGrain.module.css` |
| `design-system/paper/README.md` | `src/design-system/assets/paper/README.md` |
| `design-system/paper/bamboo.svg` | `src/design-system/assets/paper/bamboo.svg` |
| `design-system/paper/bridge.svg` | `src/design-system/assets/paper/bridge.svg` |
| `design-system/paper/divider.svg` | `src/design-system/assets/paper/divider.svg` |
| `design-system/paper/hills.svg` | `src/design-system/assets/paper/hills.svg` |
| `design-system/paper/page.css` | `src/design-system/assets/paper/page.css` |
| `design-system/paper/pagoda.svg` | `src/design-system/assets/paper/pagoda.svg` |
| `design-system/paper/pine.svg` | `src/design-system/assets/paper/pine.svg` |
| `design-system/paper/plum.svg` | `src/design-system/assets/paper/plum.svg` |
| `design-system/paper/sail.svg` | `src/design-system/assets/paper/sail.svg` |
| `design-system/paper/terraces.svg` | `src/design-system/assets/paper/terraces.svg` |
| `design-system/paper/valley.svg` | `src/design-system/assets/paper/valley.svg` |
| `design-system/paper/village.svg` | `src/design-system/assets/paper/village.svg` |
| `design-system/paper/weave.svg` | `src/design-system/assets/paper/weave.svg` |
| `design-system/theme.tsx` | `src/design-system/theme/theme.tsx` |
| `design-system/tokens/README.md` | `src/design-system/tokens/README.md` |
| `design-system/tokens/fonts/README.md` | `src/design-system/tokens/fonts/README.md` |
| `design-system/tokens/fonts/fonts.css` | `src/design-system/tokens/fonts/fonts.css` |
| `design-system/tokens/fonts/lora-LICENSE.txt` | `src/design-system/tokens/fonts/lora-LICENSE.txt` |
| `design-system/tokens/fonts/lora-cyrillic-500-normal.woff2` | `src/design-system/tokens/fonts/lora-cyrillic-500-normal.woff2` |
| `design-system/tokens/fonts/lora-latin-500-normal.woff2` | `src/design-system/tokens/fonts/lora-latin-500-normal.woff2` |
| `design-system/tokens/fonts/shippori-mincho-LICENSE.txt` | `src/design-system/tokens/fonts/shippori-mincho-LICENSE.txt` |
| `design-system/tokens/fonts/shippori-mincho-latin-500-normal.woff2` | `src/design-system/tokens/fonts/shippori-mincho-latin-500-normal.woff2` |
| `design-system/tokens/fonts/shippori-mincho-latin-700-normal.woff2` | `src/design-system/tokens/fonts/shippori-mincho-latin-700-normal.woff2` |
| `design-system/tokens/fonts/source-sans-3-LICENSE.txt` | `src/design-system/tokens/fonts/source-sans-3-LICENSE.txt` |
| `design-system/tokens/fonts/source-sans-3-cyrillic-wght-normal.woff2` | `src/design-system/tokens/fonts/source-sans-3-cyrillic-wght-normal.woff2` |
| `design-system/tokens/fonts/source-sans-3-latin-wght-normal.woff2` | `src/design-system/tokens/fonts/source-sans-3-latin-wght-normal.woff2` |
| `design-system/tokens/generate.mjs` | `src/design-system/tokens/generate.mjs` |
| `design-system/tokens/index.ts` | `src/design-system/tokens/index.ts` |
| `design-system/tokens/tokens.css` | `src/design-system/tokens/tokens.css` |
| `eslint.config.mjs` | `eslint.config.mjs` |
| `i18n/format.ts` | `src/shared/i18n/format.ts` |
| `i18n/i18n.ts` | `src/shared/i18n/i18n.ts` |
| `i18n/intensity.ts` | `src/design-system/labels/intensity.ts` |
| `i18n/locales/en.json` | `src/shared/i18n/locales/en.json` |
| `i18n/locales/ua.json` | `src/shared/i18n/locales/ua.json` |
| `i18n/profile.ts` | `src/design-system/labels/profile.ts` |
| `models/aroma/AromaTree.ts` | `src/domain/wheel/AromaTree.ts` |
| `models/aroma/RawAromaTree.ts` | `src/domain/wheel/RawAromaTree.ts` |
| `models/aroma/layout.ts` | `src/domain/wheel/layout.ts` |
| `models/drafts.ts` | `src/features/tasting/services/drafts.ts` |
| `models/groups.ts` | `src/domain/tasting/groups.ts` |
| `models/phone.ts` | `src/features/tasting/models/phone.ts` |
| `models/privateLists.ts` | `src/features/history/services/purgeConfirmed.ts` |
| `models/profile/contracts.ts` | `src/domain/profile/contracts.ts` |
| `models/profile/geometry/folds.ts` | `src/domain/profile/geometry/folds.ts` |
| `models/profile/geometry/index.ts` | `src/domain/profile/geometry/index.ts` |
| `models/profile/geometry/wash.ts` | `src/domain/profile/geometry/wash.ts` |
| `models/profile/interaction/index.ts` | `src/domain/profile/interaction/index.ts` |
| `models/profile/live.ts` | `src/domain/profile/live.ts` |
| `models/profile/review.ts` | `src/domain/profile/review.ts` |
| `models/review.ts` | `src/domain/tasting/review.ts` |
| `next-env.d.ts` | `next-env.d.ts` |
| `next.config.js` | `next.config.js` |
| `package-lock.json` | `package-lock.json` |
| `package.json` | `package.json` |
| `pages/_app.tsx` | `src/pages/_app.tsx` |
| `pages/_document.tsx` | `src/pages/_document.tsx` |
| `pages/_error.tsx` | `src/pages/_error.tsx` |
| `pages/collection.tsx` | `src/pages/collection.tsx` |
| `pages/index.tsx` | `src/pages/index.tsx` |
| `pages/new-degustation.tsx` | `src/pages/new-degustation.tsx` |
| `pages/share/[token].tsx` | `src/pages/share/[token].tsx` |
| `pages/tastings/[id].tsx` | `src/pages/tastings/[id].tsx` |
| `pages/trash.tsx` | `src/pages/trash.tsx` |
| `playwright.config.js` | `playwright.config.js` |
| `stories/AssignInfusions.stories.tsx` | `src/features/tasting/components/AssignInfusions/AssignInfusions.stories.tsx` |
| `stories/AssignmentControls.stories.tsx` | `stories/tasting/AssignmentControls.stories.tsx` |
| `stories/Atoms.stories.tsx` | `stories/catalog/Atoms.stories.tsx` |
| `stories/Errors.stories.tsx` | `stories/catalog/Errors.stories.tsx` |
| `stories/Foundations.stories.tsx` | `stories/foundations/Foundations.stories.tsx` |
| `stories/History.stories.tsx` | `stories/shell/History.stories.tsx` |
| `stories/InkLandscapes.module.css` | `stories/foundations/InkLandscapes.module.css` |
| `stories/InkLandscapes.stories.tsx` | `stories/foundations/InkLandscapes.stories.tsx` |
| `stories/LiveFixture.tsx` | `stories/tasting/LiveFixture.tsx` |
| `stories/LiveTasting.stories.tsx` | `stories/tasting/LiveTasting.stories.tsx` |
| `stories/Molecules.stories.tsx` | `stories/catalog/Molecules.stories.tsx` |
| `stories/Organisms.stories.tsx` | `stories/catalog/Organisms.stories.tsx` |
| `stories/Overlays.stories.tsx` | `stories/catalog/Overlays.stories.tsx` |
| `stories/Paper.stories.tsx` | `stories/foundations/Paper.stories.tsx` |
| `stories/Privacy.stories.tsx` | `src/features/sharing/components/PrivacyDrawer/PrivacyDrawer.stories.tsx` |
| `stories/ProfileControls.stories.tsx` | `stories/profile/ProfileControls.stories.tsx` |
| `stories/ProfilePanel.stories.tsx` | `src/design-system/organisms/ProfilePanel/ProfilePanel.stories.tsx` |
| `stories/ProfileScene.stories.tsx` | `src/design-system/organisms/ProfileScene/ProfileScene.stories.tsx` |
| `stories/ProfileWorkspace.stories.tsx` | `src/design-system/organisms/ProfileWorkspace/ProfileWorkspace.stories.tsx` |
| `stories/README.md` | `stories/README.md` |
| `stories/Review.stories.tsx` | `stories/review/Review.stories.tsx` |
| `stories/ReviewControls.stories.tsx` | `stories/review/ReviewControls.stories.tsx` |
| `stories/Selections.stories.tsx` | `stories/tasting/Selections.stories.tsx` |
| `stories/Templates.stories.tsx` | `stories/catalog/Templates.stories.tsx` |
| `stories/historicalWheel.ts` | `stories/review/historicalWheel.ts` |
| `stories/profileFixtures.ts` | `stories/profile/profileFixtures.ts` |
| `stories/springMist.ts` | `stories/review/springMist.ts` |
| `stories/verifyWheelPaper.ts` | `stories/tasting/verifyWheelPaper.ts` |
| `styles/globals.css` | `src/styles/globals.css` |
| `tests/Tracking.test.jsx` | `src/features/tasting/components/Tracking/Tracking.test.jsx` |
| `tests/app.test.jsx` | `tests/shell/app.test.jsx` |
| `tests/arcLabel.test.jsx` | `src/design-system/molecules/selections/ArcLabel/ArcLabel.test.jsx` |
| `tests/assignmentControls.test.jsx` | `tests/tasting/assignmentControls.test.jsx` |
| `tests/atomic-types.ts` | `tests/system/atomic-types.ts` |
| `tests/atomic.test.jsx` | `tests/system/atomic.test.jsx` |
| `tests/boundaries.test.js` | `tests/system/boundaries.test.js` |
| `tests/continuity.test.ts` | `src/features/tasting/services/continuity.test.ts` |
| `tests/counter.test.jsx` | `src/features/tasting/components/Counter/Counter.test.jsx` |
| `tests/documentServer.test.tsx` | `tests/shell/documentServer.test.tsx` |
| `tests/documentTheme.test.tsx` | `tests/shell/documentTheme.test.tsx` |
| `tests/drafts.test.js` | `src/features/tasting/services/drafts.test.js` |
| `tests/groups.test.js` | `src/domain/tasting/groups.test.js` |
| `tests/historyFilterModel.test.js` | `src/features/history/models/historyFilters.test.js` |
| `tests/historyFilters.test.jsx` | `src/features/history/components/HistoryFilters/HistoryFilters.test.jsx` |
| `tests/historyViews.test.jsx` | `tests/history/historyViews.test.jsx` |
| `tests/language.test.js` | `tests/shell/language.test.js` |
| `tests/layout.test.js` | `src/domain/wheel/layout.test.js` |
| `tests/metadata.test.jsx` | `src/design-system/organisms/MetadataForm/MetadataForm.test.jsx` |
| `tests/phone.test.js` | `src/features/tasting/models/phone.test.js` |
| `tests/pixels.test.js` | `tests/system/pixels.test.js` |
| `tests/privateLists.test.ts` | `tests/history/privateLists.test.ts` |
| `tests/profile-contracts.test.ts` | `src/domain/profile/profile-contracts.test.ts` |
| `tests/profile-geometry.test.ts` | `src/domain/profile/geometry/profile-geometry.test.ts` |
| `tests/profile-live.test.ts` | `src/domain/profile/profile-live.test.ts` |
| `tests/profile-parity.test.ts` | `tests/review/profile-parity.test.ts` |
| `tests/profile-review.test.ts` | `src/domain/profile/profile-review.test.ts` |
| `tests/profile-scene.test.tsx` | `src/design-system/organisms/ProfileScene/ProfileScene.test.tsx` |
| `tests/profileControls.test.jsx` | `tests/system/profileControls.test.jsx` |
| `tests/profileInteraction.test.ts` | `src/design-system/profile/useProfileController.test.ts` |
| `tests/profilePanel.test.tsx` | `src/design-system/organisms/ProfilePanel/ProfilePanel.test.tsx` |
| `tests/profileReviewPages.test.tsx` | `tests/review/profileReviewPages.test.tsx` |
| `tests/profileWorkspace.test.tsx` | `src/design-system/organisms/ProfileWorkspace/ProfileWorkspace.test.tsx` |
| `tests/review-model.test.ts` | `src/domain/tasting/review-model.test.ts` |
| `tests/review-routes.test.jsx` | `tests/review/review-routes.test.jsx` |
| `tests/review.test.jsx` | `tests/review/review.test.jsx` |
| `tests/scrollPanel.test.jsx` | `src/design-system/molecules/scroll/ScrollPanel/ScrollPanel.test.jsx` |
| `tests/tea.test.jsx` | `src/design-system/organisms/TeaForm/TeaForm.test.jsx` |
| `tests/token-branches.test.jsx` | `tests/system/token-branches.test.jsx` |
| `tests/tokens.test.jsx` | `tests/system/tokens.test.jsx` |
| `tests/tray.test.jsx` | `src/features/tasting/components/SelectionTray/SelectionTray.test.jsx` |
| `tsconfig.json` | `tsconfig.json` |
| `verification/README.md` | `verification/README.md` |
| `verification/boards.mjs` | `verification/boards.mjs` |
| `verification/boards.spec.mjs` | `verification/boards.spec.mjs` |
| `verification/boundaries.mjs` | `verification/boundaries.mjs` |
| `verification/pixels.mjs` | `verification/pixels.mjs` |
| `verification/playwright.config.mjs` | `verification/playwright.config.mjs` |

## Additional files

Each path is relative to the directory in the first column.

| Directory | Additional files |
| --- | --- |
| `.` | `ARCHITECTURE.md`, `vitest.config.mjs` |
| `src/design-system` | `portals.ts` |
| `src/design-system/elements/actions/Button` | `Button.tsx` |
| `src/design-system/elements/actions/IconButton` | `IconButton.tsx` |
| `src/design-system/elements/actions/Link` | `Link.tsx` |
| `src/design-system/elements/content/Avatar` | `Avatar.tsx` |
| `src/design-system/elements/content/Heading` | `Heading.tsx` |
| `src/design-system/elements/content/Icon` | `Icon.tsx` |
| `src/design-system/elements/content/Star` | `Star.tsx` |
| `src/design-system/elements/content/Text` | `Text.tsx` |
| `src/design-system/elements/fields/Checkbox` | `Checkbox.tsx` |
| `src/design-system/elements/fields/Input` | `Input.tsx` |
| `src/design-system/elements/fields/Select` | `Select.tsx` |
| `src/design-system/elements/fields/Textarea` | `Textarea.tsx` |
| `src/design-system/elements/layout/Divider` | `Divider.tsx` |
| `src/design-system/elements/layout/Surface` | `Surface.tsx` |
| `src/design-system/molecules/brewing/BrewingFields` | `BrewingFields.tsx` |
| `src/design-system/molecules/brewing/BrewingSummary` | `BrewingSummary.tsx` |
| `src/design-system/molecules/brewing/InfusionGroup` | `InfusionGroup.tsx` |
| `src/design-system/molecules/brewing/InfusionRanges` | `InfusionRanges.tsx` |
| `src/design-system/molecules/brewing/InfusionSelector` | `InfusionSelector.tsx` |
| `src/design-system/molecules/brewing/NumberStepper` | `NumberStepper.tsx` |
| `src/design-system/molecules/feedback/EmptyState` | `EmptyState.tsx` |
| `src/design-system/molecules/forms/CheckboxCell` | `CheckboxCell.tsx` |
| `src/design-system/molecules/forms/FormField` | `FormField.tsx` |
| `src/design-system/molecules/forms/NavigationItem` | `NavigationItem.tsx` |
| `src/design-system/molecules/forms/Rating` | `Rating.tsx` |
| `src/design-system/molecules/navigation/AllControl` | `AllControl.tsx` |
| `src/design-system/molecules/navigation/ProfileAroma` | `ProfileAroma.tsx` |
| `src/design-system/molecules/navigation/ProfileNumber` | `ProfileNumber.tsx` |
| `src/design-system/molecules/navigation/Tabs` | `Tabs.tsx` |
| `src/design-system/molecules/navigation/TraceSelect` | `TraceSelect.tsx` |
| `src/design-system/molecules/records/ArchiveButton` | `ArchiveButton.tsx` |
| `src/design-system/molecules/records/ArchiveDrawer` | `ArchiveDrawer.tsx` |
| `src/design-system/molecules/records/ReadingLine` | `ReadingLine.tsx` |
| `src/design-system/molecules/records/RestoreButton` | `RestoreButton.tsx` |
| `src/design-system/molecules/records/TeaRow` | `TeaRow.tsx` |
| `src/design-system/molecules/scroll/Closing` | `Closing.tsx` |
| `src/design-system/molecules/scroll/ScrollForm` | `ScrollForm.tsx` |
| `src/design-system/molecules/scroll/ScrollPanel` | `ScrollPanel.tsx` |
| `src/design-system/molecules/scroll/ScrollSummary` | `ScrollSummary.tsx` |
| `src/design-system/molecules/scroll/ScrollTray` | `ScrollTray.tsx` |
| `src/design-system/molecules/selections/ChipList` | `ChipList.tsx` |
| `src/design-system/molecules/selections/FilterChip` | `FilterChip.tsx` |
| `src/design-system/molecules/selections/FlavorChip` | `FlavorChip.tsx` |
| `src/design-system/molecules/selections/RemovableChip` | `RemovableChip.tsx` |
| `src/design-system/organisms/ProfilePanel/Infusions` | `Infusions.tsx` |
| `src/design-system/organisms/ProfilePanel/Table` | `Table.tsx` |
| `src/design-system/organisms/ProfileScene` | `useStage.ts` |
| `src/design-system/profile` | `useProfileController.ts`, `workspace.ts` |
| `src/design-system/templates/ActionRow` | `ActionRow.tsx` |
| `src/design-system/templates/ListingLayout` | `ListingLayout.tsx` |
| `src/design-system/templates/Panel` | `Panel.tsx` |
| `src/design-system/templates/RecordCard` | `RecordCard.tsx` |
| `src/design-system/utils` | `classes.ts`, `selectionAction.ts`, `withDecoration.ts` |
| `src/domain/profile` | `index.ts` |
| `src/domain/profile/geometry` | `types.ts` |
| `src/domain/tasting` | `contracts.ts`, `index.ts` |
| `src/domain/tea` | `index.ts` |
| `src/domain/wheel` | `index.ts`, `validation.ts` |
| `src/features/account` | `index.ts` |
| `src/features/account/components/SignInDialog` | `SignInDialog.tsx` |
| `src/features/account/hooks` | `signInContext.ts`, `useSessionState.ts` |
| `src/features/account/types` | `session.ts` |
| `src/features/history` | `index.ts` |
| `src/features/history/hooks` | `useHistory.ts` |
| `src/features/history/services` | `historyService.ts` |
| `src/features/history/types` | `history.types.ts` |
| `src/features/review` | `index.ts` |
| `src/features/review/components/PrivateReview` | `PrivateReview.tsx` |
| `src/features/review/services` | `tastings.ts` |
| `src/features/sharing` | `index.ts` |
| `src/features/sharing/components/PrivacyDrawer` | `PrivacyDrawer.tsx` |
| `src/features/sharing/components/PublicReview` | `PublicReview.tsx` |
| `src/features/sharing/components/SharedResult` | `SharedResult.tsx` |
| `src/features/sharing/services` | `grants.ts` |
| `src/features/tasting` | `index.ts` |
| `src/features/tasting/components/AssignmentDialog` | `AssignmentDialog.tsx` |
| `src/features/tasting/components/LiveWorkspace` | `LiveWorkspace.tsx` |
| `src/features/tasting/components/SelectionTray` | `SelectionTray.tsx` |
| `src/features/tasting/hooks` | `useTeaOptions.ts`, `useWorkspaceSize.ts` |
| `src/features/tasting/models` | `measurements.ts`, `selections.ts` |
| `src/features/tasting/services` | `saveTasting.test.ts`, `saveTasting.ts` |
| `src/features/tea-collection` | `index.ts` |
| `src/features/tea-collection/components/Library` | `Library.tsx` |
| `src/features/tea-collection/hooks` | `useCollection.ts` |
| `src/features/tea-collection/services` | `teaService.ts` |
| `src/shared/hooks` | `index.ts`, `wheelSize.ts` |
| `src/shared/http` | `client.test.ts`, `client.ts`, `index.ts`, `privateLists.ts` |
| `src/shared/i18n` | `index.ts` |
| `src/shell` | `index.ts` |
| `src/shell/components/Home` | `Home.tsx` |
| `verification/architecture` | `components.mjs`, `index.mjs`, `inventory.mjs`, `policy.mjs`, `skills.mjs` |
| `verification/architecture/checks` | `graph.test.mjs`, `rules.test.mjs`, `skills.test.mjs` |
| `verification/architecture/continuity` | `artifacts.mjs`, `check.mjs`, `expected.json`, `identities.mjs`, `register.mjs` |
| `verification/architecture/graph` | `check.mjs`, `resolve.mjs` |
