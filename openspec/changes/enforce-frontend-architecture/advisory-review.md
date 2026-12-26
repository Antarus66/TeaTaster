# Frontend advisory review

The scan at `321919c` reported 55 warnings in 351 sources.
The review at `813d2b5` reduced that count to 36 warnings in 361 sources.
The [style review](verification.md#code-style-review) retained the same 36 findings.
The links below point to the current source. The first table records the original review.

| Warning | Before | After review | Current |
| --- | ---: | ---: | ---: |
| Components above 200 lines | 6 | 0 | 4 |
| Functions above 50 lines | 46 | 33 | 38 |
| Folders above seven subdirectories | 3 | 3 | 1 |
| Total | 55 | 36 | 43 |

The review cleared 19 findings and changed the code for 16 more.
It kept 20 findings without a code change. One warning moved to a new hook.
The old `send` callback is below the limit. Its new hook still exceeds it.
The report counts that responsibility once, in row 43.

The [frontend guide](../../../frontend/ARCHITECTURE.md) sets the review order.
Apply [Frontend Fundamentals](../../../.agents/skills/frontend-fundamentals/SKILL.md) first.
Use [Google TypeScript Style](../../../.agents/skills/google-typescript-style/SKILL.md) for TypeScript decisions.
The review kept the limits, severities, exceptions and visual references unchanged.

## Review criteria

- For **readability**, give complex decisions a name. Separate drawing calculations from markup and request handling from forms.
- For **predictability**, preserve request order, revisions, focus, pending states, keyboard behavior and errors.
- For **cohesion**, keep state and cleanup for one interaction together. Split independent responsibilities even when the parent stays above 50 lines.
- To limit **coupling**, keep private helpers with their owner. Share the infusion limit between controls, validation and storage. Keep the history page size and grid width separate.
- For **TypeScript**, use explicit props, type imports, typed map entries and null checks. Retain the existing field key assertions for the fixed criteria and measurement keys. Keep literal types for tuples and CSS values.
- For **effects**, use the opening callbacks for the initial drawer reads. Draft initialization retains its existing dependency suppression. A callback change alone must not start a draft.

## Decisions for all 55 findings

Rows follow the original checker order. The first path is relative to `frontend/src` at `321919c`.
Each decision describes the original review. Each link gives the current start line and length.
The [follow-up](#review-after-the-directory-and-spacing-changes) explains the new warnings.
For directories the number gives the direct subdirectory count. The direct file limit is seven and still passes.

**Cleared** means the advisory ended. **Revised** means a useful change left an advisory.
**Kept** means the original implementation remains appropriate. **Moved** identifies the submission hook.
Revisit a retained item when it gains an independent state transition, consumer or lifecycle.

### Component files

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 1 | `design-system/organisms/AromaCircle/AromaCircle.tsx` | 1 / 292 | [1 / 200](../../../frontend/src/design-system/organisms/AromaCircle/AromaCircle.tsx#L1) | Cleared | Ring geometry and SVG choices hid the wheel structure. Separate `geometry` and `ChoiceRing` from the main view. Keep the layers in their original order. |
| 2 | `design-system/organisms/Result/Result.tsx` | 1 / 243 | [1 / 179](../../../frontend/src/design-system/organisms/Result/Result.tsx#L1) | Cleared | Both modes rendered chips and readings. Let `ReviewSelections` use one `GroupContents` view for numbered and flat results. |
| 3 | `features/history/components/HistoryFilters/HistoryFilters.tsx` | 1 / 205 | [1 / 202](../../../frontend/src/features/history/components/HistoryFilters/HistoryFilters.tsx#L1) | Cleared | Move date and choice formatting to the filter model. Use the existing local date formatter at noon to retain the selected calendar day. |
| 4 | `features/sharing/components/PrivacyDrawer/PrivacyDrawer.tsx` | 1 / 291 | [1 / 201](../../../frontend/src/features/sharing/components/PrivacyDrawer/PrivacyDrawer.tsx#L1) | Cleared | Separate grant reads, consent writes and clipboard feedback from local draft controls. Keep the grant mounted during confirmation. |
| 5 | `features/tasting/components/LiveWorkspace/LiveWorkspace.tsx` | 1 / 271 | [1 / 203](../../../frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx#L1) | Cleared | Separate wheel editing, profile data and phone pane state. Keep the same lazy client renderer and reset key. |
| 6 | `features/tasting/components/Save/Save.tsx` | 1 / 267 | [1 / 203](../../../frontend/src/features/tasting/components/Save/Save.tsx#L1) | Cleared | Move request and error handling to `useSaveSubmission`. Keep tea choice and measurements in the same form. |

### Design system and domain functions

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 7 | `design-system/molecules/feedback/PaperDialog/PaperDialog.tsx` · `PaperDialog` | 8 / 54 | [10 / 55](../../../frontend/src/design-system/molecules/feedback/PaperDialog/PaperDialog.tsx#L10) | Kept | The title, description and close control share one dialog identity. Splitting the markup would pass accessibility IDs through extra props. |
| 8 | `design-system/molecules/navigation/CameraControls/CameraControls.tsx` · `CameraControls` | 27 / 76 | [31 / 77](../../../frontend/src/design-system/molecules/navigation/CameraControls.tsx#L31) | Kept | Zoom, reset and display toggles share labels and disabled state. The view delegates camera changes to the caller. |
| 9 | `design-system/molecules/navigation/Tabs/Tabs.tsx` · `Tabs` | 16 / 61 | [35 / 51](../../../frontend/src/design-system/molecules/navigation/Tabs.tsx#L35) | Cleared | Calculate the destination in `tabDestination`. Keep modifier handling, focus and selection in the event handler. |
| 10 | `design-system/molecules/selections/IntensitySlider/IntensitySlider.tsx` · `IntensitySlider` | 20 / 104 | [22 / 111](../../../frontend/src/design-system/molecules/selections/IntensitySlider/IntensitySlider.tsx#L22) | Kept | Preview, commit and cancellation share one pending value and focus target. Separate handlers could lose the distinction between preview and commit. |
| 11 | `design-system/organisms/AromaCircle/AromaCircle.tsx` · `AromaCircle` | 38 / 255 | [27 / 174](../../../frontend/src/design-system/organisms/AromaCircle/AromaCircle.tsx#L27) | Revised | Keep group order, hints and the editor on one SVG. Guard the detached SVG case. Individual choices now have a separate owner. |
| 12 | `design-system/organisms/AromaCircle/AromaCircle.tsx` · `choices` | 61 / 97 | [26 / 37](../../../frontend/src/design-system/organisms/AromaCircle/ChoiceRing.tsx#L26) | Cleared | `ChoiceRing` receives one ring layout. Its callers no longer need to understand angular offsets or label sizes. |
| 13 | `design-system/organisms/AromaCircle/AromaCircle.tsx` · `choices map` | 69 / 88 | [30 / 32](../../../frontend/src/design-system/organisms/AromaCircle/ChoiceRing.tsx#L30) | Cleared | Use `choiceGeometry`, `ChoiceMark` and `ChoiceLabel` for the dimensions, paths and text. Keep the keyboard and pointer targets on the group. |
| 14 | `design-system/organisms/AromaCircle/useIntensity.tsx` · `useIntensity` | 34 / 179 | [50 / 234](../../../frontend/src/design-system/organisms/AromaCircle/useIntensity.tsx#L50) | Revised | Name the hold duration, cancellation and dismissal distances separately. Keep capture, timeout, popup and focus cleanup with the same press. |
| 15 | `design-system/organisms/MetadataForm/MetadataForm.tsx` · `MetadataForm` | 6 / 102 | [8 / 104](../../../frontend/src/design-system/organisms/MetadataForm/MetadataForm.tsx#L8) | Kept | The live and correction views use the same controlled fields. Keep measurement keys and validation adjacent to the fields they govern. |
| 16 | `design-system/organisms/ProfilePanel/Infusions/Infusions.tsx` · `Infusions` | 7 / 53 | [10 / 55](../../../frontend/src/design-system/organisms/ProfilePanel/Infusions.tsx#L10) | Kept | Each row and its optional action use the same group and selection. A separate component would forward the same arguments. |
| 17 | `design-system/organisms/ProfilePanel/ProfilePanel.tsx` · `ProfilePanel` | 53 / 101 | [45 / 103](../../../frontend/src/design-system/organisms/ProfilePanel/ProfilePanel.tsx#L45) | Kept | The panel already delegates the table and infusion list. Keep the active tab, summary and selection labels together. |
| 18 | `design-system/organisms/ProfilePanel/Table/Table.tsx` · `Table` | 7 / 69 | [9 / 72](../../../frontend/src/design-system/organisms/ProfilePanel/Table.tsx#L9) | Kept | Header, row and cell selection use one coordinate system. Keeping the markup together makes the frozen headers and cell targets easy to check. |
| 19 | `design-system/organisms/ProfilePanel/useReveal.ts` · `useReveal` | 13 / 51 | [55 / 34](../../../frontend/src/design-system/organisms/ProfilePanel/useReveal.ts#L55) | Cleared | Separate the scroll calculations in `revealSelection` from observer setup and cleanup. Keep the scroll inside the panel. |
| 20 | `design-system/organisms/ProfileScene/ProfileScene.tsx` · `Stage` | 13 / 147 | [26 / 138](../../../frontend/src/design-system/organisms/ProfileScene/ProfileScene.tsx#L26) | Revised | Use a typed `diskStyle` for the transform and custom properties. The disk, canvas, hints and controls share one frame and focus model. |
| 21 | `design-system/organisms/ProfileScene/useStage.ts` · `useStage` | 38 / 255 | [158 / 216](../../../frontend/src/design-system/organisms/ProfileScene/useStage.ts#L158) | Revised | Separate measurement, the scene model and hint invalidation. Retain the paint and input handlers together so hit tests use the most recent marks. |
| 22 | `design-system/organisms/ProfileWorkspace/ProfileWorkspace.tsx` · `ProfileWorkspace` | 23 / 77 | [19 / 83](../../../frontend/src/design-system/organisms/ProfileWorkspace/ProfileWorkspace.tsx#L19) | Kept | A single mounted workspace controls visibility and focus during transitions. Extra wrappers could reset the editable view or interrupt focus restoration. |
| 23 | `design-system/organisms/Result/Result.tsx` · `Result` | 52 / 192 | [50 / 130](../../../frontend/src/design-system/organisms/Result/Result.tsx#L50) | Revised | The parent owns the selected infusion, details state and workspace slots. The child renders selections without a second selection state. |
| 24 | `design-system/organisms/TeaForm/TeaForm.tsx` · `TeaForm` | 5 / 66 | [8 / 67](../../../frontend/src/design-system/organisms/TeaForm/TeaForm.tsx#L8) | Kept | All fields edit one controlled tea record. Splitting them would spread the same change callback and condition across several files. |
| 25 | `design-system/profile/projection/annotations.ts` · `leaders` | 31 / 97 | [77 / 69](../../../frontend/src/design-system/profile/projection/annotations.ts#L77) | Revised | Move label placement to `labelLayout`. Keep each drawn leader and its hit area in the same pass so they cannot drift apart. |
| 26 | `design-system/profile/projection/paint.ts` · `paint` | 10 / 158 | [226 / 37](../../../frontend/src/design-system/profile/projection/paint.ts#L226) | Cleared | Separate the grid, surface, points and annotations. The entry point still draws them in order using one frame. |
| 27 | `design-system/profile/projection/projection.ts` · `projection` | 27 / 53 | [29 / 57](../../../frontend/src/design-system/profile/projection/projection.ts#L29) | Kept | The CSS matrix and canvas coordinates must agree. Keep the shared basis, scale and projection in one calculation. |
| 28 | `design-system/profile/useProfileController.ts` · `useProfileController` | 12 / 72 | [14 / 80](../../../frontend/src/design-system/profile/useProfileController.ts#L14) | Kept | Live and saved profiles reconcile the same selection and view. Separate effects would make the update order harder to verify. |
| 29 | `domain/tasting/review.ts` · `projectReview` | 30 / 51 | [34 / 43](../../../frontend/src/domain/tasting/review.ts#L34) | Cleared | Replace a nested array conversion with a typed map. Skip unknown leaves and preserve the locale sort and infusion order. |

### Account, history, review and sharing functions

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 30 | `features/account/components/LoginControls/LoginControls.tsx` · `LoginControls` | 9 / 59 | [11 / 50](../../../frontend/src/features/account/components/LoginControls.tsx#L11) | Cleared | Remove unused event parameters and the translation cast. The button calls login directly and the menu keeps its own anchor. |
| 31 | `features/account/hooks/session.tsx` · `SessionProvider` | 27 / 70 | [31 / 81](../../../frontend/src/features/account/hooks/session.tsx#L31) | Kept | Keep sign-out, tab notification and draft cleanup in order. Session reads already have a separate hook. Storage failure must still permit sign-out. |
| 32 | `features/history/components/HistoryFilters/HistoryFilters.tsx` · `HistoryFilters` | 37 / 169 | [53 / 150](../../../frontend/src/features/history/components/HistoryFilters/HistoryFilters.tsx#L53) | Revised | Keep pending values, validation, cancel and apply in one editor. The filter model now handles label resolution and date display. |
| 33 | `features/history/components/HistoryResults/HistoryResults.tsx` · `HistoryResults` | 18 / 73 | [21 / 78](../../../frontend/src/features/history/components/HistoryResults.tsx#L21) | Kept | Loading, error, empty results and the result list are mutually exclusive. Keeping them in one view makes their precedence clear. |
| 34 | `features/history/components/TastingBin/TastingBin.tsx` · `DeletedTastings` | 49 / 112 | [52 / 123](../../../frontend/src/features/history/components/TastingBin.tsx#L52) | Kept | Restore and purge share the confirmed list and busy state. The service already handles purge batches. Keep failure recovery with the drawer. |
| 35 | `features/history/components/Timeline/Timeline.tsx` · `Timeline` | 8 / 53 | [14 / 43](../../../frontend/src/features/history/components/Timeline.tsx#L14) | Cleared | Let `useHistory` set the page and pending state together. Use one page size for visibility and the last page check. |
| 36 | `features/review/components/OwnerReview/OwnerReview.tsx` · `OwnerReview` | 21 / 54 | [23 / 58](../../../frontend/src/features/review/components/OwnerReview.tsx#L23) | Kept | Keep the private actions with the result and their return targets. Correction already has its own component. |
| 37 | `features/review/components/OwnerReview/OwnerReview.tsx` · `Correction` | 76 / 62 | [82 / 65](../../../frontend/src/features/review/components/OwnerReview.tsx#L82) | Kept | The modal owns the pending edit, cancellation and retry. A separate editor lifecycle could discard input after an error. |
| 38 | `features/sharing/components/PrivacyDrawer/PrivacyDrawer.tsx` · `PrivacyDrawer` | 33 / 259 | [36 / 166](../../../frontend/src/features/sharing/components/PrivacyDrawer/PrivacyDrawer.tsx#L36) | Revised | Both sections use the same busy state, confirmation and focus return. Keep them together. Read preferences once per opening and remove the dependency suppression. |

### Tasting functions

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 39 | `features/tasting/components/AssignInfusions/AssignInfusions.tsx` · `AssignInfusions` | 17 / 140 | [21 / 146](../../../frontend/src/features/tasting/components/AssignInfusions/AssignInfusions.tsx#L21) | Revised | Name the five-column range separately from the twenty-infusion limit. Keep all ranges on one staged map so switching ranges retains edits and focus. |
| 40 | `features/tasting/components/LiveWorkspace/LiveWorkspace.tsx` · `Workspace render callback` | 151 / 118 | [159 / 42](../../../frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx#L159) | Cleared | Give each panel a name. The callback now handles the editable wheel, pane switch and placement of the panels. |
| 41 | `features/tasting/components/LiveWorkspace/LiveWorkspace.tsx` · `LiveWorkspace` | 34 / 238 | [42 / 162](../../../frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx#L42) | Revised | Keep the responsive layout and focus fallback together. Explicit pane changes are remembered. Revealing an error stays temporary. |
| 42 | `features/tasting/components/Save/Save.tsx` · `OwnerSave` | 31 / 237 | [31 / 173](../../../frontend/src/features/tasting/components/Save/Save.tsx#L31) | Revised | Name the submission condition and reuse the tea lookup. Keep the fieldset, footer and invalid-field focus on the same form. |
| 43 | `features/tasting/components/Save/Save.tsx` · `send` | 70 / 58 | [28 / 105](../../../frontend/src/features/tasting/components/Save/useSaveSubmission.ts#L28) | Moved | The callback is now 41 lines. The enclosing `useSaveSubmission` hook still warrants review. Keep the duplicate-submit guard, pending revision, failure handling and retry in one lifecycle. |
| 44 | `features/tasting/components/SelectionTray/SelectionTray.tsx` · `SelectionTray` | 12 / 96 | [14 / 61](../../../frontend/src/features/tasting/components/SelectionTray/SelectionTray.tsx#L14) | Revised | The remaining view owns the active row and its scroll target. Keep the list and scroll effect together. Each row handles its own disclosure. |
| 45 | `features/tasting/components/SelectionTray/SelectionTray.tsx` · `Tray row callback` | 46 / 53 | [78 / 28](../../../frontend/src/features/tasting/components/SelectionTray/SelectionTray.tsx#L78) | Cleared | Use `SelectionRow` and `SelectionChips`. Each row retains its key, current state, temporary hint and localized removal labels. |
| 46 | `features/tasting/components/Tracking/Tracking.tsx` · `Tracking` | 10 / 67 | [13 / 74](../../../frontend/src/features/tasting/components/Tracking/Tracking.tsx#L13) | Revised | Name the condition for assigning unnumbered picks. The compact and full controls change the same infusion and share one tracking toggle. |
| 47 | `features/tasting/hooks/Drafts.tsx` · `Workspace` | 55 / 197 | [67 / 247](../../../frontend/src/features/tasting/hooks/Drafts.tsx#L67) | Revised | Name the immediate display condition, verified empty state and retry action. One owner must order writes, compare memory with storage and reject stale edits. |
| 48 | `features/tasting/services/drafts.ts` · `load` | 43 / 63 | [94 / 46](../../../frontend/src/features/tasting/services/drafts.ts#L94) | Cleared | Separate schema upgrades from validation. Keep recovery as the only read path that writes a migration or removes expired drafts. |

### Tea collection and shell functions

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 49 | `features/tea-collection/components/Library/Library.tsx` · `Library` | 16 / 175 | [78 / 93](../../../frontend/src/features/tea-collection/components/Library.tsx#L78) | Revised | Keep list, archive drawer and editor selection in the library. Named actions now handle cancellation, retry and restore. |
| 50 | `features/tea-collection/components/Library/Library.tsx` · `editor` | 37 / 56 | [33 / 44](../../../frontend/src/features/tea-collection/components/Library.tsx#L33) | Cleared | Retain the stable key on `TeaEditor` and move form conversion into `readTeaEdit`. The parent no longer defines a form inside its render path. |
| 51 | `features/tea-collection/hooks/useCollection.ts` · `useCollection` | 4 / 81 | [85 / 53](../../../frontend/src/features/tea-collection/hooks/useCollection.ts#L85) | Cleared | Split list and archive reads with independent cancellation. Keep write, restore and refresh ordering in the collection hook. |
| 52 | `shell/components/Header/Header.tsx` · `Header` | 15 / 68 | [15 / 71](../../../frontend/src/shell/components/Header.tsx#L15) | Kept | Both menus use the same route, brand and dismissal behavior. Keeping the responsive alternatives together avoids a second navigation state. |

### Directory width

| ID | Original path | Before | Current | Decision | Reason |
| ---: | --- | ---: | --- | --- | --- |
| 53 | `design-system/organisms` | 8 | [7](../../../frontend/src/design-system/organisms) | Cleared | `ReviewWheel.tsx` now sits beside the seven component directories. |
| 54 | `design-system` | 11 | [11](../../../frontend/src/design-system) | Kept | Eleven directories identify roles such as elements, tokens, theme, assets and templates. A new level would hide these entry points. |
| 55 | `features/tasting/components` | 8 | [6](../../../frontend/src/features/tasting/components) | Cleared | `AromaList.tsx` and `AssignmentDialog.tsx` now sit beside the six component directories. |

## Review after the directory and spacing changes

The scan now covers 362 sources. Two directory warnings ended.
Longer import paths and blank lines raised four components and five functions above their advisory limits.
Each component still has fewer than 300 lines. Keep the existing limits.

| Component or function | Lines | Reason to keep it together |
| --- | ---: | --- |
| HistoryFilters | 202 | The form and filter controls share the same criteria and focus state. |
| PrivacyDrawer | 201 | The drawer owns the dialog transitions. The grant hook handles requests. |
| LiveWorkspace | 203 | The workspace connects the same draft to the wheel and both profiles. |
| Save | 203 | The form keeps tea selection and measurements together. The submission hook handles requests. |
| Tabs | 51 | Focus and keyboard selection use the same list of tabs. |
| useMotion | 54 | Animation setup and cleanup share a frame and a motion preference. |
| useHistory | 51 | Applied filters, paging and refresh share a request lifecycle. |
| useGrant | 53 | Consent, pending operations and feedback refer to the same link. |
| useCollection | 53 | Edits and archive actions refresh the same list. |

## Verification at `813d2b5`

The frontend worktree used Node 24, Chromium and an isolated gateway with mock sign-in.
The [original migration evidence](verification.md) describes the baseline and its limits.

| Check | Result |
| --- | --- |
| `npm run verify:frontend` | Passed 17 architecture tests, lint, type checking, 157 unit tests, 275 Storybook checks, 19 visual boards, the production build and the continuity checks. |
| `npm run verify:journeys` | All 100 journeys passed. They include conflicting tabs, pending saves, failed edits, sharing consent, keyboard input, touch and rotation. |
| `python3 testing/backend/verify.py` | Passed 47 harness tests, 102 application tests and the HTTP comparison for 180 requests. |
| `python3 -B testing/deployment/privacy.py` | Local production checks passed in report-only and enforcement modes. Rollback passed. No page errors or application policy violations occurred. |
| `openspec validate --all --strict` | All 21 items passed validation. |

The continuity register retains all 153 original unit tests and adds four tests.
Two check wheel sectors and label orientation. The others cover localized filter values
and draft recovery at the infusion limit. The review did not change a route, story ID,
visual reference, comparison threshold, dependency rule or backend contract.

### Visual comparison

The comparison used `npm run storybook` for both `321919c` and the revised code.
It covered the same [46 stories](verification.md#live-catalog) in English and Ukrainian
at 1440 × 900 and 390 × 844. Both runs used the same port for sharing links.

The first capture matched 180 of 184 pairs pixel for pixel. Four phone pairs differed.
The repeat capture allowed 2.2 seconds for each view to settle on both revisions.

| Story | Language | First differing pixels | Repeat differing pixels |
| --- | --- | ---: | ---: |
| `molecules-provider-actions--sign-in` | English | 3,179 | 0 |
| `organisms-profile-scene--tower` | Ukrainian | 14,168 | 0 |
| `pages-privacy--pending-save` | English | 20 | 0 |
| `pages-selections--workspace` | English | 6 | 0 |

All 184 pairs matched after the repeat. This checks the captured states in Chromium.
Physical devices, live identity providers and external staging remain outside this check.
The existing compact wordmark still uses weight 700. The
[design token specification](../../specs/design-tokens/spec.md) specifies 500.
The review preserved the original appearance.
