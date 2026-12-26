# Czech tea ceremony review · OpenSpec 5.7

**Result** — Codex completed the owner-authorized AI review on 26 December 2026. Both journeys passed after the corrections below. I found no unresolved meaning in the reviewed copy or the two standard editions. Deployment still needs separate approval.

[All 244 interface strings and 170 wheel names](czech-review.md) · [Tea terminology and source decisions](../terminology.md) · [Implementation checks](../implementation.md)

## What I reviewed

I read the Czech interface by task, with the control, action, nearby wording and actual values in view. I compared the wheel in branch order with the English and Ukrainian names from each edition. I checked how each term reads when the parent category disappears. The complete wording sheet includes status codes, rare errors, draft recovery, count forms and interpolations. These received a contextual reading with populated examples. The two successful ceremonies did not trigger every failure state.

I used local Chromium 161.0.8219.4 with Czech language, Prague time and a disposable gateway. I selected Čeština from the globe in each fresh session. The desktop used 1440 × 900 with pointer and keyboard. The phone used 390 × 844 with mobile viewport and touch emulation, including a long press and movement on the intensity scale. A second phone width of 320 × 568 covered Storybook layout and wording. I inspected screenshots and the browser accessibility tree. No physical phone, screen reader audio, independent human reviewer or real identity provider was involved.

### Resources checked

The working tree was based on `d2b461e`. The original walkthrough used Czech client SHA-256 `85c190bb73217b6f5593d46af0dfe1f6b817b145f1a21b7f638d6ef14d03c07a`. The catalog did not need a translation change.

The language parity follow-up revised only `ui.legacyWheel` in the Czech client (SHA-256 `ad3b12a755c2fc4711940af85a9445b335327b667a4e4a5c72126502cd1f2bd4`). I rechecked the [wording sheet](czech-review.md#resources) and the offline tasting at 1440, 390 and [320 px](ceremony/320-recovery.png). “Názvy na kole vůní” identifies the wheel labels still shown in English. The controls and infusion number stay in Czech. “Zkusit znovu” retries loading the names without saving the tasting.

| Local wheel ID | Format | Published UTC | Comparison with its own sources |
| --- | --- | --- | --- |
| 1 | Original, revision 1 | 2026-12-26T21:43:27.077681Z | 146 of 146 names matched |
| 2 | Print, revision 2 | 2026-12-26T21:43:27.125938Z | 170 of 170 names matched |

I compared depth, order, node kind and all three names in both version responses. The catalog check also reported 170 of 170 current rows. The live ceremonies used ID 2. All 142 selectable names appeared in the accessibility snapshots for the initial wheel, second infusion, saved review and anonymous review with and without notes on both screens. I checked the 26 rendered category names against the same snapshots. I reviewed the two inner ring headings, Chuť a textura and Charakter, in the source trees. ID 1 has no taste or character rings.

## One tea, two infusions

I created Spring Mist, an Oolong from Cloud Ridge, harvest 2026. The tea and producer names, stored type and written observations stayed verbatim. Each preparation used 4 g of tea and 150 ml of water.

| Round | Preparation | Observation | Meaning checked |
| --- | --- | --- | --- |
| 1. nálev | 85 °C, 20 s | Limetka 3/5 · Svíravý | Citrus aroma with a drying sensation |
| 2. nálev | 90 °C, 30 s | Limetka 2/5 · Vápno 1/5 · Hořký | The citrus fades, a faint mineral impression appears and the infusion tastes bitter |

I also selected the same four impressions before turning on tracking in a separate guest draft. The assignment grid kept **Potvrdit** disabled until every row had a selection. I assigned Limetka to both infusions and the remaining three to the appropriate single infusion. This verifies why the prompt needs “alespoň jeden nálev”.

| Step | Desktop and phone result |
| --- | --- |
| Begin and prepare | I checked guest guidance, sign-in, the empty or populated history, a new tea, brewing units, editable values and the second infusion. The ordinal “2. nálev” identifies a round. The total “2 nálevy” counts rounds. |
| Celé kolo vůní | Both Lime choices stayed distinguishable on the wheel, in chips, in removal names and in saved results. Hořký and Svíravý carry no aroma score. |
| Chuťový profil | Tracing Limetka gave “Limetka · 1. nálev · Intenzita 3 z 5 · Výrazný tón” and “Limetka · 2. nálev · Intenzita 2 z 5 · Jemný náznak”. Vápno appeared only in round two with “Sotva znatelný tón”. |
| Vývoj chuti ve 3D | The traced aroma persisted. I isolated round one and compared Tabulka and Nálevy. The breakdown included the measurements and the appropriate taste or texture for each round. I repeated the three views in the owner and public results. |
| Rate, write and save | I rated the tea 4/5 and entered “V prvním nálevu vyniká limetka. Druhý má lehce minerální tón.” in Poznámky. Each run sent one tasting submission. I verified the stored rating, exact note, both rounds and all eight measurements. Final local record IDs were 4 on desktop and 3 on phone. |
| Find and reopen | I applied the Hořký history filter, checked the matching card and removed “Vjem · Hořký”. The cards and reopened results preserved the impressions. The short Czech date became a timestamp with seconds in detail. |
| Share and revoke | A separate anonymous browser first saw no written note. After consent it saw the exact text. I withdrew consent and confirmed the note disappeared, then revoked the link and read “Degustace není dostupná.” Each anonymous run made four public API reads and no private API requests. |

### Screenshots from the gateway

[Saved desktop tasting](ceremony/1440-saved.png) · [Shared desktop 3D view](ceremony/1440-public-tower.png) · [Phone brewing](ceremony/390-brewing-2.png) · [Touch intensity](ceremony/390-intensity.png) · [Phone profile](ceremony/390-live-profile.png) · [Shared phone notes](ceremony/390-shared.png)

## Findings and retests

I revised 19 Czech messages, added two labels for mixed selections and corrected two shared accessible readings. The [full text](czech-review.md#interface) gives the final wording.

| Finding | Correction and retest |
| --- | --- |
| The introduction promised a timer. The application stores a start time and accepts a steeping duration. | “Čas začátku se zaznamená automaticky.” The next step now refers to each fresh pour. I checked the start screen and both Doba louhování fields. |
| The intensity hint implied that every selection can be scored. | “Podržte název vůně ve vnějším kruhu a nastavte její intenzitu.” I set scores using keyboard and touch and compared the resulting profile cells. |
| History and assignment treated bitterness and astringency as smells. | The broader label is Vjem. The profile keeps Vůně because its trace table contains only aromas. I checked Všechny vjemy, the Hořký filter, chip removal, neutral selection totals, assignment and removal prompts. |
| The draft message referred to a button that changes during an unconfirmed save. | The new guidance describes how long the draft stays local. I checked normal save, pending and retry copy. The guest steps make signing in and saving separate actions. |
| The empty rating repeated “Hodnocení”. The profile heading ran into “Oolong”. | The rating group and its live region now say “Bez hodnocení”. After clearing 4/5 I checked the announcement. Live, owner and public profile text now has a word break before the tea type. |
| Generic status labels lacked a subject. | The unavailable tea now reads “Archivovaný nebo nedostupný čaj”. A revoked public result names the unavailable tasting. No-result guidance offers removing one or all filters. |

I retained **Brusinky** for the shared berry impression and **Muškátový oříšek** for the confirmed spice. I checked **Máslo** as an aroma and **Máslovitý** as a quality of the infusion. The [terminology notes](../terminology.md) explain the other decisions. Czech tea usage supports repeated nálevy and distinguishes astringency from bitterness. [Buddha čajovna menu](https://buddhacajovna.cz/menu/current) · [Čajový dýchánek cultivar comparison](https://www.cajovydychanek.cz/a/shimamidori-kuritawase-a-saemidori-srovnani-japonskych-cajovych-kultivaru)

## Additional checks in Storybook

I opened 14 permanent examples at all three widths and 36 more at desktop and phone sizes. These included the empty and failed states in history, tea restoration, trash, sharing, draft recovery, profile fallback, assignment, invalid dates and correction errors. No page exceeded its viewport width. The history date error correctly described the order of the two dates. The empty assignment message warned that confirming would remove all selected impressions. The validation example starts in Ukrainian. Switching its open alert to Czech produced “Před uložením vyberte čaj.” at both widths. The older offline example correctly warns in Czech when its original English labels are still needed.

[Assignment before confirmation](ceremony/320-assignment.png) · [Missing tea](ceremony/390-validation.png) · [Invalid date range and mixed filter](ceremony/390-filters.png)

## Reproduction and limits

Use the [walkthrough](czech-review.md#walkthrough) in an isolated installation with mock sign-in. Repeat the above rounds as an owner and open the new link in a clean browser context. Confirming a public link on the local gateway does not authorize a live release. Check the actual installation’s own publications, custom and retired terms, existing links and earlier drafts using the [catalog procedure](../../../../../backend/CZECH.md). Recheck changed resources in context.
