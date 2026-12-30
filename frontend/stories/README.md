# Tea Wheel Storybook

From frontend/ on Node 24, run `npm ci` and `npx playwright install chromium --only-shell`.
Start the catalog with `npm run storybook` and visit http://127.0.0.1:6024.
Run `npm run build-storybook` to generate storybook-static/ and `npm run test:storybook`
to check that build offline in Chromium. A failing check exits nonzero. No credentials
or running application are needed. To browse the static build run
`python3 -m http.server 6024 --bind 127.0.0.1 --directory storybook-static`.

Place dedicated typed `*.stories.tsx` examples with their component in `src/`.
Keep grouped stories in `stories/` by purpose. Disposable prototypes use
`stories/<Topic>Prototype.stories.tsx`. Keep stories outside `src/pages/`. Use local fixtures and the framework's mock Pages Router.

Use the language toolbar to change among English, Ukrainian and Czech. The viewport menu
offers 1440 × 900 and 390 × 844. The preview loads the production tokens and theme,
with isolated translations and no session or draft provider. Use useTranslation for UI strings.
Choose a sidebar path starting with Foundations, Atoms, Molecules, Organisms,
Templates, Pages or Tea views. Reference your public design-system export directly as the
story meta component or in JSX. Type-only exports do not count. Keep the public
barrel reserved for visual exports. Include variants, focus, errors and density
where applicable. Exercise interactions with Playwright or a story play function.

Rebuild before testing changes. The Playwright catalog suite reads the static
index, resolves component symbols through TypeScript, denies external network
requests and checks rendered examples with axe. Run `npm run tokens` after
editing token values and commit the regenerated stylesheet with its source.

Use **Pages / Review / Saved Workspace** for Spring Mist with the live tasting wheel. Select infusion 2, reset to All infusions and switch Details on a phone. Compare Archived, Public, Untracked, Twenty Groups and Missing Wheel. In Correction Failure, open Edit metadata and apply to inspect the retained form. The catalog uses local fixtures. Real link creation, repeat tasting and trash are covered by browser journeys. **Foundations / Paper / Page Background** shows the shared canvas behind both surfaces.

## Tea views

Group wheel and profile explorations under **Tea views**. Keep implemented circles
under **Organisms → Aroma circle** and product journeys under **Pages**.
When moving an existing study, preserve its original Storybook ID in the story
metadata so bookmarks and catalog links still work.

- **Aroma atlas** and **Ink wheel** compare wheel designs and viewing modes.
- **Independent wheel** contains Silk spectrum, Tea garden and Porcelain.
- **Minimalist wheel**, **Minimalist in color** and **Botanical washes** each
  compare nine layouts. The archived Minimalist entry links to the first set.
- **Glaze** follows ten studies from Pearl to Flowing hues under Glazed Cup.
- **Paper wheel** compares Silk register, Wooden pointer, Turning lens and Tea leaf.
- **Quiet wheel** and **Painted wheel** pair ten studies. Search the catalog by
  design name to compare them. Cloudy Mountains also has Morning light, which
  uses the earlier palette around the painted landscape. The Painted studies
  use a local AI-generated illustration sheet and SVG effects. Brush marks
  suggest handwriting and do not transcribe historical texts.
- **Citrus** and **Shino** compare profile and 3D treatments.
- **Cloud studies** shows Sea of mist.

### Wheel catalog

Open [Tea views → Wheel catalog → Reading pane](http://127.0.0.1:6024/?path=/story/pages-wheel-catalog--reading-pane).
This is the permanent entry for the selected B reading pane, formerly
`pages-prototypes-wheel-catalog--b`. Search for a design, collection, old name,
story or version. Pick one line, then Wheel, 2D or 3D. A link opens the original
in another tab with the current language and view arguments. Clearing a filter
restores the last design you chose.

The catalog lists wheels alphabetically and shows exploration names below each wheel.
Select a wheel and use **Wheel**, **2D** or **3D** to open its versions.
For example, find **Sea of mist** under Cloudy Mountains in 2D and 3D, or
**Fine lines** in 3D under Ink currents, Lotus folio, Mountain fan, Ripple pools and Shino.
Under Ripple pools → 3D, [Beaded fall](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--beaded-fall) opens the production scene with Jasmine selected across six lakes. Switch to Moss to see the gap at infusion 4.
Add each new Tea views study to the matching catalog entry and include its
destinations in the [catalog checks](../.storybook/wheels/originals.json).

The catalog groups artwork by design. A named wheel in administration pairs a
design with a compatible collection. Several named wheels can use one design
without adding rows here. Eight stock examples use TeaWheel. Tea Room uses
TeaRoom. See **Lotus folio → Other versions → TeaRoom · 120 + 22** for its
earlier two-ring example. **Minimalist** keeps the archived 144-aroma design
alongside its successor, **Glazed Cup**.

1. For a published design, register the drawing in the
   [design system](../src/design-system/wheels/catalog.ts) and supply its local
   publication in [wheelCatalog.ts](tasting/wheelCatalog.ts). Add its three story
   destinations by stable design ID in [editions.ts](wheelCatalog/data/editions.ts).
   Promote a study by moving its references into the edition and keeping each
   earlier example in the matching view.
2. For a standalone study or archive, add a row in
   [studies.ts](wheelCatalog/data/studies.ts) with only the views it supports.
   For another version of an existing design, add a named `variants` entry under
   that view. Preserve any arguments such as `&args=initial:profile`.
3. Place local JPEGs in [prints](wheelCatalog/prints/) as
   `lowercase-design-name-wheel.jpg`, `-profile.jpg` or `-tower.jpg`.
   Every design needs a thumbnail. Interactive designs use a fixed local
   reference for the large preview. A `print:a` destination opens `atlas-a.jpg`.
4. Rebuild and run `npm run test:storybook`. To focus on this catalog, run
   `npm run test:storybook -- wheels/`. The
   [originals](../.storybook/wheels/originals.json) record preserves the reviewed
   names, story IDs, exact arguments, variants and JPEG digests. Retain its
   existing entries when adding new designs. Extend the independent checks and
   [continuity inventory](../verification/architecture/continuity/expected.json)
   with new coverage.

## Live prototypes

Run `npm run storybook` from `frontend/` and open **Tea views** for wheel studies
or **Pages → Prototypes** for interface studies. Keep
the studies below and their fixtures available under their existing IDs, including
after a design is selected or implemented. The [continuity inventory](../verification/architecture/continuity/expected.json)
checks for missing entries. Each study uses local sample data. Reloading resets edits.

### Aroma atlas

Open a wheel to compare **Full wheel**, **Taste profile** and **Taste evolution 3D**.
Choose a numbered link to start directly in 3D. Drag to rotate or choose **Play infusions**.
Use English or Ukrainian for the study's own labels.

| Wheel and profile | 3D option 1 | 3D option 2 | 3D option 3 |
| --- | --- | --- | --- |
| [A · Lotus folio](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--a) | [A1 · Open blooms](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--a-1) | [A2 · Floating leaves](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--a-2) | [A3 · Silk lantern](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--a-3) |
| [F · Ink currents](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--f) | [F1 · Brush wakes](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--f-1) | [F2 · Waterfall](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--f-2) | [F3 · Ripple pools](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--f-3) |
| [D · Mountain fan](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--d) | [D1 · Paper folds](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--d-1) | [D2 · Painted peaks](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--d-2) | [D3 · Silk tassels](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--d-3) |
| [G · Celadon seals](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--g) | [G1 · Tea bowls](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--g-1) | [G2 · Carved seals](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--g-2) | [G3 · Glazed vase](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--g-3) |
| [H · Lunar almanac](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--h) | [H1 · Orrery](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--h-1) | [H2 · Star globe](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--h-2) | [H3 · Moon gates](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--h-3) |
| [I · Bamboo crown](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--i) | [I1 · Bamboo grove](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--i-1) | [I2 · Bound slips](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--i-2) | [I3 · Basket weave](http://127.0.0.1:6024/?path=/story/pages-prototypes-aroma-atlas--i-3) |

The [Aroma Atlas archive](../../design-handoff/prototypes/aroma-atlas/README.md)
also keeps the earlier revisions, editable source snapshots and offline galleries.

### Design system

Compare [A · Tea Journal](http://127.0.0.1:6024/?path=/story/pages-prototypes-design-system--a),
[B · Japanese Porcelain](http://127.0.0.1:6024/?path=/story/pages-prototypes-design-system--b) and
[C · Contemporary Tea House](http://127.0.0.1:6024/?path=/story/pages-prototypes-design-system--c).
Switch between the tasting workspace and component examples to see the same inputs in each design.

### Launch

Open [A · One page](http://127.0.0.1:6024/?path=/story/pages-prototypes-launch--a) to try
the account drawer, legal reader, export preview and deletion confirmation.
Use **Sign out** to try registration. All actions run in memory. The original launch
plan treated these files as temporary. Keep the Launch story and its fixtures
available for comparison when the production account and legal stories ship.

## Administer named wheels

Open [Edit](http://127.0.0.1:6024/?path=/story/pages-administration-named-wheels--edit)
to compare the nine stock names with Morning ink and Evening ink. Choose a design
and collection on either row, then save or cancel that row. **New wheel** keeps
the selected pairing and starts with a blank name. Visit
[Create](http://127.0.0.1:6024/?path=/story/pages-administration-named-wheels--create)
to start there. A new wheel starts hidden from the tasting picker.

Use [Conflict](http://127.0.0.1:6024/?path=/story/pages-administration-named-wheels--conflict)
and [Interrupted](http://127.0.0.1:6024/?path=/story/pages-administration-named-wheels--interrupted)
to check recovery while keeping the entered name. **Back to tastings** returns
to the local tasting shortcut. Storybook uses in-memory examples. Reload to reset.
The website's protected administration page saves names and assignments in Django.
Repeated design and collection pairs never duplicate the design catalog row.

## Tasting wheels

Use [Wheel availability](http://127.0.0.1:6024/?path=/story/pages-administration-wheel-availability--desktop) to compare Desktop, Phone, Reordered, Saving, Failed Order, Unconfirmed, Conflict and Change Default. Drag Citrus first or tap its handle and then Shino. Move Ripple pools above Glazed Cup with the arrow keys. The two groups number visible rows independently. Open Reordered in both Style gallery and Tasting wheels to check a single premium sequence with Ripple pools first and Cloudy Mountains still active. Switch Tea Room off and on with Space, select it as default and check that its switch locks. The stories use local state. The gateway page posts to Django's protected form. Under Organisms / Style gallery, Without Tea Room keeps Glazed Cup and Lotus folio under Premium wheels. No Premium hides the entire group and Single Preview limits navigation to one sample.

The Django page uses a separate entry built by `npm run admin:build` before development and production builds. After changing the entry in a running local container, run `docker compose exec web npm run admin:build` from the repository root and reload the page.

Open the [desktop gallery](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--desktop) or the [Ukrainian phone gallery](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--phone). Hover over a wide-screen illustration to preview Taste profile and Taste evolution 3D. Move away to stop. Touch, narrow screens and reduced motion keep a still wheel. Current TeaWheel locked sample sheets show the fixed Yunnan Dian Hong session. Earlier sample sheets retain Spring Mist. With access, selecting a card switches to that published wheel.

[Removed aromas](http://127.0.0.1:6024/?path=/story/pages-live-tasting-wheel-switch--removed-aromas) opens a draft after a change from Tea Room to Glazed Cup. Undo restores the previous assignments. [Saved Lotus](http://127.0.0.1:6024/?path=/story/pages-review--saved-lotus) and [Former premium](http://127.0.0.1:6024/?path=/story/pages-review--former-premium) show read-only artwork when the picker is unavailable.

## Tasting profiles

Search for **Dian Hong** in the wheel catalog to open **Honey and malt** in Wheel, 2D and 3D.
The sample has eight infusions and 38 observations. In Shino 3D, select Malt to see seven
connections. The same story supplies the offline prints for all eight current TeaWheel designs.

Open **Fine lines** in [Profile scene](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--fine-lines),
[Live tasting wheels](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--fine-lines)
or [Review](http://127.0.0.1:6024/?path=/story/pages-review--fine-lines).
[Shared fine lines](http://127.0.0.1:6024/?path=/story/pages-review--shared-fine-lines)
opens the Ukrainian phone example. Jasmine connects all six infusions, Moss
skips 4, Lemon skips 3 and 4, and Coffee has three isolated marks. Choose All
or inspect a cell to clear the lines.

Compare [Watercolor Profile](http://127.0.0.1:6024/?path=/story/pages-review--watercolor-profile)
and [Watercolor Tower](http://127.0.0.1:6024/?path=/story/pages-review--watercolor-tower)
with all six Spring Mist infusions. Under Organisms / Profile scene, use
Watercolor, Brush Wakes and Sparse Ink to inspect the washes and Ink Currents
to check the unchanged Full wheel. [Brush Wakes](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--brush-wakes)
selects the published Ink currents wheel and visits both projections with infusion 3 selected.
[Preview Only](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--preview-only)
opens the fixed 3D sample first. Switch to Taste profile to see the companion
print. Both prints use Spring Mist in English, Ukrainian and Czech.

These six permanent stories open the same Spring Mist tasting on a pinned wheel with six infusions. Use the language and viewport menus to compare the desktop and phone layouts in English and Ukrainian.

| Page | Full wheel | Taste profile · infusion 3 | Taste evolution 3D · all infusions |
| --- | --- | --- | --- |
| Live tasting | [Spring Wheel](http://127.0.0.1:6024/?path=/story/pages-live-tasting--spring-wheel) | [Spring Profile](http://127.0.0.1:6024/?path=/story/pages-live-tasting--spring-profile) | [Spring Tower](http://127.0.0.1:6024/?path=/story/pages-live-tasting--spring-tower) |
| Review | [Spring Wheel](http://127.0.0.1:6024/?path=/story/pages-review--spring-wheel) | [Spring Profile](http://127.0.0.1:6024/?path=/story/pages-review--spring-profile) | [Spring Tower](http://127.0.0.1:6024/?path=/story/pages-review--spring-tower) |

The plan shows eight measured points. The tower shows 42 occurrences across 20 aromas. Trace **Light honey**, select a single table cell, switch projections and inspect the same observation. Select infusion 6 and return to Full wheel to check the selected group after the badges wrap. Check that infusion 1 lies on the wheel. Choose **All** and verify that the working infusion stays unchanged when you return to the wheel.

- **Pages / Selections** covers Profile Strengths and Untracked Tower. Compare Mixed Strengths and Session Strength on the editing wheel. In Profile Strengths, Fig has an explicit 4 and Light honey is unset. Their radii match and their descriptions differ.
- **Pages / Live tasting** covers Empty Profile, Sparse Profile, Guest Profile, Pending Profile and Phone Tower. In Sparse Profile, select the second infusion for the two-aroma return.
- **Pages / Review** covers Long Tower, Shared Profile, Shared Tower, Pending Draft and Shared Missing Wheel. Public Loading and Public Unavailable show access changes.
- **Molecules / Profile controls**, **Organisms / Profile scene**, **Organisms / Profile panel** and **Templates / Profile workspace** isolate the controls, drawing, scrolling and layout. Try Sparse for gaps, Long Name for the compact scroll and Transition for reversible motion.

The catalog tests exercise camera controls, reduced motion, accessibility, touch and drawing failure. The [browser journeys](../verification/README.md) additionally check draft persistence, saved geometry and public access with the disposable server.

## Guest sign-in

Open [Molecules / Provider actions](http://127.0.0.1:6024/?path=/story/molecules-provider-actions--sign-in)
for the round buttons. Inspect each image, hover name and focus ring. Tab through Google,
Facebook and GitHub, then use Enter. Repeat on the Ukrainian phone and Czech examples.
The selection below the row is local to Storybook.

In [Pages / Live tasting / Guest Sign In](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-sign-in),
open Sign in and check that all four notice links precede the same buttons. Escape
returns focus to the trigger. In [Guest Details](http://127.0.0.1:6024/?path=/story/pages-live-tasting--guest-details)
the buttons work directly. Check the Ukrainian and Czech examples, including the
scrollable panel at 320 × 568. Guest Sign In Session Failure restores the choices
after Retry with Lemon still selected. Use the mock gateway for the actual redirects.

## Privacy

Open [Pages / Privacy / Active](http://127.0.0.1:6024/?path=/story/pages-privacy--active) at 390 × 844 and 1440 × 900 in all three languages. Toggle notes, cancel and confirm revocation, issue a replacement, change the sign-out preference, cancel and confirm draft deletion. Check keyboard focus after each confirmation and Escape. The story uses the production drawer with in-memory callbacks and a simulated clipboard.

Notes Visible, Private And Empty, Pending Save, Loading, Retry and Guest Draft isolate the other states. Retry restores the controls. Pending Save explains why deletion is unavailable. Use Pages / History / Bin for purge confirmation and Pages / Review for owner actions.

Open [Pages / Settings / Member](http://127.0.0.1:6024/?path=/story/pages-settings--member) to try the same local controls directly. Compare Guest, Pending, Empty, Loading, Storage Error and Confirm. Check the return action after clearing a draft. Pages / History / Profile shows the member path to Account and Settings. Pages / Member Drawer / Guest shows guest access. Open Pages / History / Drawer to inspect the four document links at the bottom of the menu.

## Czech ceremony

Use Pages / Live tasting / Czech ceremony to compare Limetka and Vápno in
two nálevy. Change the intensity, open the details, read the notes, then use
the profile and 3D tabs. Compare Pages / Review / Czech review and Czech
public. Czech offline shows the temporary English fallback for a legacy
wheel. Czech assignment opens the matrix. Pages / History / Czech history
shows Citron and Citronová kůra under one ID. Preview language changes are
local to the catalog. See the [review guide](../../openspec/changes/archive/2026-12-26-add-czech-language/terminology.md).


## Cloudy Mountains

Use the permanent `organisms-aroma-circle-cloudy-mountains--` stories.
`overview` and `lemon` use the selected study's Orchid, Peach and Light
honey fixture. `phone` and `phone-lemon` show the Ukrainian compact face.
`compact` and `focused` straddle the 620 px boundary. `empty`, `read-only`
and `missing-landscape` cover Czech inspection and graceful image failure.

Check `organisms-profile-scene--cloudy-mountains-profile` and
`organisms-profile-scene--cloudy-mountains-tower` for the detailed geometry.
`organisms-style-gallery--cloudy-mountains` selects the fifth free card by
keyboard. In that group compare One Free, Two Free, Without Tea Room, Free
and Phone. Open `pages-administration-wheel-availability--cloudy-mountains`
to switch defaults without altering the samples.

For the full screens, open the following permanent Storybook IDs.

- `pages-history--guest` features Shino between Citrus and Ripple pools at 27/46/27 on desktop. On phones Shino sits above both. Its Guest Profile and Guest Evolution stories follow the same eight infusions. The Cloudy Mountains
  live tasting below shows the published edition and its interactive wheel.
- `pages-tasting-wheels--desktop` and `pages-tasting-wheels--phone` show the
  nine published examples. In `pages-tasting-wheels--cloudy-mountains` the taster
  switches from Glazed Cup and keeps every observation.
- `pages-live-tasting--cloudy-mountains` has Orchid, Peach and Light honey
  selected in infusion 2. Compare `cloudy-guest`, `cloudy-phone`,
  `cloudy-styles-off`, `cloudy-missing-decision`, `cloudy-pending` and
  `cloudy-recovery` under the same prefix.
- `pages-review--cloudy-mountains` switches from All to the first infusion
  and back. Compare `cloudy-profile`, `shared-cloudy-mountains`,
  `shared-cloudy-tower` and `cloudy-missing-edition` under that prefix.
  Public review uses the saved root and revision. A damaged private wheel
  keeps the tasting details visible alongside Retry.

## Glazed Cup inspection

In Pages / Review and Pages / Live tasting, **Pearl trails** and **Glaze
ribbons** use the six infusions in `profile/glazedCup.ts`. Check the 39
occurrences on the same wheel before and after a save. Trace Moss and
confirm that its ribbon breaks at infusion 4. **Public glaze ribbons**
resolves the drawing from revision 3 alone. Organisms / Profile scene
adds untracked, sparse, dense, empty and graphics recovery examples.
The earlier Flowing hues examples keep their 32-point fixture.

## Choosing aromas

In Pages / Live tasting, try Shino, Citrus and Flowing hues. On a detailed
Shino, Cloudy Mountains or Citrus wheel, hover over a family or subgroup, then leave it.
Only that band changes. Choose aromas on the rim. On Glazed Cup, open a
subgroup in the center and check that Tab stops once per aroma. The
Selections panel has no family selector.

Use the phone viewport in Pages / Live tasting for Shino, Citrus and Flowing
hues. Open a family or subgroup, then repeat the opener or press Escape to
return. Check that the list and selected chips can each scroll in short
landscape. The guest landing sample uses three independent aroma toggles.

Compare Pages / Review / Saved Shino phone, Saved Citrus, Shared Citrus,
Flowing hues and Shared Flowing hues. Switch infusions and inspect a group.
Read-only lists show selected aromas without pick or intensity controls.

### Scroll panel appearances

Use the `appearance` control under **Organisms / Scroll panel** to compare
**Rolled Paper**, **Pale Bamboo** and **Celadon Silk** against Woven. See also **Comparison** and
**Compact**. Toggle More fields and Artwork to inspect independent scrolling.
**Pages / Live tasting / Hanging scrolls** uses Celadon silk on Details and
Selections. Switch infusions and open Details on a phone to check the green
rules. Review and tracing examples retain the default woven treatment.

### Tasting history calendar

Use **Organisms / Activity calendar** for the shared controls, keyboard focus,
loading and retry states. **Pages / History / Calendar** renders the member
timeline on 29 December 2026 with 13 December tastings across nine days.
Hover or focus 19 December to inspect the three teas. Activate it to narrow
the cards, then remove the Day chip. Calendar Phone, Preview, Selected, Retry,
Loading, Busy Month, Empty Month and Six Weeks cover the other states.
The local responses apply the same date bounds and page size as member history.

### Sea of mist

Open **Tea views / Wheel catalog / Reading pane** and select Cloudy Mountains.
The wheel is locked. The 2D and 3D tabs use the production scene.
Choose Sea of mist for the 39 Spring Mist readings. Use the arrow keys to orbit and Home to reset.
In **Organisms / Profile scene**, compare **Sea Of Mist** and **Sea Of Mist Tower**
with **Edited Mist** and **Edited Mist Tower**. Jasmine recedes and Coffee and
Moss grow. Open **Single Infusion Mist** and tilt from the side to overhead.
The eight readings share one cloud without loops, strands or holes.
Compare its painted crests with **Sea Of Mist**. Orbit to check that the
ink curls turn with the cloud and disappear behind its nearer side.
Use **Ink rim** under Cloudy Mountains → 3D for the approved six-infusion
pose without names. Hold a drag, then release. Detail stays constant and
only the upper surfaces carry the picture. The Dian Hong showcase retains
its separate eight-infusion sample.
Dense, Sparse, Empty and Session Mist cover long tastings, gaps,
empty groups and unnumbered picks. The original Cloudy Mountains Profile
and Tower stories keep their separate 32-point fixture.

Check **Pages / Tasting wheels / Cloudy Mountains Live Preview** with a mouse
and reduced motion. Check **Pages / Review / Cloudy Profile** and **Shared
Cloudy Tower** for read-only inspection. The earlier prints remain available
for the [wheel](wheelCatalog/prints/cloudy-mountains-wheel.jpg),
[profile](wheelCatalog/prints/cloudy-mountains-profile.jpg) and
[tower](wheelCatalog/prints/cloudy-mountains-tower.jpg).

### Square masonry

Open **Organisms / History album / Square Masonry** for six saved tastings.
Spring Mist has 40 aromas. At 880 px Jade Dew starts 16 px below Golden
Yunnan on the right. At 758 px the cards follow one another in timeline
order. Use **Pages / History / Square Masonry** to filter the same records,
then clear the filter and check keyboard order. Switch languages and resize
to check the footer of the last card in each column.

### Saved profiles in tasting history

Use **Pages / History / Square Album** to check the six mixed publications in
the 880 px results area. Switch among English, Ukrainian and Czech. Spring Mist
has ten distinct chips and 23 outer observations. The whole card links to the
saved tasting, including the passive square. Check the focus outline with Tab.
**Album Untracked** omits the count, rating and producer. **Album Unavailable**
shows a missing face and keeps the link available. **Calendar**, **Busy Month**, **Desktop**, **Phone**,
**Loading**, **Failure**, **No Results** and **Empty Month** cover the frame.

**Organisms / History album** exercises missing numbers, an empty group and long
labels. **Many Aromas** shows chips wrapping below the top-right square.
**Organisms / Profile preview** covers two records sharing a face,
unavailable artwork, unnumbered sets and the 20-infusion drawing. The
thumbnail renders only when it approaches the viewport.

Shino → 3D → Kiln freckles opens the production ProfileScene and inspection panel with the six-infusion Tieguanyin fixture. Check the standard Shino Tower for view transitions and the companion phone, single, untracked, empty, unavailable and focused stories for individual states.

**Shino → 3D → Iron seam** opens the production scene with Almond selected.
Follow the seam from infusion 1 through 4, then find the separate freckle at 6.
Rotate the cup to hide the stroke, press Home to return, or choose All to clear
it. The same fixture is available in Pages / Live tasting / Iron seam and
Pages / Review / Shared iron seam. [Open Iron seam](http://127.0.0.1:6024/?path=/story/organisms-profile-scene--iron-seam).
