# Storybook composition checks

Grouped examples belong to `frontend/stories/tasting/wheelCatalog.ts`, `frontend/stories/profile/TastingStyles.stories.tsx` and `frontend/stories/review/`. The current Lotus uses revision 6 and artwork 2 with the same grouped root as Glazed Cup. Earlier Lotus keeps revision 2 and artwork 1 with all reference rings. The public fixture supplies revision and root only.

Chromium on the Node 24 development Storybook at port 6392 passed all 66 renders below. Each story ran at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech with reduced motion. Desktop keyboard arrows and phone touch selected both projections in the current Lotus, historical Lotus and Shino reviews. The current Lotus drawing had 136 outer choices and no inner choices. The saved Lotus contained 120 outer, 10 taste/texture and 12 character choices. A deliberately mismatched publication exposed the unavailable alert. A locked sample had no apply action.

| Area | IDs under the indicated prefix |
| --- | --- |
| `pages-review--` | `current-lotus`, `current-lotus-profile`, `current-lotus-tower`, `public-lotus-tower`, `lotus-unavailable`, `saved-lotus`, `historical-lotus-profile`, `historical-lotus-tower`, `saved-shino` |
| `pages-tasting-wheels--` | `locked-lotus`, `lotus-folio` |

Compare current [desktop](evidence/current-lotus-1440-en.png) and [phone](evidence/current-lotus-390-ua.png) to historical [desktop](evidence/saved-lotus-1440-en.png) and [phone](evidence/saved-lotus-390-ua.png). The earlier story IDs remain available. These are local reader and visual checks. Server persistence, contract and gateway checks belong to the integration evidence.
