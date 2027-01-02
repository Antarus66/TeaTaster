# Application scenario evidence

Candidate `d1d9487db1b1863a473c152e2708b994e1e17c5d`. The [original inventory](../../../../testing/backend/reference/scenarios.json) comes from `4e25840`.
The numbered rows preserve its exact order. The result applies to the stated scenario, including its original wording.
The linked revision in each row leads to the relevant execution record. Cross-feature rows can use more than one suite.
The [backend](backend-results.md), [client](frontend-results.md) and [platform](platform-results.md) reports describe the procedures and limitations.

This inventory checks local behavior. It gives no production approval. A difference from an original specification can also exist in the original implementation.
The additional harness and proposed changes appear [after the application rows](#additional-scope).

## Counts

| Specification | Pass | Fail | Blocked | Unverified | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| [account-access](#account-access) | 11 | 0 | 0 | 0 | 11 |
| [application-platform](#application-platform) | 22 | 0 | 0 | 0 | 22 |
| [aroma-tasting-layout](#aroma-tasting-layout) | 42 | 0 | 0 | 0 | 42 |
| [atomic-components](#atomic-components) | 33 | 0 | 0 | 0 | 33 |
| [component-catalog](#component-catalog) | 7 | 0 | 0 | 0 | 7 |
| [design-system-verification](#design-system-verification) | 4 | 0 | 0 | 0 | 4 |
| [design-tokens](#design-tokens) | 10 | 1 | 0 | 0 | 11 |
| [frontend-compatibility](#frontend-compatibility) | 33 | 2 | 0 | 0 | 35 |
| [infusion-selection](#infusion-selection) | 35 | 0 | 0 | 0 | 35 |
| [tasting-drafts](#tasting-drafts) | 21 | 0 | 0 | 0 | 21 |
| [tasting-history](#tasting-history) | 41 | 0 | 0 | 0 | 41 |
| [tasting-profiles](#tasting-profiles) | 25 | 0 | 0 | 0 | 25 |
| [tasting-sharing](#tasting-sharing) | 16 | 0 | 0 | 0 | 16 |
| [tasting-storage](#tasting-storage) | 34 | 0 | 0 | 0 | 34 |
| [tasting-wheel](#tasting-wheel) | 34 | 0 | 0 | 0 | 34 |
| [tea-collection](#tea-collection) | 18 | 0 | 0 | 0 | 18 |
| [wheel-catalog](#wheel-catalog) | 7 | 0 | 0 | 0 | 7 |
| Total | 393 | 3 | 0 | 0 | 396 |

## account-access

[Specification](../../../specs/account-access/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 001 | Social identity | Repeat login | pass | [d1d9487d](backend-results.md) | SocialTests.test_callbacks repeats each login. The same account ID survives sign-out. |
| 002 | Social identity | Cancelled callback | pass | [d1d9487d](backend-results.md) | SocialTests.test_callbacks rejects cancelled and invalid state. auth.spec.js:44 reopens the chooser. |
| 003 | Session lifecycle | Logout | pass | [d1d9487d](backend-results.md) | SessionTests.test_csrf_logout rejects the old session cookie. auth.spec.js:5 checks a reload. |
| 004 | Session lifecycle | Untrusted write | pass | [d1d9487d](backend-results.md) | SessionTests.test_csrf_logout and the HTTP probe reject a write without CSRF proof. |
| 005 | Role boundaries | Admin boundary | pass | [d1d9487d](backend-results.md) | AccessTests.test_roles and test_administration_requires_both_flags compare anonymous, member, staff and superuser access. |
| 006 | Role boundaries | Administrator review | pass | [d1d9487d](backend-results.md) | Registration tests check admin availability, inspection and write restrictions. PaperBackgroundTests checks the signed-in page. |
| 007 | Role boundaries | Another owner | pass | [d1d9487d](backend-results.md) | AccessTests.test_roles exercises the alternate owner field. privateLists.spec.js:13 separates two members. |
| 008 | Provider sign-in entry points | Choose from the header | pass | [d1d9487d](frontend-results.md) | auth.spec.js:5 checks header login and logout with each provider. |
| 009 | Provider sign-in entry points | Choose directly from tasting Details | pass | [d1d9487d](frontend-results.md) | auth.spec.js:16 checks all three providers from Details. No automatic tasting POST occurs. |
| 010 | Provider sign-in entry points | Authentication is temporarily unavailable | pass | [d1d9487d](frontend-results.md) | auth.spec.js:57 retains the draft and retries the session. |
| 011 | Provider sign-in entry points | Provider declines or the guest cancels | pass | [d1d9487d](frontend-results.md) | auth.spec.js:44 closes the chooser after cancellation. SocialTests.test_callbacks checks denial. |

## application-platform

[Specification](../../../specs/application-platform/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 012 | Containerized workspace | Fresh checkout | pass | [d1d9487d](platform-results.md) | Base Compose starts on an empty volume. Check home, readiness and the seeded wheel on the gateway. |
| 013 | Containerized workspace | Restart | pass | [d1d9487d](platform-results.md) | Recreate the base project with its original volume. Compare the complete current wheel digest before and after. |
| 014 | API readiness | Unavailable database | pass | [d1d9487d](platform-results.md) | Stop only the disposable database. Readiness gives 503, then 200 after recovery. Repeat with a pending tea migration. |
| 015 | Discoverable interface | Browse operations | pass | [d1d9487d](platform-results.md) | docs.spec.js:2 opens both schema readers through the gateway. The harness compares all operations and security requirements. |
| 016 | Non-production source reload | Frontend edit | pass | [d1d9487d](platform-results.md) | Add a temporary heading attribute in the exported source. The open page receives it on development, test and callback stacks. |
| 017 | Non-production source reload | API edit | pass | [d1d9487d](platform-results.md) | Change the ready view in the disposable mount. Observe the marker in the API log, 200 readiness and unchanged wheel digest. |
| 018 | Non-production source reload | Browser test isolation | pass | [d1d9487d](platform-results.md) | Test Compose alone contains mock_wsgi. Check its gateway binding, missing callback port and live reload. |
| 019 | Deployment isolation | Deployment | pass | [d1d9487d](platform-results.md) | Base containers have no mounts or reload flag. Edits to the export leave the rendered heading and API unchanged. |
| 020 | Private API cache policy | Private responses | pass | [d1d9487d](backend-results.md) | PrivateAPI.test_private_headers and the HTTP probe check success, empty and bodyless responses. |
| 021 | Private API cache policy | Rejected access | pass | [d1d9487d](backend-results.md) | PrivateAPI.test_private_headers and privateLists.spec.js:13 cover denied reads, invalid requests and owner isolation. |
| 022 | Private API cache policy | Existing cache boundaries | pass | [d1d9487d](backend-results.md) | Sharing.test_public_lifecycle, session tests and deployment checks cover public, session and static headers. |
| 023 | Bounded private list responses | Traversal | pass | [d1d9487d](backend-results.md) | PrivateAPI.test_collection_contract and test_bin_and_purge follow tied keys across pages, including 201 trash records. |
| 024 | Bounded private list responses | Invalid continuation | pass | [d1d9487d](backend-results.md) | PrivateAPI.test_collection_contract rejects malformed, wrong-owner, stale, wrong-scope and wrong-filter cursors. |
| 025 | Frontend response protections | Effective headers | pass | [d1d9487d](platform-results.md) | Deployment rehearsal and privacy browser checks compare framing, MIME and policy headers for public, private and error documents. |
| 026 | Frontend response protections | Content policy rollout | pass | [d1d9487d](platform-results.md) | Privacy rehearsal starts with report-only policy. Release decision tests require separate operator and host evidence. |
| 027 | Frontend response protections | Policy regression | pass | [d1d9487d](platform-results.md) | Privacy rehearsal returns to report-only mode and exercises a previously opened tab. |
| 028 | Frontend response protections | Equivalent policy modes | pass | [d1d9487d](platform-results.md) | Privacy rehearsal compares direct and gateway documents and hostile request overrides in both modes. |
| 029 | Frontend response protections | Enforcement evidence | pass | [d1d9487d](platform-results.md) | Privacy rehearsal checks zero application violations and active negative controls. Deployment release tests reject missing host evidence. |
| 030 | Document-specific style authorization | Initial render and navigation | pass | [d1d9487d](platform-results.md) | Privacy browser checks exercise the first render, hydration, overlays and navigation in both modes. |
| 031 | Document-specific style authorization | Document isolation and caching | pass | [d1d9487d](platform-results.md) | Privacy checks compare document nonces, repeat visits, conditional requests and client navigation. |
| 032 | Document-specific style authorization | Missing authorization and error pages | pass | [d1d9487d](platform-results.md) | Privacy controls check malformed and missing authorization, policy fallback and application error pages. |
| 033 | Document-specific style authorization | Unexpected styling | pass | [d1d9487d](platform-results.md) | Privacy browser controls inject foreign, absent and inline styles. Check blocked effects and bounded diagnostics. |

## aroma-tasting-layout

[Specification](../../../specs/aroma-tasting-layout/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 034 | Viewport-sized tasting screen | Opening or resizing the tasting screen | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:21,207 checks document overflow and workspace regions across viewport sizes. browser/print.spec.js:94 checks wheel bounds. |
| 035 | Persistent selected aromas | Preview and selection | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:98 checks hover 525, idle 450, selection 700, no text stroke, persistent 3px border. Source review AromaCircle.tsx:124 uses the wheel highlight and border tokens. |
| 036 | Persistent selected aromas | Wheel focus | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:71 checks adjacent taps, transparent tap highlight and no outline. browser/app.spec.js:98 checks visible Tab underline. |
| 037 | Persistent selected aromas | Selecting an aroma | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:22 selects Raspberry, translates its chip and removes it. tests/app.test.jsx:6 checks removal. |
| 038 | Persistent selected aromas | Full-height wheel and infusion controls | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:198 checks left tracking, right chip and full-height SVG. browser/responsive.spec.js:207 checks member controls. Boards 1 and 10 show populated and empty trays. |
| 039 | Persistent selected aromas | Stable centered wheel | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:158 measures centered wheel and wrapping before and after chip changes. browser/responsive.spec.js:207 checks the same bounds after infusion edits and validation. |
| 040 | Persistent selected aromas | Selection exceeds available space | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:94 selects all 142 choices, scrolls the tray to the last chip and checks document height in both locales across four sizes. |
| 041 | Persistent selected aromas | Picking across rings | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:79 checks English toggles. Supplemental check taps Лимон, Солодкий, Свіжий, Лимон. Lemon resets to 450 and loses its chip. Each other choice retains 700 and one chip. |
| 042 | Persistent selected aromas | Changing language and size | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:22 checks translated chip identity. browser/print.spec.js:3,94 measures bilingual label overlap at all weights and resizes with 142 active choices. |
| 043 | Persistent selected aromas | Removing a choice | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:108,158 checks repeated Lemon and removal. browser/responsive.spec.js:294 checks that removal from group 1 retains the active highlight in group 2. |
| 044 | Persistent selected aromas | Selection takes precedence | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:98 checks selected weight during hover and after leaving. Source review AromaCircle.module.css:61–72 restricts preview styling to aria-pressed=false. |
| 045 | Printed wheel overview | Ukrainian overview | pass | [d1d9487d](frontend-results.md) | tests/layout.test.js:18 checks 14 start angles, 120 outer, 10 taste and 12 character choices with unique bilingual IDs. Board 18 captures the Ukrainian wheel. |
| 046 | Printed wheel overview | Nested and direct choices | pass | [d1d9487d](frontend-results.md) | tests/layout.test.js:18 checks all sector spans and caramel, coffee and dark chocolate in the final 18. tests/arcLabel.test.jsx:33 checks subgroup bands. |
| 047 | Printed wheel overview | Family hierarchy | pass | [d1d9487d](frontend-results.md) | tests/arcLabel.test.jsx:10,33 checks centered arcs, orientation, 28/18 sizes and 400 weight. browser/print.spec.js:3 checks label overlap in both languages. |
| 048 | Wheel navigation | Narrow screen | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:62 covers inert categories. Supplemental check taps Fruits at 390×844, checks unchanged wheel bounds and no picks. It then taps Lemon, removes its chip and opens language controls without page scrolling. |
| 049 | Wheel navigation | Fixed wheel interaction | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:158 checks no scale. Supplemental check compares wheel transforms before and after drag and scroll on guest, live, saved and public pages. It checks absent zoom/reset and live keyboard selection. |
| 050 | Tasting workspace regions | Desktop reference | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:192,207 asserts 48px header, 840px wheel at (300,54), 270px panels at x=14 and 1156, and no document overflow. |
| 051 | Tasting workspace regions | Paired hanging scrolls | pass | [d1d9487d](frontend-results.md) | Boards 1, 10 and 18 show paper and panel ornament. browser/responsive.spec.js:207 checks paired rollers and separate landscapes. browser/print.spec.js:60 checks paper interaction. |
| 052 | Tasting workspace regions | Reading and changing an infusion | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:158 checks active markers. .storybook/catalog.spec.mjs:100 checks empty group and removal. Boards 12, 13 and 16 cover localized rows and separators. |
| 053 | Tasting workspace regions | Ink landscapes yield to content | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:151,189,306 checks wash collapse, unchanged scroll distance, visible Save and an unaffected neighboring panel. |
| 054 | Tasting workspace regions | Long form and long selection list | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:189 opens the crowded 20th group, reaches the last badge, then checks New tea with focus and unchanged wheel and tracking. |
| 055 | Tasting workspace regions | Narrow portrait workspace | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:40,124 checks guest and member disclosure, retained edits, summary and picks. browser/responsive.spec.js:249–280 checks hidden ornaments and bounded layout. Boards 12–13. |
| 056 | Tasting workspace regions | Tablet and intermediate widths | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:249–281 checks tablet rotation, one frame, details values, error and active group. .storybook/catalog.spec.mjs:167 checks staged choices across rotation. |
| 057 | Tasting workspace regions | Short landscape and resizing | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:207,360 tests 740×360 side-by-side controls, earlier draft values, rotation and the last of 40 chips without document scrolling. |
| 058 | Tasting workspace regions | Phone reference | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:267 measures 358px wheel, 16px inset and 44px switch at 390×844. Boards 12–13 check both locales. See also browser/phone.spec.js:40. |
| 059 | Tasting workspace regions | Reduced usable height | pass | [d1d9487d](frontend-results.md) | tests/phone.test.js:19 checks wheel shrinkage. browser/phone.spec.js:40,193 tests simulated keyboard height, invalid fields and Save. browser/responsive.spec.js:360 reaches the last chip. |
| 060 | Tasting workspace regions | Live view tabs and panel boundaries | pass | [d1d9487d](frontend-results.md) | browser/profile-live.spec.js:17,65,114,152 tests tab defaults, canceled slider, hidden edit actions, group restoration, pending lock and phone tracing. |
| 061 | Compact live tasting details | Desktop entry | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:207 checks 28px faces, 48px Notes, 6px measurement gap and reachable Save. Boards 1 and 18 cover field order and alignment. |
| 062 | Compact live tasting details | Touch and translation | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:40,193 covers errors and retention. Supplemental check measures four separated, outlined, aligned ≥44px inputs at 390 and 320 in both locales. It checks last-field reach, error focus and retained values. |
| 063 | Compact live tasting details | Inline creation and validation | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:40 taps New tea, triggers missing-name validation and cancels. .storybook/catalog.spec.mjs:189 checks focus and fixed wheel. |
| 064 | Compact live tasting details | Balanced divider in wide member details | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:124 measures 18px above and below the divider at heights 781 and 900, no footer rule and fully visible Save. |
| 065 | Compact live tasting details | Short wide member details | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:124,151 checks compact 6px spacing at 780, no Save rule and visible footer at 725. browser/responsive.spec.js:207 checks reflow. |
| 066 | Optional intensity on the live aroma wheel | Ordinary selection stays fast | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:223 tests Enter and Space. browser/intensity.spec.js:10,66 covers normal click, touch and removal after rating. AromaList.tsx:113 renders the localized hint. |
| 067 | Optional intensity on the live aroma wheel | Choose in a single gesture | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:66 covers touch drag to 5. Supplemental check holds Lemon, crosses Rose and releases on 4. The wheel selects only Lemon, the chip reads 4 and the slider closes. |
| 068 | Optional intensity on the live aroma wheel | Choose after releasing the hold | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:10 checks a tentative 4, cancellation and commit. Supplemental check reopens a recorded 2, releases in place, then drags to 4 with the previous chip still visible until release. |
| 069 | Optional intensity on the live aroma wheel | Reset using zero | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:134 checks reset without creating picks and retention of other scores. browser/intensity.spec.js:10 resets the slider and checks a plain chip after reload. |
| 070 | Optional intensity on the live aroma wheel | Keyboard entry | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:112 and browser/profile-live.spec.js:17 check numeric entry and reset. Source review useIntensity.tsx:178 rejects modifiers, repeats and non-leaf input. |
| 071 | Optional intensity on the live aroma wheel | Cancel safely | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:10,66 covers Escape, outside, resize and touch cancellation. Supplemental check checks mid-hold infusion change, simulated cross-tab draft replacement and delayed save lock without stray picks. |
| 072 | Optional intensity on the live aroma wheel | Scope and layout | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:112 covers pending lock. Supplemental check checks holds on locked, guest, saved and public wheels and live non-aromas. Edge popups fit both locales at 1440,390,320 without wheel movement. |
| 073 | Guest tasting Details sign-in footer | Wide tasting workspace | pass | [d1d9487d](frontend-results.md) | browser/auth.spec.js:16,57 covers the sign-in footer and retry. Supplemental check checks note, noninteractive wash and footer order at 1440 and 1150. It simulates a 176px available panel height to scroll to the final provider. |
| 074 | Guest tasting Details sign-in footer | Phone Details disclosure | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:124 and .storybook/catalog.spec.mjs:82 check disclosure, guidance and provider visibility. browser/responsive.spec.js:360 checks return and retained picks after rotation. |
| 075 | Guest tasting Details sign-in footer | Guest becomes a member | pass | [d1d9487d](frontend-results.md) | browser/auth.spec.js:16 tests all three provider transitions to member Save without posting any tasting. browser/save.spec.js:5 checks claimed draft before save. |

## atomic-components

[Specification](../../../specs/atomic-components/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 076 | Independent component composition | Consistent controls | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:49 checks disabled/busy semantics. Supplemental check mounts production Panel and PaperDialog with all four actions in a form, compares computed theme and focus, and counts callbacks and unintended submits. |
| 077 | Independent component composition | Compact touch layout | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:40 covers phone controls. Supplemental check measures nonoverlapping ≥44px icon, compact field, rating star, brewing and removal targets on touch layouts. |
| 078 | Independent component composition | Labeled input and rating | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:49,147 checks linked errors and toggle to null. browser/responsive.spec.js:222,284 uses Space twice. Source review molecules.tsx:139 exposes a polite score label. |
| 079 | Flavor and filter variants | Flavor sizes | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:140,239,247 checks history 22px, live 26px and 6px gap. Source review components.module.css:192–236 sets type, reserved marker spacing and colors. |
| 080 | Flavor and filter variants | Applied filter | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:83,108 checks one localized filter removal and criterion only. Source review design-system/components.module.css:237 sets nowrap, border and body size. |
| 081 | Flavor and filter variants | One target across the chip | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:245 tests label, cross and padding clicks, centered wrapping, cursor and hover. tests/atomic.test.jsx:108 checks callback counts without submission. |
| 082 | Flavor and filter variants | Keyboard and touch access | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:245 checks Enter, Space and title. tests/atomic.test.jsx:108 checks the hidden cross. Supplemental check measures two adjacent Ukrainian removal targets for ≥44px and no overlap. |
| 083 | Flavor and filter variants | Informative choices | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:108 counts two removable controls and checks inert saved choices. Source review design-system/molecules.tsx:70 renders plain Chip for non-live variants. |
| 084 | Controlled composition | Two independent groups | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:83 checks the second occurrence ID and infusion. browser/tracking.spec.js:108 retains the other occurrence. tests/atomic.test.jsx:108 checks read-only behavior. |
| 085 | Icon-only actions | Discover and operate an action | pass | [d1d9487d](frontend-results.md) | stories/Atoms.stories.tsx:23 covers labeled and disabled icons. Source review design-system/atoms.tsx:30–62 uses the localized action name for its tooltip. browser/collection.spec.js:4 uses named row actions. |
| 086 | Independent ink landscapes | Render a named scene | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:282,344 checks proportional standalone art and all ten local images with bilingual gallery captions. Source review Landscape.module.css maps stable scene names to assets. |
| 087 | Independent ink landscapes | Decorative behavior | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:282 aborts the plum image, checking no image element, no focus, hidden semantics and no pointer interception. |
| 088 | Self-contained hanging scroll panel | Mount one panel independently | pass | [d1d9487d](frontend-results.md) | tests/scrollPanel.test.jsx:9 counts title and input only in the bare frame. design-system/ScrollPanel.stories.tsx:67 shows two framed regions beside a plain Panel. |
| 089 | Self-contained hanging scroll panel | Resize a scroll | pass | [d1d9487d](frontend-results.md) | tests/scrollPanel.test.jsx:9 preserves the same named Ukrainian region, input, edit and focus through compact mode. .storybook/catalog.spec.mjs:306 checks a 3px rule. |
| 090 | Closing wash yields to content | Content grows and contracts | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:306 checks independent collapse and return, identical scroll extent, preserved edit and reachable focused footer. |
| 091 | Closing wash yields to content | Live tasting uses the shared panel | pass | [d1d9487d](frontend-results.md) | stories/LiveTasting.stories.tsx:29,76 checks hills, valley and group changes. browser/responsive.spec.js:207 and browser/print.spec.js:158 cover validation, removal and unchanged geometry. |
| 092 | Closing wash yields to content | Desktop tasting landscapes reach the paper edges | pass | [d1d9487d](frontend-results.md) | stories/LiveTasting.stories.tsx:29 checks artwork bounds and transparent gradient ends. Source review ScrollPanel.module.css:49–94 extends the tray while restoring its inset. Boards 4 and 8 show saved results. |
| 093 | Optional intensity indicator | Mixed selections | pass | [d1d9487d](frontend-results.md) | stories/LiveTasting.stories.tsx:52 mixes rated Lemon and unrated Light honey. tests/tray.test.jsx:7 checks plain and rated chips. Source review components.module.css:209–235 reserves space and draws 18px markers. |
| 094 | Optional intensity indicator | One announcement and no extra action | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:7 checks a single accessible strength and no marker action. browser/intensity.spec.js:66 tests marker taps. Source review i18n/locales/{en,ua}.json:45 provides localized names. |
| 095 | Compact aroma intensity slider | Describe the aroma in the tea | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:237 checks changing values. Supplemental check checks all six exact visible captions, numbered value text and constant popup bounds in both locales at 1440×900, 390×844 and 320×568. |
| 096 | Compact aroma intensity slider | Preview before committing | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:237 checks commit count and no submit. Supplemental check drags from 2 to 4 with the original 2 still on the chip, releases, repeats 4 and resets to 0 without deselection. |
| 097 | Compact aroma intensity slider | One accessible slider | pass | [d1d9487d](frontend-results.md) | tests/atomic.test.jsx:237 checks named slider, value text, Enter, Space and Escape. browser/intensity.spec.js:10 checks ArrowLeft and Home. Source review IntensitySlider.tsx:65–89 uses one native 0–5 range. |
| 098 | Controlled view and panel tabs | Keyboard and touch navigation | pass | [d1d9487d](frontend-results.md) | tests/profileControls.test.jsx:39 checks linked panels, roving focus and keyboard wrap. .storybook/profile-controls.spec.mjs:16 checks independent phone groups without submission. |
| 099 | Controlled view and panel tabs | Borderless tasting header | pass | [d1d9487d](frontend-results.md) | .storybook/profile-controls.spec.mjs:138 measures centered text, icon visibility, 44px minimum height, 3px selected edge and keyboard focus. Boards 1 and 12 show the header baseline. |
| 100 | Controlled view and panel tabs | Narrow view and independent panel tabs | pass | [d1d9487d](frontend-results.md) | .storybook/profile-controls.spec.mjs:16,138 checks Ukrainian 320px tabs, centered names, visible icons and independent selection. .storybook/profile-workspace.spec.mjs:59 checks header reflow. |
| 101 | Controlled view and panel tabs | Hover an inactive view tab | pass | [d1d9487d](frontend-results.md) | .storybook/profile-controls.spec.mjs:85 compares baseline pixels at 1440 and 390, selection retention and restored appearance. Source review ProfileControls.module.css:84 confines hover to inactive tabs. |
| 102 | Controlled view and panel tabs | Hover the selected tab or activate another tab | pass | [d1d9487d](frontend-results.md) | .storybook/profile-controls.spec.mjs:85 compares selected hover with resting pixels and checks activation transfers the selected treatment without extra tint. |
| 103 | Controlled view and panel tabs | Motion and touch preferences | pass | [d1d9487d](frontend-results.md) | .storybook/profile-controls.spec.mjs:16,85 checks touch activation and 0s reduced-motion duration. Source review ProfileControls.module.css:92 restricts 140ms easing to hover-capable pointers. |
| 104 | Shared projection controls | Inspectable states | pass | [d1d9487d](frontend-results.md) | tests/profileControls.test.jsx:77,142,169 checks controlled trace identity, pressed and disabled states, camera limits, toggle labels and rejected actions. |
| 105 | Shared projection controls | Permanent examples | pass | [d1d9487d](frontend-results.md) | stories/ProfileControls.stories.tsx:64,87,194–227 contains phone, long, empty and disabled controls. .storybook/profile-catalog.spec.mjs:68 exercises permanent projection pages. |
| 106 | Reusable paper dialog surface | Open and dismiss the paper dialog | pass | [d1d9487d](frontend-results.md) | design-system/PaperDialog.stories.tsx:34 checks Close focus, reverse and forward Tab containment, Escape and focus return. Source review PaperDialog.tsx wires Close and decorative inert art. |
| 107 | Reusable paper dialog surface | Limited viewport | pass | [d1d9487d](frontend-results.md) | design-system/PaperDialog.stories.tsx:57 checks keyboard containment. Supplemental check reopens UkrainianPhone at 320×240, reaches heading, content and both actions, cancels and observes restored focus. |
| 108 | Shared provider icon actions | Recognize and activate a provider | pass | [d1d9487d](frontend-results.md) | design-system/ProviderActions.stories.tsx:28,67 checks transparent 44px actions, provider order, tooltip, keyboard focus and activation. browser/auth.spec.js:5,16 uses each provider. |

## component-catalog

[Specification](../../../specs/component-catalog/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 109 | Complete production component catalog | Inspect the design system | pass | [d1d9487d](frontend-results.md) | Board 9 and stories/Foundations.stories.tsx show named tokens, artwork and controls. .storybook/catalog.spec.mjs:13 checks production component and overlay exports against the catalog index. |
| 110 | Complete production component catalog | New component | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:13,29 requires Button to be missing from an empty index and all visual exports to resolve in the real index. .storybook/coverage.mjs resolves aliases. |
| 111 | Reproducible states | Change preview context | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:62 opens the palette in English at 1440×900 and Ukrainian at 390×844, checks translated text and no local draft. |
| 112 | Reproducible states | Interactive examples | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:213 edits the Tea name, removes and restores a chip, dismisses the menu with Escape and checks focus return. .storybook/static.mjs blocks external requests. |
| 113 | Local and static availability | Clean environment | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:39 opens each static story, checks render errors and axe. .storybook/static.mjs aborts noncatalog requests. Source review frontend/pages contains no Storybook route. |
| 114 | Landscape gallery and closing wash preview | Browse the ten views | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:344 checks ten scene tiles, initial sail, caption and image synchronization and phone wraparound in both languages and sizes. |
| 115 | Landscape gallery and closing wash preview | Compare two and six infusions | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:390–411 compares six groups with two, fixed frame and scroll extent, final item reachability, restored plum art and no draft. |

## design-system-verification

[Specification](../../../specs/design-system-verification/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 116 | Enforce shared presentation | Regression in a page or overlay | pass | [d1d9487d](frontend-results.md) | tests/boundaries.test.js:9 injects vendor imports, raw controls, paint and font literals. Source review verification/boundaries.mjs prints path, line and remedy and sets a failing exit code. |
| 117 | Enforce shared presentation | Authorized values | pass | [d1d9487d](frontend-results.md) | tests/boundaries.test.js:9 accepts dynamic chip colors and font tokens while rejecting literal SVG paint. Source review verification/boundaries.mjs limits token exemption to design-system/tokens. |
| 118 | Reproducible reference coverage | Missing coverage or regression | pass | [d1d9487d](frontend-results.md) | tests/boundaries.test.js:4 checks 19 names. verification/boards.spec.mjs names board, locale and size. tests/pixels.test.js:7 checks failure with all three images and unchanged reference. |
| 119 | Reproducible reference coverage | Repeatable run | pass | [d1d9487d](frontend-results.md) | verification/boards.spec.mjs fixes time, viewport, language, image and font readiness. .storybook/static.mjs uses local files. verification/README.md separates skipped browser integrations. |

## design-tokens

[Specification](../../../specs/design-tokens/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 120 | Semantic theme | Consistent color resolution | pass | [d1d9487d](frontend-results.md) | tests/tokens.test.jsx:10,79 checks exact palette and generated CSS/provider. browser/tokens.spec.js:4,21 checks public paper and menu/dialog panel backgrounds. |
| 121 | Semantic theme | Typography and geometry | pass | [d1d9487d](frontend-results.md) | tests/tokens.test.jsx:44 checks font stacks, 500 heading weight, sizes, line height and control radius. Source review design-system/tokens/tokens.css:76–78 checks chip 7px and panel 10px. |
| 122 | Semantic theme | Shared state values | pass | [d1d9487d](frontend-results.md) | tests/tokens.test.jsx:10 checks #3f6b57, 2px width and offset, 0.55 disabled opacity. browser/tokens.spec.js:21 checks keyboard focus color and width in portals. |
| 123 | Semantic theme | Wordmark and bilingual headings | fail | [d1d9487d](frontend-results.md) | Supplemental check observed header weight 700 at 1440 and 390. browser/tokens.spec.js:21 expects 700 and styles/globals.css:123 uses strong weight. The specification requires 500. .storybook/typography.spec.mjs:61 checks actual glyphs. |
| 124 | Semantic theme | Local fonts and fallback | pass | [d1d9487d](frontend-results.md) | .storybook/typography.spec.mjs:61,84 checks local custom glyphs and blocked fonts with readable links, usable drawer and focus return. .storybook/static.mjs blocks third parties. |
| 125 | Wheel color provenance | Historical palette | pass | [d1d9487d](frontend-results.md) | tests/token-branches.test.jsx:32 compares blue and lime ancestor colors, explicit pink override and white fallback. tests/arcLabel.test.jsx:55 checks original saved colors. |
| 126 | Wheel color provenance | Preserved artwork | pass | [d1d9487d](frontend-results.md) | stories/verifyWheelPaper.ts checks tint and opacity for every outer choice. .storybook/typography.spec.mjs:23 checks uppercase custom lettering. Boards 1 and 18 retain emblem and dividers. |
| 127 | Wheel color provenance | Local wheel typography | pass | [d1d9487d](frontend-results.md) | .storybook/typography.spec.mjs:23 checks actual rendered Source Sans 3 per ring with local assets in both locales. browser/print.spec.js:3 checks label fit using local weights. |
| 128 | Wheel color provenance | Font failure | pass | [d1d9487d](frontend-results.md) | .storybook/typography.spec.mjs:104 aborts the wheel font, compares target geometry, checks fallback glyphs and toggles a choice with Enter and Space. |
| 129 | Application paper background | Consistent canvas | pass | [d1d9487d](frontend-results.md) | verification/boards.spec.mjs decodes the 512px tile for all 19 boards. browser/tokens.spec.js:4 and browser/review.spec.js:92,130 cover public, saved and unavailable surfaces. |
| 130 | Application paper background | Administration | pass | [d1d9487d](frontend-results.md) | browser/review.spec.js:130 checks gateway admin login paper. backend/tea/tests/test_admin.py checks the same tile in authenticated admin. browser/publication.spec.js:6 exercises admin writes. |

## frontend-compatibility

[Specification](../../../specs/frontend-compatibility/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 131 | Production navigation | Guest starts tasting | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:7,37 checks Start and resize. Supplemental check follows Start, reloads the direct route at 1440 and 390, then checks exactly one wheel and the accessible Sign in action. |
| 132 | Production navigation | Returning user | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:13 shows Pat and Sign out. browser/auth.spec.js:5 exercises the account controls. |
| 133 | Localized interaction | Locale switch | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:22 switches language with Raspberry selected, checks the translated wheel and chip, and removes it. |
| 134 | Localized interaction | Small viewport | pass | [d1d9487d](frontend-results.md) | browser/print.spec.js:94 reaches the last of 142 choices in both languages on narrow screens. browser/app.spec.js:37 checks wheel resizing. |
| 135 | Bilingual controls and language preference | Returning visitor | pass | [d1d9487d](frontend-results.md) | browser/language.spec.js:16 checks Ukrainian after reload and in another tab, then restores English. |
| 136 | Bilingual controls and language preference | Unavailable browser storage | pass | [d1d9487d](frontend-results.md) | browser/language.spec.js:46 covers invalid preferences, blocked storage and in-page language changes. |
| 137 | Responsive page layout | Desktop header | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:192,207 checks 48px geometry across guest and workspace pages. Boards 1,2,5,6 and .storybook/profile-workspace.spec.mjs:59 cover header and tab rules. Source review styles/globals.css:113 checks 16px insets. |
| 138 | Responsive page layout | Reflow and zoom | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:21,128,207,360 tests 320–1920 CSS px, rotation, local overflow, hidden groups and preserved values. The 720×450 CSS viewport simulates the layout at 200% zoom. |
| 139 | Responsive page layout | Short viewport and on-screen keyboard | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:40,193 tests reduced 320×330 height, validation, focus, recovery and retry. A reduced viewport simulates the keyboard. |
| 140 | Guest home | First visit | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:192 checks the 460px intro at x72 and 764px wheel at x632. Board 5 covers composition. browser/drafts.spec.js:148 checks the hint. Source review pages/index.tsx checks three steps. |
| 141 | Guest home | Returning guest | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:148,37 checks Resume, preserving draft content and cancellation. Source review pages/index.tsx checks the shared sign-in handler. |
| 142 | Guest home | Narrow guest home | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:192,360 checks Ukrainian mobile layout and direct touch selection at 320px with no hover. |
| 143 | Shared navigation drawer | Member destinations | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128,410 checks the member menu. browser/collection.spec.js:4 covers the home link. Source review components/header/Header.tsx checks two current-state links with history and leaf icons. |
| 144 | Shared navigation drawer | Drawer size and overflow | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128,410 checks the 300×900 drawer and reachable links at 320×180. Board 3 covers dimming. |
| 145 | Shared navigation drawer | Guest and unresolved sessions | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:56 checks failed session retry. Supplemental check holds and aborts session lookup, checks absence of Start and member destinations in both states. It retries and checks Home and Start for the guest. |
| 146 | Shared navigation drawer | Keyboard and touch navigation | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128,360 covers filters and Close. Supplemental check opens navigation over a scrolled unsaved edit, checks hidden background and Tab containment, taps the backdrop and checks focus, scroll and edit retention. |
| 147 | Header account controls | Open profile | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128 checks expansion and clear backdrop. Supplemental check uses a profile with no email, checks no empty line, retains the outline with Sign out focused, and clears it on Escape. |
| 148 | Header account controls | Profile placement | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:156,410 checks the 248px popover at x1176 y52, long text and vertical scrolling. |
| 149 | Header account controls | Close or sign out | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:165,428 covers Escape and outside dismissal. browser/auth.spec.js:5 and browser/drafts.spec.js:117 check sign-out and private data removal across tabs. |
| 150 | Header account controls | Bilingual controls | pass | [d1d9487d](frontend-results.md) | tests/language.test.js:5 compares locale keys and placeholders. browser/language.spec.js:63,102,141,172 exercises translated controls, errors and pending edits. |
| 151 | Shared application presentation | Common shell | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128,192,207 checks 880px list and distinct guest and workspace layouts. browser/history.spec.js:136 and browser/collection.spec.js:52 cover the two archive drawers. |
| 152 | Shared application presentation | Overlay and recovery parity | pass | [d1d9487d](frontend-results.md) | browser/tokens.spec.js:21 checks portal tokens. .storybook/catalog.spec.mjs:167 covers the matrix. browser/drafts.spec.js:37,249 and browser/history.spec.js:50 exercise conflict, privacy and purge dismissal. |
| 153 | Shared application presentation | Public and unavailable results | pass | [d1d9487d](frontend-results.md) | browser/tokens.spec.js:4 and browser/share.spec.js:23,97 check public-only controls and unavailable states. tests/token-branches.test.jsx:18 and source pages/share/[token].tsx:46 cover public routes. |
| 154 | Shared application presentation | Preserve the wheel | pass | [d1d9487d](frontend-results.md) | browser/publication.spec.js:6 exercises saved wheel versions. browser/review.spec.js:5 checks the pinned 142 leaves. browser/phone.spec.js:40 checks fit without zoom controls. |
| 155 | Shared application presentation | Consistent labels across wheel views | pass | [d1d9487d](frontend-results.md) | .storybook/typography.spec.mjs:23 checks real glyphs. browser/app.spec.js:98 tests font weights. tests/arcLabel.test.jsx:33,55 checks fitting. browser/print.spec.js:3 checks label layout. |
| 156 | Shared application presentation | Consistent projection lettering and responsive tabs | pass | [d1d9487d](frontend-results.md) | .storybook/profile-scene.spec.mjs:14 and .storybook/profile-workspace.spec.mjs:59,120 compare geometry and tabs. browser/profile-parity.spec.js:50, browser/profile-live.spec.js:152 and browser/profile-review.spec.js:32 cover retained view, edits and filters. |
| 157 | Ukrainian infusion terminology | Ukrainian workspace | fail | [d1d9487d](frontend-results.md) | Supplemental check observed Відстежувати проливи. browser/language.spec.js:27,165 and i18n/locales/ua.json:107,173,198 use Пролив instead of Настій and omit the expected Edit infusions action. |
| 158 | Ukrainian infusion terminology | Count forms | pass | [d1d9487d](frontend-results.md) | tests/language.test.js:18 checks вибір forms for 0,1,2,5,11,21,22. .storybook/catalog.spec.mjs:100 checks empty group guidance. |
| 159 | Ukrainian infusion terminology | Accessible review and editing | fail | [d1d9487d](frontend-results.md) | Supplemental check observed Усі проливи instead of Усі настої. browser/language.spec.js:86 and i18n/locales/ua.json:117 expect the former. tests/language.test.js:18 checks localized date and seconds. |
| 160 | Ukrainian infusion terminology | Retain context | pass | [d1d9487d](frontend-results.md) | browser/language.spec.js:102,141,172 and browser/historyFilters.spec.js:61 check retained selection, edits, filters, pagination and return to English. |
| 161 | List archive drawers | Reach and dismiss | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:136 covers filter retention and backdrop dismissal. browser/collection.spec.js:52 covers unsaved edits. Supplemental check checks last-row clearance above the bin on both lists at 1440 and 320 and retained scroll on Escape. |
| 162 | List archive drawers | Private data and failures | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:136 exercises failed archive retry. browser/privateLists.spec.js:13 and tests/privateLists.test.ts:27 cover suppressed stale results after owner or filter changes. |
| 163 | Privacy drawer | Owner manages privacy | pass | [d1d9487d](frontend-results.md) | browser/share.spec.js:97 checks consent, creation, copying and revocation. Supplemental check opens pages-privacy--active at 320×568 in both locales, tabs through every input and button and checks touch reach without horizontal overflow. |
| 164 | Privacy drawer | `Confirm or recover` | pass | [d1d9487d](frontend-results.md) | browser/share.spec.js:97 covers revoke cancellation and retry. browser/drafts.spec.js:249 checks offline removal. Supplemental check delays `DELETE`, checks for a single request and inspects focus after cancelling both actions. |
| 165 | Privacy drawer | Draft without a saved result | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:249,272 checks offline guest recovery without a remote result and the first-time member sign-out preference. |

## infusion-selection

[Specification](../../../specs/infusion-selection/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 166 | Infusion controls | Skip to five | pass | [d1d9487d](frontend-results.md) | tests/counter.test.jsx:6 accepts a jump to 5. browser/tracking.spec.js:108 adds a pick after a sparse jump. Manual review of models/drafts.ts:208 for active-number assignment. |
| 167 | Infusion controls | Out of range | pass | [d1d9487d](frontend-results.md) | tests/counter.test.jsx:6 rejects 0, 21 and 2.1, accepts 5 and disables stepping beyond both bounds. |
| 168 | Occurrence selection | Repeat honey | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:155 toggles a repeated ID in 3 and retains 1. browser/tracking.spec.js:108 checks that toggle on the wheel. |
| 169 | Occurrence selection | Remove chip | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:108 removes the Lemon chip in 1 while 3 stays selected. tests/tray.test.jsx:24 checks the callback arguments. |
| 170 | Occurrence selection | Change language | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:169 asserts different EN/UA ordering of the same IDs, including a repeated assignment. |
| 171 | Matrix editor | First enable | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:3 stages an initial pick, disables tracking, reloads and prompts only for Raspberry. tests/Tracking.test.jsx:94 keeps previous assignments. |
| 172 | Matrix editor | Correction | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:3 cancels a tentative number and checks a replacement. browser/language.spec.js:141 checks chips and persisted picks after confirmation and reload. |
| 173 | Matrix editor | Navigate between ranges | pass | [d1d9487d](frontend-results.md) | tests/Tracking.test.jsx:51 checks five visible cells per row, cross-range edits, unchanged draft, occupied state and last-dot removal. tests/assignmentControls.test.jsx:36 checks names. |
| 174 | Matrix editor | Compact range navigation | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:54 checks target height. Manual review of design-system/components.module.css:466 and components/AssignInfusions.module.css header. Supplemental matrix checks 44px targets, alignment, keyboard focus, active color and weight. Try click, tap, Enter and Space at 1440, 390 and 320 in both languages. |
| 175 | Matrix editor | Incomplete assignments | pass | [d1d9487d](frontend-results.md) | tests/Tracking.test.jsx:94 checks one status, row descriptions and disabled `Confirm` across range changes. browser/tracking.spec.js:54 checks muted color. Manual review of i18n/locales/ua.json:113 and responsive footer CSS. |
| 176 | Matrix editor | Operate a cell | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:3,54 and browser/phone.spec.js:124 cover keyboard, click, hover and tap. Manual review of design-system/components.module.css:446 for tint, pointer and target sizing. |
| 177 | Matrix editor | Keep an aroma or remove it | pass | [d1d9487d](frontend-results.md) | tests/Tracking.test.jsx:94,129 checks clearing, adjacent focus, Cancel focus and hidden picks. Manual review of components/AssignInfusions.tsx:119 and compact CSS. Supplemental matrix checks the localized tooltip and name on hover and keyboard focus, a 16px icon and a 44px target. |
| 178 | Matrix editor | Dismiss or commit across ranges | pass | [d1d9487d](frontend-results.md) | tests/Tracking.test.jsx:146 and browser/tracking.spec.js:54 check Cancel, Escape, focus and committed removal after reload. Manual review of components/AssignInfusions.tsx onClose. Supplemental backdrop stages Lemon in 2 and 17, removes it, adds Raspberry in 20, dismisses and checks unchanged picks, tracking and focus on reopening. |
| 179 | Matrix editor | Narrow and translated layouts | pass | [d1d9487d](frontend-results.md) | browser/language.spec.js:141 preserves range and selections on translation. browser/responsive.spec.js:360 checks rotation and 320px controls. Supplemental matrix checks sorted Storybook Crowded rows, swatches, internal scrolling, reachable headers and actions in both languages. A synthetic long Ukrainian label wraps at 390 and 320 with its original color and staged pick. |
| 180 | Reversible toggle | Enable again | pass | [d1d9487d](frontend-results.md) | browser/tracking.spec.js:3 restores assignments 1 and 3 after reload, asks only for the new pick and retains both on confirmation. |
| 181 | Reversible toggle | Deliberate removal | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:155 removes a repeated ID while disabled. Manual review of models/drafts.ts:208 for removing the ID, including its hidden assignments. |
| 182 | Infusion panel | Responsive tracking controls | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:207,360 checks desktop and narrow control placement, reflow and access to 20. Boards 1 and 18 show English and Ukrainian controls. |
| 183 | Infusion panel | Tracking off | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:100 checks the untracked toggle and flat chips. Manual review of components/Tracking.tsx and models/groups.ts for hiding numbered controls and deduplication. |
| 184 | Infusion panel | Track and compare | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:207 uses Lemon/Rose then Fresh/Lemon, checks measurements and group 2. browser/tracking.spec.js:158 checks highlight movement. tests/drafts.test.js:169 checks ordering. |
| 185 | Infusion panel | Empty number and corrections | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:124 jumps to 20 without adding picks. tests/groups.test.js:12 checks the temporary row. browser/tracking.spec.js:108 checks correction and isolation. |
| 186 | Infusion panel | Phone shortcuts | pass | [d1d9487d](frontend-results.md) | tests/phone.test.js:3 expects 1–3 around 2 and a cap at 20. browser/phone.spec.js:124 checks add, pressed state, direct input, and unchanged assignments. |
| 187 | Infusion panel | Compact groups | pass | [d1d9487d](frontend-results.md) | browser/phone.spec.js:124 and browser/tracking.spec.js:3 check collapsed headings, keyboard and touch access, and removal with active 20 unchanged. |
| 188 | Live choice chips | Compact groups | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:207 measures 26px faces and 6px gaps. Boards 1 and 16 show group emphasis. Supplemental translated crowded selections measures a synthetic long Ukrainian chip, non-overlap and removal at 390 and 320. |
| 189 | Live choice chips | Remove one occurrence | pass | [d1d9487d](frontend-results.md) | tests/tray.test.jsx:24 clicks the first Lemon label and checks occurrence-specific removal and focus. browser/tracking.spec.js:108 checks the surviving occurrence. |
| 190 | Live choice chips | Language switch | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:22 checks a translated chip. Manual review of components/degustation/aroma-list/AromaList.tsx:56 for ID, color and localized name. Supplemental translated crowded selections compares IDs, colors, titles, accessible names and group heading for Lemon, Buttery and Fresh after the switch. |
| 191 | Live choice chips | Unnumbered choice | pass | [d1d9487d](frontend-results.md) | browser/app.spec.js:79 checks unnumbered removal and cleared highlight. .storybook/catalog.spec.mjs:100 checks keyboard removal and focus. Manual review of design-system/molecules.tsx FlavorChip for full-face activation. |
| 192 | Empty current infusion guidance | First and skipped infusions | pass | [d1d9487d](frontend-results.md) | .storybook/catalog.spec.mjs:100 checks initial guidance and disabled Save. tests/groups.test.js:12 and browser/phone.spec.js:124 check gaps and no phantom groups. |
| 193 | Empty current infusion guidance | Remove the final occurrence | pass | [d1d9487d](frontend-results.md) | tests/groups.test.js:12 retains 1 and excludes empty 20 and its brewing data from submission. browser/tracking.spec.js:158 checks highlight clearing. Manual review of models/groups.ts for repopulation. |
| 194 | Empty current infusion guidance | `Correct assignments` | pass | [d1d9487d](frontend-results.md) | tests/groups.test.js:12 checks read-only rows and untracked projection. tests/tray.test.jsx:24 checks the empty prompt after removal. |
| 195 | Crowded selection tray | Crowded reference | pass | [d1d9487d](frontend-results.md) | tests/groups.test.js:29 checks the six counts and current 3. Board 16 shows the reference. .storybook/catalog.spec.mjs:189 checks overflow, visible current heading, fixed controls and wheel. |
| 196 | Crowded selection tray | Translation and overflow | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:360 reaches the last of 40 chips. Manual review of components/degustation/aroma-list/AromaList.tsx:56 for localized labels and colors. Supplemental translated crowded selections checks 43 localized removal targets, endpoint reachability and document width on both phones. |
| 197 | Independent strength per aroma occurrence | Repeat an aroma | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:134 checks independent rating removal and re-add. tests/tray.test.jsx:7 checks separate digits. Supplemental translated repeat checks Lemon at 4 and unset, then 4 and 2. Open group 1 in Ukrainian. Remove it and tap again to leave it unrated with 2 intact. |
| 198 | Independent strength per aroma occurrence | Suspend and resume tracking | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:112 switches between tracked 4/2 and session 3, including reload. tests/drafts.test.js:134 removes all values while off. |
| 199 | Independent strength per aroma occurrence | Assign a previously unnumbered aroma | pass | [d1d9487d](frontend-results.md) | tests/Tracking.test.jsx:51,94,146 checks staged values, unrated assignments, cancellation and explicit discards. tests/drafts.test.js:134 separates session and tracked strengths. |
| 200 | Independent strength per aroma occurrence | Remove the last occurrence | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:134 clears hidden strength on last removal. tests/groups.test.js:12 checks omitted groups. Manual review of models/groups.ts for undefined temporary intensity. |

## tasting-drafts

[Specification](../../../specs/tasting-drafts/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 201 | Start and recovery | Refresh after a catalog update | pass | [d1d9487d](frontend-results.md) | browser/publication.spec.js:6–67 reloads the old wheel after renaming and retiring Lemon, then saves it. browser/drafts.spec.js:5,67 checks unchanged start and no background POST. |
| 202 | Start and recovery | Explicit second start | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:5 resumes existing work, rejects a failed replacement without data loss and replaces the ID only after successful discard. |
| 203 | Start and recovery | Storage unavailable | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:88 forces a quota error, keeps the visible pick, retries and checks persistence. |
| 204 | Offline continuation | Offline selection | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:67 disconnects a loaded wheel, toggles and removes Lemon, reloads and asserts zero tasting POSTs. |
| 205 | Offline continuation | Offline save | pass | [d1d9487d](frontend-results.md) | browser/save.spec.js:152 requests Save offline, checks the connection message and retains editable values during recovery. |
| 206 | Ownership transfer | User signs out | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:37,117 checks a different account, restoration after returning, and immediate hiding in a second tab. |
| 207 | Ownership transfer | Existing account draft | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:37 checks the account collision prompt, inaccessible guest slot and explicit Keep account. tests/drafts.test.js:109 checks both candidates. |
| 208 | Ownership transfer | Failed sign-in | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:37 and browser/auth.spec.js:44 cancel through simulated callbacks and resume with the guest pick. |
| 209 | Start from a guest wheel choice | Exploring before a start | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:148 checks focus without a draft. browser/drafts.spec.js:5 checks start time. Manual review of components/Drafts.tsx:145 for clock capture only during initialization. |
| 210 | Start from a guest wheel choice | Direct first pick | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:148 checks duplicate click suppression, timestamp, one pick and reload. browser/responsive.spec.js:360 covers touch. Manual review of components/Drafts.tsx:149–166 for ID validation and pinned wheel. |
| 211 | Start from a guest wheel choice | Existing work | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:148 checks Escape, Resume and explicit replacement against the stored draft. Manual review of components/Drafts.tsx:149,216 for the confirmation timestamp. |
| 212 | Start from a guest wheel choice | Preview becomes stale | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:148 removes the selected ring before confirmation. browser/drafts.spec.js:5 aborts wheel loading. Manual review of components/Drafts.tsx:154–164 for stable ID matching before persistence. |
| 213 | Start from a guest wheel choice | Local persistence fails | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:88 tests quota recovery after start. Manual review of components/Drafts.tsx:90–109,164,230 for shared storage and retry. Supplemental direct quota blocks the first wheel pick write, retries and checks one guest draft with the original ID and selection on reopening. |
| 214 | Recover optional aroma intensity | Offline observation and recovery | pass | [d1d9487d](frontend-results.md) | browser/intensity.spec.js:112 and browser/publication.spec.js:6 cover offline values and catalog drift. tests/drafts.test.js:134 checks value removal. Supplemental reset resumes offline edits with a changed current wheel, resets the second Lemon through the slider. Reload and compare the stored picks and remaining session and first strengths. |
| 215 | Recover optional aroma intensity | Storage failure and concurrent edits | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:109 checks atomic quota failure and stale edits with ratings. browser/drafts.spec.js:88,131 checks retry and stale-tab UI. Manual review of components/Drafts.tsx:90–109 for keeping the same draft. |
| 216 | Recover optional aroma intensity | Transfer and replacement | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:109 checks guest strength transfer and clean replacement. browser/intensity.spec.js:112 checks claim. Supplemental guest over account chooses Keep guest tasting, checks the exact guest strengths in the sole retained record and sees a clean draft after sign-out. |
| 217 | Recover optional aroma intensity | Pending save and older drafts | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:9,22 checks unscored migration and locked pending payloads. browser/save.spec.js:63 and browser/intensity.spec.js:112 check exact replay without and with ratings. |
| 218 | Local draft lifetime and erasure | Expiry boundary | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:190,206 checks the migration window, one millisecond before expiry, exact expiry, failed updates, successful renewal and stale writers. |
| 219 | Local draft lifetime and erasure | Clear current work | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:249,272 checks cancellation, confirmation and opt-in cleanup. tests/drafts.test.js:222 checks preservation of the guest slot. Manual review of models/drafts.ts:182 for owner-only local deletion. |
| 220 | Local draft lifetime and erasure | Failed operations | pass | [d1d9487d](frontend-results.md) | browser/drafts.spec.js:205 simulates a 503 logout and blocked local deletion, checks warning, concealed content and cleanup after another sign-in. |
| 221 | Local draft lifetime and erasure | Unresolved submission | pass | [d1d9487d](frontend-results.md) | tests/drafts.test.js:222 checks locked payload retention across cleanup and expiry. Manual review of components/Privacy.tsx:289 for the pending exception message and models/drafts.ts:182 for owner filtering. |

## tasting-history

[Specification](../../../specs/tasting-history/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 222 | Personal timeline | Combined filters | pass | [d1d9487d](frontend-results.md) | TimelineTests.test_retired_and_local_date combines all seven filters with a retired leaf and inclusive local dates. TimelineTests.test_pagination checks order and owner scope. |
| 223 | Personal timeline | No matches | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:5 clears a zero-result filter and checks the tea link reappears. |
| 224 | Personal timeline | Metadata correction | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:5 edits rating 3 to 5, reads the new rating and checks that filtering for 3 excludes the tasting. |
| 225 | Taste again | Fresh session | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:22 supplies a newer current wheel and checks fresh time, empty picks, preselected tea and discard confirmation before replacement. |
| 226 | Taste again | Archived tea | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:22 reopens an archived tea’s tasting and checks that Taste again disappears. tests/review-routes.test.jsx:64 retains Privacy and Edit. |
| 227 | Recoverable deletion | Access from history | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:50,136 checks the bookmark, icon restore, no-match access, failed read and retry. browser/privateLists.spec.js:58 checks purge errors. Manual review of components/TastingBin.tsx:69 for the shared restore failure path. |
| 228 | Recoverable deletion | Undo deletion | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:50 restores the original result. TrashTests.test_scoped_purge checks surviving rows. Supplemental restore with filter checks disappearance, restoration under name and rating filters and equality of timestamp, groups, wheel, notes, tea and rating. |
| 229 | Recoverable deletion | Cancel emptying | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:50 cancels permanent deletion, restores the row and reopens its history link. |
| 230 | Recoverable deletion | `Confirm emptying` | pass | [d1d9487d](frontend-results.md) | TrashTests.test_scoped_purge checks the owner, restored and unrequested records, cascading group and pick counts, teas and wheel. browser/history.spec.js:50 checks deletion. |
| 231 | History first on member home | Scan recent records | pass | [d1d9487d](frontend-results.md) | Boards 2 and 14 show initial history with and without a draft. browser/responsive.spec.js:128 checks the viewport. TimelineTests.test_pagination checks newest-first owner pages. |
| 232 | History first on member home | Desktop history frame | pass | [d1d9487d](frontend-results.md) | Board 2 and browser/responsive.spec.js:128 check the desktop frame with two filters, 880px column, title position, three visible records and 10px gaps. |
| 233 | History first on member home | Narrow history and long labels | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128 resizes after switching to Ukrainian and retains criteria. browser/language.spec.js:102 checks page and IDs. Supplemental dated translated card measures long name, producer, date and rating separation with three active filters at 390, 844 and 320. |
| 234 | History first on member home | Empty history | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:320 separates unfiltered empty history from failure. Manual review of components/HistoryResults.tsx:35 and tests/historyViews.test.jsx:8 for independent start actions. |
| 235 | History first on member home | Phone history frame | pass | [d1d9487d](frontend-results.md) | Board 14 (pages-history--phone) compares heading, Start, compact filters, card spacing, localized date and chips at 390×844. browser/history.spec.js:72 checks the visible card. |
| 236 | Single-line filter bar | Initial state and criteria | pass | [d1d9487d](frontend-results.md) | tests/historyFilters.test.jsx:21 checks all seven fields and the existing type value. Board 14 shows the closed unfiltered bar. browser/historyFilters.spec.js:61 checks reopening with retired aroma. |
| 237 | Single-line filter bar | Combine and revise | pass | [d1d9487d](frontend-results.md) | browser/historyFilters.spec.js:4,61 checks single apply, cancel, accessible removal and retained criteria. TimelineTests.test_retired_and_local_date checks substring, ID, exact rating and date semantics. |
| 238 | Single-line filter bar | Overflow and no matches | pass | [d1d9487d](frontend-results.md) | browser/historyFilters.spec.js:61 checks seven labels on one row and visible end actions at 320px. browser/history.spec.js:72 checks scroll overflow and zero-result recovery. |
| 239 | Single-line filter bar | Paging and translation | pass | [d1d9487d](frontend-results.md) | browser/language.spec.js:102, browser/responsive.spec.js:320 and tests/historyFilterModel.test.js:4 cover page retention, retired IDs, translation and reset to page one after removal. |
| 240 | Single-line filter bar | Remove an applied criterion | pass | [d1d9487d](frontend-results.md) | browser/historyFilters.spec.js:4 checks label click, one request, unchanged remaining criteria and focus. The test at :61 checks translated removal title and accessible name. |
| 241 | Tasting cards | History chip layout | pass | [d1d9487d](frontend-results.md) | browser/responsive.spec.js:128 checks 22px card chips and 6px gaps. Boards 2 and 14 compare desktop and phone layouts. Manual review of components/HistoryResults.tsx:76 for stable colors and IDs. |
| 242 | Tasting cards | Date and detail | pass | [d1d9487d](frontend-results.md) | TimelineTests.test_retired_and_local_date checks the UTC boundary. browser/history.spec.js:72 checks card date and full detail time. Supplemental dated translated card filters a real 22:00 UTC session in Europe/Prague, rejects 29 March and matches 30 March. Check the unchanged timestamp and midnight in detail. |
| 243 | Tasting cards | Complete flavor list | pass | [d1d9487d](frontend-results.md) | TimelineTests.test_card_choices checks two lime IDs and repeated Lemon. tests/historyViews.test.jsx:30 checks 16 picks become 15 chips. Manual review of components/HistoryResults.tsx:76 for read-only rendering. Supplemental dated translated card checks all three rings, two IDs with equal synthetic translations, one Lemon on the card and two in detail. It checks full wrapping and inert chip clicks. |
| 244 | Tasting cards | Optional data and correction | pass | [d1d9487d](frontend-results.md) | browser/history.spec.js:5,72 checks rating and producer corrections with retained chips. browser/responsive.spec.js:320 checks missing rating. Manual review of components/HistoryResults.tsx:68 for optional separators. |
| 245 | Versioned choices in timeline results | Catalog drift | pass | [d1d9487d](frontend-results.md) | TimelineTests.test_card_choices checks original and new label and color for one ID, inherited and white colors and constant query count. browser/history.spec.js:72 rejects detail and wheel requests. |
| 246 | Versioned choices in timeline results | Per-record isolation | pass | [d1d9487d](frontend-results.md) | TimelineTests.test_card_choices checks complete per-card picks with an aroma filter. TimelineTests.test_retired_and_local_date and test_pagination check empty foreign-owner options and results. |
| 247 | Owner review actions | Actions in the saved workspace | pass | [d1d9487d](frontend-results.md) | browser/review.spec.js:92 checks actions through tablet and phone rotation. Boards 4 and 8 show private review. Supplemental saved workspace checks desktop tooltip, full-width Taste again at 44px or more in both panes at 390 and 320, and separate keyboard-focusable Details actions. |
| 248 | Owner review actions | `Correct a filtered result` | pass | [d1d9487d](frontend-results.md) | browser/review.spec.js:72 checks correction with filter and groups intact. tests/review-routes.test.jsx:48 checks all three groups. Supplemental correction filters to 3, edits rating, notes and both temperatures, checks focus, selected group, unchanged identities and picks, and updated history rating. |
| 249 | Owner review actions | Cancel or fail | pass | [d1d9487d](frontend-results.md) | tests/review-routes.test.jsx:48 checks the error, retained text, cancellation and selected 3. browser/review.spec.js:92 checks Escape focus. Supplemental hidden opener rotates to 320 before Escape, then checks pane-switch focus, selected 3 and unchanged stored values. |
| 250 | Owner review actions | Retain owner safeguards | pass | [d1d9487d](frontend-results.md) | tests/review-routes.test.jsx:64 checks archived actions. browser/history.spec.js:22 checks the replacement prompt. browser/review.spec.js:5 compares saved and local data after browsing. |
| 251 | Owner review actions | Existing Share and trash actions | pass | [d1d9487d](frontend-results.md) | browser/share.spec.js:97 checks the Privacy workflow. browser/history.spec.js:50 checks trash success. tests/review-routes.test.jsx:90 checks failure, active selection, error and retained actions. |
| 252 | Staged history filter editing | Wide editor | pass | [d1d9487d](frontend-results.md) | Board 11 shows the inline form. browser/historyFilters.spec.js:61 checks row alignment. tests/historyFilters.test.jsx:21 and browser/historyFilters.spec.js:4 check one trimmed page-one request. |
| 253 | Staged history filter editing | Dismiss or reset | pass | [d1d9487d](frontend-results.md) | tests/historyFilters.test.jsx:45 and browser/historyFilters.spec.js:4 check staged Clear, Escape, retained query and focus. Manual review of components/HistoryFilters.tsx:91,148 and components/Timeline.tsx:58 for applying the empty draft. |
| 254 | Staged history filter editing | Phone sheet and reflow | pass | [d1d9487d](frontend-results.md) | Board 15 shows the phone sheet. browser/historyFilters.spec.js:4 and tests/historyFilters.test.jsx:45 check staged rotation, Escape and backdrop dismissal. Supplemental sheet focus reduced viewport checks paired and full fields, Tab and reverse Tab containment, action access and no commit at 390×340. This simulates keyboard occlusion by resizing. |
| 255 | Staged history filter editing | Invalid bounds | pass | [d1d9487d](frontend-results.md) | tests/historyFilters.test.jsx:21 checks reversed dates, alert and no applied change. Manual review of components/HistoryFilters.tsx:119 for the localized end-date association. |
| 256 | No matching tastings | Recover without losing the draft | pass | [d1d9487d](frontend-results.md) | Board 17 and tests/historyViews.test.jsx:49 check the no-results message and distinct Clear and Start callbacks. Manual review of components/Timeline.tsx:58–71 for page reset and draft-aware Start. |
| 257 | No matching tastings | Distinguish loading and failure | pass | [d1d9487d](frontend-results.md) | tests/historyViews.test.jsx:30 exercises loading, failure, filtered and unfiltered emptiness. browser/responsive.spec.js:320 checks the failure alert. Manual review of components/HistoryResults.tsx:35 for precedence. |
| 258 | Card and detail continuity | Same tea across three infusions | pass | [d1d9487d](frontend-results.md) | Board 19, History/Comparison, Review/SameTea and tests/historyViews.test.jsx:30 check the three-group fixture. browser/history.spec.js:72 traces Lemon from one card chip to two colored detail occurrences with seconds. |
| 259 | `Bounded trash review and confirmed purge` | Invalid batch | pass | [d1d9487d](frontend-results.md) | PrivateAPI.test_bin_and_purge rejects empty, malformed, zero, boolean and 101-entry arrays before deletion, including duplicates. |
| 260 | `Bounded trash review and confirmed purge` | Large confirmation | pass | [d1d9487d](frontend-results.md) | tests/privateLists.test.ts:34 checks the 201-ID snapshot and 100/100/1 batch order. PrivateAPI.test_bin_and_purge and TrashTests.test_scoped_purge check retries, restoration and foreign records. |
| 261 | `Bounded trash review and confirmed purge` | Interrupted purge | pass | [d1d9487d](frontend-results.md) | browser/privateLists.spec.js:58 simulates second-batch failure and failed refresh, checks no extra deletion on read retry and requires reconfirmation. tests/privateLists.test.ts:45 checks cancellation. |
| 262 | `Bounded trash review and confirmed purge` | Incomplete bin | pass | [d1d9487d](frontend-results.md) | tests/privateLists.test.ts:15 rejects an incomplete second page. browser/privateLists.spec.js:58 hides Empty trash after load failure and requires a successful retry. |

## tasting-profiles

[Specification](../../../specs/tasting-profiles/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 263 | Three synchronized tasting views | Move from tasting to inspection and back | pass | [d1d9487d](frontend-results.md) | tests/profileInteraction.test.ts:70 and browser/profile-live.spec.js:65 distinguish the manual filter from a draft edit as group 3 changes to 6 and the view switches. |
| 264 | Three synchronized tasting views | Preserve the working infusion | pass | [d1d9487d](frontend-results.md) | browser/profile-live.spec.js:65 selects All and returns to an unedited wheel. tests/profileInteraction.test.ts:146 checks trace and cell choices leave the draft intact. |
| 265 | Three synchronized tasting views | Consistent header across tasting and review | pass | [d1d9487d](frontend-results.md) | tests/profileControls.test.jsx:39,195 exercises localized controls, focus and linked panels. .storybook/profile-workspace.spec.mjs:120 and browser/profile-review.spec.js:113 check public review controls. |
| 266 | Three synchronized tasting views | Preserve the drawing area | pass | [d1d9487d](frontend-results.md) | .storybook/profile-workspace.spec.mjs:17,59,120 measures 840px with a 48px header on desktop, 358px at phone width and Ukrainian header clearance. |
| 267 | Three synchronized tasting views | No available view group | pass | [d1d9487d](frontend-results.md) | tests/profileWorkspace.test.tsx:72,113 checks the dedicated layout and stale control removal. stories/Review.stories.tsx PublicLoading and PublicUnavailable show both public states. |
| 268 | Stable wheel coordinates | Original wheel and equal distances | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:12 and tests/profile-scene.test.tsx:94 check the pinned outer order, alternate and retired wheels, hidden leaves and labels. |
| 269 | Stable wheel coordinates | Gaps and repeated identities | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:55,97,178 checks angles, sparse heights and no synthetic observations. browser/profile-review.spec.js:32 exercises overlapping points. |
| 270 | Stable wheel coordinates | First infusion shares the wheel plane | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:78 checks the first level at ground. .storybook/profile-scene.spec.mjs:46 exercises camera orbit and zoom. |
| 271 | Stable wheel coordinates | Missing first infusion | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:78,97 and tests/profile-scene.test.tsx:191 check non-first elevation and sparse spacing. |
| 272 | Five intensity levels and the level 4 fallback | Mixed strengths in one infusion | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:44 checks all five radii. tests/profilePanel.test.tsx:37 distinguishes unset values in hints. |
| 273 | Five intensity levels and the level 4 fallback | Unequal strengths over time | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:55 checks 5, unset and 1 as separate observations. browser/profile-parity.spec.js:50 compares mixed values across live, private and public scenes. |
| 274 | Five intensity levels and the level 4 fallback | Clear a value or open an older record | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:55, tests/profile-live.test.ts:43 and browser/profile-parity.spec.js:50 exercise clearing to zero, omission of strength and independent values. |
| 275 | Mist Study contours | One rounded valley | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:138,153 covers all 25 strength pairs, the 135-degree shoulder at 3 and a single valley. |
| 276 | Mist Study contours | Sparse return | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:138,153,178 checks singleton, opposite and wide gaps, return clearance and two faces per observed pick. |
| 277 | Mist Study contours | Colour over time | pass | [d1d9487d](frontend-results.md) | tests/profile-geometry.test.ts:178 and tests/profile-scene.test.tsx:147 check one-sided wash fading and exact tints for repeats. |
| 278 | Projection tracing panel | Trace a repeated aroma | pass | [d1d9487d](frontend-results.md) | tests/profilePanel.test.tsx:37,70 distinguishes row, menu and cell actions, empty cells, read-only state and trace labels. |
| 279 | Projection tracing panel | Inspect one infusion | pass | [d1d9487d](frontend-results.md) | tests/profileInteraction.test.ts:32,92 and .storybook/profile-panel.spec.mjs:23 exercise table and infusion changes. browser/profile-live.spec.js:65 navigates tower groups. |
| 280 | Projection tracing panel | Read and play a long tasting | pass | [d1d9487d](frontend-results.md) | tests/profilePanel.test.tsx:70 checks 1, 3 and 20 without playback. tests/profileInteraction.test.ts:121 checks manual control. .storybook/profile-panel.spec.mjs:99 reaches the final row and column. |
| 281 | Incomplete and untracked tastings | Tracking disabled | pass | [d1d9487d](frontend-results.md) | tests/profilePanel.test.tsx:123 and tests/profileReviewPages.test.tsx:72 cover unnumbered sessions without sequence controls in both projections. |
| 282 | Incomplete and untracked tastings | No drawable aromas | pass | [d1d9487d](frontend-results.md) | tests/profilePanel.test.tsx:139,150 and tests/profile-geometry.test.ts:97 check empty and inner-only rows without invented points. |
| 283 | Legible and operable projections | Read the tower | pass | [d1d9487d](frontend-results.md) | .storybook/profile-scene.spec.mjs:75 and tests/profile-scene.test.tsx:147 check name-only leaders and independent toggles. |
| 284 | Legible and operable projections | Inspect small and overlapping targets | pass | [d1d9487d](frontend-results.md) | tests/profile-scene.test.tsx:129, .storybook/profile-scene.spec.mjs:153 and .storybook/profile-panel.spec.mjs:62 check target thresholds, tie priority, bounded touch hints and keyboard access. |
| 285 | Legible and operable projections | Control the camera | pass | [d1d9487d](frontend-results.md) | .storybook/profile-scene.spec.mjs:46,75 exercises orbit, zoom and reset with selection retained. tests/profile-scene.test.tsx:55 checks the camera matrix. |
| 286 | Continuous view transitions | Direct and interrupted transitions | pass | [d1d9487d](frontend-results.md) | .storybook/profile-catalog.spec.mjs:19 and .storybook/profile-scene.spec.mjs:115 exercise interrupted reversals and one active surface. |
| 287 | Continuous view transitions | Reduced motion or unavailable renderer | pass | [d1d9487d](frontend-results.md) | .storybook/profile-scene.spec.mjs:115,183 and .storybook/profile-catalog.spec.mjs:48 check motion preference and unavailable canvas fallbacks with the table and full wheel. |

## tasting-sharing

[Specification](../../../specs/tasting-sharing/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 288 | Owner-issued link | Repeated request | pass | [d1d9487d](backend-results.md) | test_issue and share.spec.js:18 compare repeated issue with the reopened URL. |
| 289 | Owner-issued link | Unauthorized generation | pass | [d1d9487d](backend-results.md) | test_management, the HTTP probe and owner denial tests check authentication, ownership and CSRF. |
| 290 | Owner-issued link | Private management | pass | [d1d9487d](backend-results.md) | test_management and share.spec.js:97 check private state, revision, consent and no-store handling. |
| 291 | Owner-issued link | Concurrent operations | pass | [d1d9487d](backend-results.md) | test_issue and test_trash_races_issue check competing issuers and trash on separate connections. |
| 292 | Public result | Note consent | pass | [d1d9487d](backend-results.md) | test_management and share.spec.js:97 toggle each notes field. Compare omitted and included fields in the public response. |
| 293 | Public result | Anonymous visitor | pass | [d1d9487d](backend-results.md) | test_public_lifecycle and share.spec.js:23 follow the live tea through an anonymous visit. |
| 294 | Public result | Public modification | pass | [d1d9487d](backend-results.md) | The HTTP probe and test_public_lifecycle check forbidden public methods and unchanged content. |
| 295 | Link lifecycle | Revoke and reissue | pass | [d1d9487d](backend-results.md) | share.spec.js:97 revokes the first link and checks its replacement. test_management checks conflicts. |
| 296 | Link lifecycle | Trash and restore | pass | [d1d9487d](backend-results.md) | share.spec.js:67 and profile-review.spec.js:113 check that restoration cannot revive a link. |
| 297 | Link lifecycle | Permanent deletion | pass | [d1d9487d](backend-results.md) | share.spec.js:67 follows an old link after purge. test_public_lifecycle compares all unavailable responses. |
| 298 | Public review presentation | Anonymous or signed-in visitor | pass | [d1d9487d](frontend-results.md) | profile-review.spec.js:113 runs as member and guest. review-routes.test.jsx:35 checks request isolation. |
| 299 | Public review presentation | Previously visible result becomes unavailable | pass | [d1d9487d](frontend-results.md) | review-routes.test.jsx:75,101 and share.spec.js:97 check focus and page restoration after revocation. |
| 300 | Public review presentation | Shared layout on desktop and phone | pass | [d1d9487d](frontend-results.md) | Public review procedure checks 1440, 390, 740 and 320 px. Shared stories cover sparse data and long text. |
| 301 | Public review presentation | Anonymous inspection and revocation | pass | [d1d9487d](frontend-results.md) | profile-review.spec.js:113 checks both viewers. profileInteraction.test.ts:162 resets revoked inspection. |
| 302 | Public aroma intensity | Anonymous review | pass | [d1d9487d](frontend-results.md) | test_public_strengths_are_scoped_to_the_saved_group and the public review procedure check digits without editing. |
| 303 | Public aroma intensity | Access follows the tasting | pass | [d1d9487d](frontend-results.md) | test_public_lifecycle, profile-parity.spec.js:50 and share.spec.js:67 cover disclosure, trash and loss of access. |

## tasting-storage

[Specification](../../../specs/tasting-storage/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 304 | Explicit save | Guest cancels after login | pass | [d1d9487d](frontend-results.md) | auth.spec.js:16 and save.spec.js:5 check that returning after sign-in requires an explicit save. |
| 305 | Explicit save | Select tea | pass | [d1d9487d](frontend-results.md) | save.spec.js:24 and test_inline_and_existing_tea_with_sparse_strengths exercise the owned tea path. |
| 306 | Explicit save | Missing data | pass | [d1d9487d](frontend-results.md) | phone.spec.js:40 reveals invalid fields. Sparse save procedure checks the disabled empty state. |
| 307 | Explicit save | Guest details | pass | [d1d9487d](frontend-results.md) | auth.spec.js:16 signs in from Details with each provider and preserves the draft. |
| 308 | Explicit save | Save from the workspace | pass | [d1d9487d](frontend-results.md) | save.spec.js:5,63 exercise explicit submission and the receipt route. Check the live workspace stories. |
| 309 | Explicit save | `Phone action while Details is collapsed` | pass | [d1d9487d](frontend-results.md) | phone.spec.js:40 checks collapsed controls, focus and one save payload. |
| 310 | Explicit save | Pending phone save | pass | [d1d9487d](frontend-results.md) | phone.spec.js:40,224 and profile-live.spec.js:114 cover storage delay and pending submission controls. |
| 311 | Explicit save | Guest footer | pass | [d1d9487d](frontend-results.md) | auth.spec.js:16 and responsive.spec.js:360 exercise the guest controls and provider path. |
| 312 | Versioned observations | Retired since start | pass | [d1d9487d](backend-results.md) | publication.spec.js:6 saves the pinned wheel after a new catalog publication. |
| 313 | Versioned observations | Foreign leaf | pass | [d1d9487d](backend-results.md) | test_strict and test_strength_uses_pinned_version reject a choice outside the recorded version. |
| 314 | Mode-specific parameters | Tracked save | pass | [d1d9487d](backend-results.md) | Sparse save procedure sends only groups 2 and 5, with independent temperatures of 95 and 80. |
| 315 | Mode-specific parameters | Disabled at save | pass | [d1d9487d](frontend-results.md) | save.spec.js:109 and metadata.test.jsx:28 exclude hidden assignments and measurements after reload. |
| 316 | Mode-specific parameters | Restore before saving | pass | [d1d9487d](frontend-results.md) | Sparse save procedure restores the original temperature after turning tracking off and back on. |
| 317 | Mode-specific parameters | Invalid input | pass | [d1d9487d](backend-results.md) | test_numeric_fields_and_nulls and test_strict check numeric bounds, invalid types and empty fields. |
| 318 | Mode-specific parameters | Current brewing fields | pass | [d1d9487d](frontend-results.md) | metadata.test.jsx:28 and the sparse save procedure check the current measurements for each mode. |
| 319 | Mode-specific parameters | Return to an invalid measurement | pass | [d1d9487d](frontend-results.md) | phone.spec.js:193 returns to the infusion with the invalid field. |
| 320 | Atomic submission | Lost response | pass | [d1d9487d](frontend-results.md) | save.spec.js:63 and test_retry_after_a_lost_receipt replay the same body. test_race exercises concurrent save. |
| 321 | Atomic submission | Partial failure | pass | [d1d9487d](backend-results.md) | test_failed_second_group_rolls_back_first_group_and_tea checks the database after a forced failure. |
| 322 | Metadata corrections | Rewrite attempt | pass | [d1d9487d](backend-results.md) | test_patch and test_invalid_corrections_roll_back_earlier_measurements check rejected edits and unchanged choices. |
| 323 | Inline tasting details | Desktop details and save footer | pass | [d1d9487d](frontend-results.md) | Live workspace stories and responsive.spec.js:207 check tracked details and validation at the footer. |
| 324 | Inline tasting details | Reflow during entry | pass | [d1d9487d](frontend-results.md) | phone.spec.js:40 and responsive.spec.js:192,207 check reflow while preserving edits and one wheel. |
| 325 | Inline tasting details | No tea selected | pass | [d1d9487d](frontend-results.md) | phone.spec.js:40 checks reveal and correction of the missing tea. tea.test.jsx covers the chooser. |
| 326 | Inline tasting details | New tea | pass | [d1d9487d](frontend-results.md) | Sparse save procedure enters an inline name and type. Check the receipt and test_inline_and_existing_tea_with_sparse_strengths. |
| 327 | Inline tasting details | Unavailable tea | pass | [d1d9487d](frontend-results.md) | save.spec.js:24 keeps an unavailable selection visible and editable. |
| 328 | Inline tasting details | Optional rating | pass | [d1d9487d](frontend-results.md) | Sparse save procedure selects rating 4, clears it and saves. test_numeric_fields_and_nulls checks input. |
| 329 | In-place save recovery | Offline and validation failures | pass | [d1d9487d](frontend-results.md) | save.spec.js:152 and intensity.spec.js:112 compare offline and rejected edits. |
| 330 | In-place save recovery | Pending or lost response | pass | [d1d9487d](frontend-results.md) | save.spec.js:63 and profile-live.spec.js:114 check disabled writes, identical retry and selective cleanup. |
| 331 | In-place save recovery | Conflicting save | pass | [d1d9487d](frontend-results.md) | save.spec.js:152 and test_invalid_changes_conflict_before_submission_validation preserve conflicting drafts. |
| 332 | Optional intensity in observation groups | Mixed values and historical catalog | pass | [d1d9487d](backend-results.md) | test_strength_uses_pinned_version and test_inline_and_existing_tea_with_sparse_strengths compare sparse maps. |
| 333 | Optional intensity in observation groups | Visible mode only | pass | [d1d9487d](frontend-results.md) | metadata.test.jsx:6 and intensity.spec.js:112 check independent values for visible modes. |
| 334 | Optional intensity in observation groups | Missing values and old clients | pass | [d1d9487d](backend-results.md) | test_untracked_strengths_and_omissions and test_migrated cover omitted strengths and legacy rows. |
| 335 | Optional intensity in observation groups | Save after a reset | pass | [d1d9487d](frontend-results.md) | drafts.test.js and metadata.test.jsx:6 check reset and projection. Check plain picks in intensity.spec.js:10. |
| 336 | Optional intensity in observation groups | Invalid map | pass | [d1d9487d](backend-results.md) | test_bad_strengths_reject_entire_submission and test_intensities_match_normalized_group_keys check map and key errors. |
| 337 | Optional intensity in observation groups | Replays and corrections | pass | [d1d9487d](backend-results.md) | test_strengths_survive_replay_and_metadata_changes and intensity.spec.js:112 preserve original occurrences after retries. |

## tasting-wheel

[Specification](../../../specs/tasting-wheel/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 338 | Live highlighting | Pick and remove | pass | [d1d9487d](frontend-results.md) | app.spec.js and phone.spec.js:262 check selection and removal. print.spec.js:71 checks adjacent touch targets. |
| 339 | Live highlighting | Switch infusion | pass | [d1d9487d](frontend-results.md) | tracking.spec.js and phone.spec.js:124 exercise assignment, group switching and independent highlights. |
| 340 | Historical wheel | Redesign and catalog drift | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 intercepts a redesigned current wheel. review.test.jsx:5 retains historical labels and unpicked leaves. |
| 341 | Historical wheel | Explore history | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 clicks the read-only wheel and compares both the saved data and local draft. |
| 342 | Historical filtering | Shared aroma | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 selects each row with Lemon. review-model.test.ts:73 checks the original occurrence. |
| 343 | Saved tasting workspace | Wide review | pass | [d1d9487d](frontend-results.md) | Private review procedure measures the 840 px wheel at (300,54) and both 270 px panels on 1440 × 900. |
| 344 | Saved tasting workspace | Reading a saved tasting | pass | [d1d9487d](frontend-results.md) | review.spec.js:5,72 check metadata, read-only selections and corrections with a filter active. |
| 345 | Saved tasting workspace | Rollers and artwork | pass | [d1d9487d](frontend-results.md) | Review SpringWheel and TwentyGroups at both sizes. Check landscape height, scroll to 20, press it and compare header, details and wheel bounds. |
| 346 | Saved tasting workspace | Compact review | pass | [d1d9487d](frontend-results.md) | Review SpringWheel measures the 44 px switch and 358 px wheel at 390. review.spec.js:5 switches panes with keyboard focus. |
| 347 | Saved tasting workspace | Intermediate and short screens | pass | [d1d9487d](frontend-results.md) | review.spec.js:5,92 rotate through short, phone and tablet sizes without overflow. |
| 348 | Saved tasting workspace | Unavailable historical wheel | pass | [d1d9487d](frontend-results.md) | profile-review.spec.js:83 retries a missing historical wheel and checks details and archive restrictions. |
| 349 | Saved tasting workspace | Inspect saved profiles | pass | [d1d9487d](frontend-results.md) | profile-review.spec.js:32 and profileInteraction.test.ts:92 inspect overlapping points and return to the saved filter. |
| 350 | Linked review summaries | Combined view | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 checks union and numbered filters. review-model.test.ts:73 preserves group-specific strengths. |
| 351 | Linked review summaries | Individual view | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 and profile-review.spec.js:32 check row selection and highlight changes. |
| 352 | Linked review summaries | Partial or missing measurements | pass | [d1d9487d](frontend-results.md) | review-model.test.ts:93 and the PublicPartial story check preserved readings and absent values. |
| 353 | Linked review summaries | No measurements anywhere | pass | [d1d9487d](frontend-results.md) | Review NoMeasurements in both languages and sizes. Compare empty readings with review-model.test.ts:108. |
| 354 | Linked review summaries | Choice identity and untracked results | pass | [d1d9487d](frontend-results.md) | review.test.jsx:42 and review-model.test.ts:108 check gaps, untracked data and distinct translated choices. |
| 355 | Linked review summaries | Language, identity and ordering | pass | [d1d9487d](frontend-results.md) | review.spec.js:5 switches to Ukrainian. review-model.test.ts:128 checks sorted identities. |
| 356 | Linked review summaries | Carry a review selection through both projections | pass | [d1d9487d](frontend-results.md) | profileInteraction.test.ts:92,112 and profile-review.spec.js:32 exercise projection and return to a filtered row. |
| 357 | Concentric wheel labels | Reading around the wheel | pass | [d1d9487d](frontend-results.md) | arcLabel.test.jsx:10,33 check centered paths and reversed lower labels. |
| 358 | Concentric wheel labels | Language and available space | pass | [d1d9487d](frontend-results.md) | print.spec.js:3 measures text in all weights and both languages. arcLabel.test.jsx:10 checks references. |
| 359 | Concentric wheel labels | Selecting a curved taste word | pass | [d1d9487d](frontend-results.md) | phone.spec.js:262 taps a curved word. print.spec.js:71 checks nearby selections after resize. |
| 360 | Concentric wheel labels | Review after catalog edits | pass | [d1d9487d](frontend-results.md) | arcLabel.test.jsx:55 and review.spec.js:5 retain recording-time hierarchy and colors. |
| 361 | Concentric wheel labels | Matching category weights | pass | [d1d9487d](frontend-results.md) | print.spec.js:3 and the typography check compare family and subgroup weights. |
| 362 | Concentric wheel labels | Room for radial aromas | pass | [d1d9487d](frontend-results.md) | print.spec.js:3 measures radial labels and print.spec.js:94 fills the tray. |
| 363 | Concentric wheel labels | Consistent choice emphasis | pass | [d1d9487d](frontend-results.md) | print.spec.js:3 compares normal and selected weights. review.spec.js:5 checks selected historical labels. |
| 364 | Deep paper grain on the tasting wheel | Consistent grain at both sizes | pass | [d1d9487d](frontend-results.md) | print.spec.js and review.spec.js:92 invoke expectWheelPaper. Compare desktop and phone boards. |
| 365 | Deep paper grain on the tasting wheel | Inner character grain | pass | [d1d9487d](frontend-results.md) | Inspect browser/wheelPaper.js masks for the character band. print.spec.js:60,71 check overlays and hit targets. |
| 366 | Deep paper grain on the tasting wheel | Interactive wheel | pass | [d1d9487d](frontend-results.md) | print.spec.js:60,71 and intensity.spec.js:10 check pointer, focus and touch behavior above the tile. |
| 367 | Deep paper grain on the tasting wheel | Historical palette | pass | [d1d9487d](frontend-results.md) | token-branches.test.jsx:32 and review.spec.js:5 check frozen fills, read-only filtering and the paper overlay. |
| 368 | Deep paper grain on the tasting wheel | Missing paper asset | pass | [d1d9487d](frontend-results.md) | print.spec.js:223 blocks the tile and checks wheel interaction. |
| 369 | Read-only strength in saved results | Review repeated aromas | pass | [d1d9487d](frontend-results.md) | Review SharedIntensity checks digits 2, 3, 4 and 5 without a slider. review.spec.js:5 switches languages, presses the chip area and changes panels. |
| 370 | Read-only strength in saved results | Unnumbered result and older records | pass | [d1d9487d](frontend-results.md) | review-routes.test.jsx:35 and review-model.test.ts:108 check unnumbered and sparse results without editing controls. |
| 371 | Read-only strength in saved results | Different levels of detail | pass | [d1d9487d](frontend-results.md) | test_card_choices and historyViews.test.jsx:30 check distinct summary IDs. review.spec.js:5 opens the repeated occurrences. |

## tea-collection

[Specification](../../../specs/tea-collection/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 372 | Private tea collection | Minimal tea | pass | [d1d9487d](backend-results.md) | Collection test_requirements and test_valid_years_and_optional_producer exercise the minimum owned record. |
| 373 | Private tea collection | Validation | pass | [d1d9487d](backend-results.md) | Collection test_invalid_type_name_and_year and test_create_and_inline_reject_extra_fields cover invalid inputs. |
| 374 | Private tea collection | Ownership isolation | pass | [d1d9487d](backend-results.md) | Collection test_session_owner_and_restricted_methods and test_only_owner_can_restore_without_changing_details reject other owners. |
| 375 | Controlled tea types | Type added | pass | [d1d9487d](backend-results.md) | Collection test_type_order_and_guest_access loads controlled choices. Add a type in admin and check its presence in the guest list. |
| 376 | Historical references | Correction | pass | [d1d9487d](backend-results.md) | Collection test_five_tastings_follow_the_same_tea_after_correction_and_archive and share.spec.js:23 follow the live tea. |
| 377 | Historical references | Archive | pass | [d1d9487d](backend-results.md) | Collection test_archive_list and collection.spec.js:52 prevent reuse while preserving historical results. |
| 378 | In-place collection management | Browse | pass | [d1d9487d](frontend-results.md) | collection.spec.js:4 opens My teas independently and exercises the active list. |
| 379 | In-place collection management | Desktop collection frame | pass | [d1d9487d](frontend-results.md) | responsive.spec.js:128 measures an 880 px collection at x=280 and a title at y=76. Check the collection board. |
| 380 | In-place collection management | Add and cancel | pass | [d1d9487d](frontend-results.md) | Collection procedure rejects blank names, keeps typed producer, then cancels with zero writes. collection.spec.js:4 saves a valid tea. |
| 381 | In-place collection management | Edit in context | pass | [d1d9487d](frontend-results.md) | collection.spec.js:4 edits an active tea in its row. Collection procedure checks the historical warning, cancel and saved producer after reload. |
| 382 | In-place collection management | Preserve an undisplayed harvest year | pass | [d1d9487d](frontend-results.md) | Collection procedure patches a year to 2025, changes the producer without year and checks the stored year after reload. A new tea has null year. |
| 383 | In-place collection management | Narrow list | pass | [d1d9487d](frontend-results.md) | Collection procedure keeps the edited value and both actions across 768, 390 and 320 px. responsive.spec.js:128 resizes with a long producer and switches language. |
| 384 | Archived tea visibility | Archive from a row | pass | [d1d9487d](frontend-results.md) | collection.spec.js:52 aborts archive once, retries, checks the active picker and opens both saved and shared results. |
| 385 | Archived tea visibility | Inspect archived teas | pass | [d1d9487d](frontend-results.md) | collection.spec.js:52 opens and dismisses archived teas with a pending name. collection.spec.js:4 checks the restore icon and recovery. |
| 386 | Archived tea visibility | Restore a tea | pass | [d1d9487d](frontend-results.md) | collection.spec.js:4 aborts restoration once, retries and checks the saved values. test_only_owner_can_restore_without_changing_details checks access. |
| 387 | Archived tea visibility | Archive request isolation | pass | [d1d9487d](backend-results.md) | test_archived_scope_is_exact_and_pages_preload_types and PrivateAPI.test_collection_contract compare active, archived and unauthorized reads. |
| 388 | Complete personal tea lists across pages | More teas than one page | pass | [d1d9487d](frontend-results.md) | PrivateAPI.test_collection_contract crosses 100 tied records. privateLists.spec.js:37 reaches a later page. |
| 389 | Complete personal tea lists across pages | Interrupted or stale load | pass | [d1d9487d](frontend-results.md) | privateLists.spec.js:37 retries a throttled page. privateLists.test.ts checks continuation handling. |

## wheel-catalog

[Specification](../../../specs/wheel-catalog/spec.md)

| ID | Requirement | Scenario | Result | Revision | Test or manual observation |
| ---: | --- | --- | --- | --- | --- |
| 390 | Initial catalog | Seed twice | pass | [d1d9487d](backend-results.md) | Wheels test_seed_preserves_ids_and_edits and harness seed check compare both runs, current publication and stable identifiers. |
| 391 | Immediate publication | Reorganize the wheel | pass | [d1d9487d](backend-results.md) | Wheels test_admin changes order and parent. test_pinned_versions_need_no_live_queries reads the old snapshot. |
| 392 | Immediate publication | Invalid structure | pass | [d1d9487d](backend-results.md) | Wheels test_structure, test_immutable and test_invalid_changes_leave_publication_unchanged cover invalid parents, cycles, kind and labels. |
| 393 | Immediate publication | Concurrent editors | pass | [d1d9487d](backend-results.md) | Wheels test_race_and_rollback exercises competing publishers and a failed snapshot. |
| 394 | Retirement and restoration | Retire a branch | pass | [d1d9487d](backend-results.md) | Wheel test_reads retires a branch and checks old membership. test_admin checks retirement from Django admin. |
| 395 | Retirement and restoration | Restore a branch | pass | [d1d9487d](backend-results.md) | Wheel test_reads restores the branch while a leaf remains retired. test_admin checks the publication path. |
| 396 | Pinned catalog lookup | Resume after rename | pass | [d1d9487d](backend-results.md) | publication.spec.js:6 resumes the original version after an editor changes the label and checks a public read. |

## Additional scope

### Backend architecture verification

[Six requirements and 15 scenarios](../../../specs/backend-architecture-verification/spec.md) supplement the original inventory.
See the [harness checks](../2026-12-24-establish-backend-architecture/verification.md) at `89c4161` and the [strict checks](backend-results.md) on the candidate.
The temporary allowance phase ended when the last original finding disappeared. Its original tests still run on isolated fixtures.

| Requirement | Scenario | Result | Evidence |
| --- | --- | --- | --- |
| Discoverable backend guidance | First change without prior conversation | pass | Both agent entry points lead to the history queries, serializers, views and tests. |
| Discoverable backend guidance | Backend planning and review | pass | Check the planning, dependency and exception instructions in backend/AGENTS.md and openspec/config.yaml. |
| Discoverable backend guidance | Mixed scope | pass | The original UI rules are byte-identical. Both sets of instructions apply to mixed work. |
| Feature boundaries | Registration and feature placement | pass | Boundary tests check valid registration and reject application-root business modules. |
| Feature boundaries | Forbidden dependency | pass | Absolute, relative, local and aliased imports fail for disallowed dependencies. |
| Feature boundaries | Layer inversion or cycle | pass | Boundary tests reject forbidden model dependencies, service HTTP calls and import cycles. |
| Consistent Python style | A new file violates the style policy | pass | Style tests check lint and format failures in independent stages. |
| Consistent Python style | Existing migration history | pass | Style tests check both implicit and explicit Ruff configuration. The migration stage checks all nine files. |
| Temporary allowance for existing findings | Unchanged legacy code | pass | The harness recorded 212 original findings. Only the transitional default accepted the exact set. |
| Temporary allowance for existing findings | Replacement or duplicate | pass | Verification fixtures reject replacement source, changed formatting and duplicate occurrences. |
| Temporary allowance for existing findings | Removal | pass | The default and explicit strict commands reject restored entries, including a stale entry without matching source. |
| Reproducible backend verification | Clean checkout | pass | Clean command runs use new database projects and remove them. |
| Reproducible backend verification | Missing prerequisite or failed test | pass | Missing tools, missing test IDs and command failures produce non-passing results in the negative controls. |
| Compatibility evidence | Contract drift | pass | Schema, migration, seed and HTTP mutations fail the comparison fixtures. |
| Compatibility evidence | Missing behavior evidence | pass | A missing inventory fails. A complete inventory still reports behavior as unverified. These rows retain all actual discrepancies. |

### Other active changes

The [selected segment change](../../extend-selected-wheel-segments/specs/tasting-wheel/spec.md) has three scenarios.
The [client report](frontend-results.md) covers the selected radii at both sizes, deselection at the tip and read-only review. These checks use the unchanged client.

The [deployment change](../2027-01-01-harden-production-deployment/verification.md) has nine account and 18 platform scenario headings.
Some overlap with the original inventory. The [platform report](platform-results.md) separates local results by scenario from required staging evidence.
Keep the production gate closed. Its owner retains staging tasks 5.3 and 5.4. This review changes neither active change.

The separate frontend architecture plan lives outside this worktree. It requires a combined check on its own integration revision.
