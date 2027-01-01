# Named wheel Storybook evidence

The four permanent entries in `Pages/Administration/Named wheels` are `pages-administration-named-wheels--edit`, `--create`, `--conflict` and `--interrupted`. The two component examples are `organisms-named-wheels--table` and `--empty`. All use local fixtures. The page renders the production navigation and editor. The site adapter owns persistence.

Chromium on port 6392 rendered the temporary `pages-prototypes-wheel-builder--named` and the permanent editor in English, Ukrainian and Czech at 1440 × 900 and 390 × 844. Both showed eleven rows with Morning ink selected. Enter on desktop and a tap on the phone opened creation with the same design and collection and an empty wheel name. Focus moved to the new heading. Every comparison stayed within the viewport horizontally.

| Revision 2 | Permanent example | Review |
| --- | --- | --- |
| [Edit at 1440](evidence/edit-1440.png) | [Edit](evidence/current-edit-1440-en.png) | The table and 345.72 px preview keep their geometry. The compact tiles now use published Spring Mist thumbnails. |
| [Create at 1440](evidence/create-1440.png) | [Create](evidence/current-create-1440-en.png) | The form stays beside the 487.19 px sample. |
| [Edit at 390](evidence/edit-390.png) | [Edit](evidence/current-edit-390-en.png) | The 328 px selected preview stays above the scrollable names and paired selectors. |
| [Create at 390](evidence/create-390.png) | [Create](evidence/current-create-390-en.png) | The sample stays above the name, selectors and action buttons in a 358 px column. |

Current captures show the requested viewport. The supplied comparison records include extra page height. Within the viewport the only pixel differences between the two supplied English creation captures and their current screens come from the larger shared header wordmark. All six creation captures matched the development prototype pixel for pixel. Edit retains the same geometry with production thumbnails and preview artwork. No original capture was replaced.

All 24 combinations of four page states, two viewports and three languages passed local interaction checks. Changing Morning ink to Lotus and TeaRoom left Evening ink unchanged. Creating another Ink currents wheel selected row twelve. Both error states kept the form and exposed an alert. The six Playwright cases in `frontend/.storybook/wheels/administration.spec.mjs` passed against an offline build. They also cover two pending assignments, isolated cancel and save, an incompatible pairing, a duplicate name, a repeated pair, retry, keyboard and touch, and the return link. The local operation callback allows the offline runner to simulate a response without a live account.

After the approved prototype was removed, Chromium reopened Edit, Create, Conflict and Interrupted at both sizes in all three languages. All 24 checks passed again. The development and rebuilt standalone indexes retained all six component and page examples. The [wheel catalog verification](../archive/2027-01-01-organize-wheel-design-catalog/story-evidence.md) records the before-and-after index comparison.
