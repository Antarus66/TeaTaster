# Tea Taster · Which notes belong on the wheel?

**Research snapshot · 28 December 2026** · [Research index](../README.md) · [Product directory](#directory) · [Catalogs and screenshot sources](catalogs.md) · [Cross-product index](by-term.csv) · [Tea Taster’s 142 choices](tea-taster.csv) · [All observations](terms.csv)

**Keep the infusion-by-infusion model. Make common tea notes easier to name and give the finish its own place.** The current outer wheel can distinguish two honeys, two chocolates and two kinds of fog. It cannot say “orchid, peach, toasted rice, wet stone” directly, or record that sweetness appeared *after* swallowing. A taster can write this down, but cannot select those observations as such across pours.

**Ginger and clove occur in all five complete lists.** Orchard fruit and roast notes recur across tea-specific tools. All five lists also use seaweed on its own or in a combined label. Tea Taster already has **Algae**. Test whether a search for seaweed can lead tasters to that choice.

The recommendations below are hypotheses to test against the [Tea Taster catalog](catalogs.md#mine) at revision `bc1de10`.

## Where to start

- **For every word and its parent**, open [the product catalogs](catalogs.md). Each row refers to a numbered source above the table. The first table is Tea Taster.
- **For one word across all products**, filter [by-term.csv](by-term.csv) by label. The five complete lists have dedicated columns. Other cells include the product, context and evidence type. Case is folded. Singular and plural remain separate here.
- **For the reverse comparison**, [tea-taster.csv](tea-taster.csv) starts with each English, Ukrainian and Czech label, its seed key, and the same or related choices in other apps.
- **For custom analysis**, [terms.csv](terms.csv) has one observation per row, including evidence and source URLs. Filter by Product, Category or context, Kind and Comparison. The 1,430 rows include baseline choices, repeated labels, rating axes, examples and reference terms.

## Five lists that can be compared end to end

The fixed lists below contain **331 note entries and 218 distinct English strings** after lowercasing. They include one multi-food wheel and one coffee-and-tea application in tea mode. The comparison excludes intensity levels, scores, separate fault checklists and broad selectable parents. Every combined button stays one choice. None of the counts measures what people most often taste.

| Full product vocabulary | Notes | Same label | Equivalent | Related only | Check meaning | No match mapped |
| --- | --- | --- | --- | --- | --- | --- |
| [tea.degree](catalogs.md#de) | 64 | 8 | 3 | 28 | 0 | 25 |
| [GustoNote · Tea](catalogs.md#gn) | 64 | 15 | 1 | 25 | 3 | 20 |
| [Tea Log · Lil Lantern](catalogs.md#ll) | 67 | 15 | 1 | 26 | 2 | 23 |
| [FlavorWheel · Tea](catalogs.md#fw) | 96 | 25 | 2 | 25 | 4 | 40 |
| [Tastory](catalogs.md#tast) | 40 | 9 | 1 | 15 | 0 | 15 |
| Total | 331 | 72 | 8 | 119 | 9 | 123 |

The 80 same-label or equivalent occurrences correspond to **40 different Tea Taster choices**, 38 outer leaves and two inner ones. The comparison is intentionally strict. For example, “honey” is related to both honey choices and equals neither. A blank overlap for Character says little about its value because other products can express impressions with scores or prose. Never use these counts as a removal rule.

| Product source | How it groups notes | Advantage |
| --- | --- | --- |
| [tea.degree](https://tea.degree/instruments/wheel) | 16 families, exactly four terms each | A small group for every prompt, including aged, camphor, mineral and sweet-grain. A separate 10-axis scorecard. |
| [GustoNote · Tea](https://infusion.gustonote.com/) | 9 aroma families, 15 subgroups, 8 faults outside the picker | Aroma ratings for dry leaf and liquor can diverge. A distinct way to mark an unwanted level of roast. |
| [Tea Log · Lil Lantern](https://www.lillantern.com/tea-log/) | 15 families plus body, texture, astringency and finish | Separates a grassy note from a green vegetable or herb. Dry and wet leaf tags are distinct. |
| [FlavorWheel · Tea](https://flavorwheel.app/) | 9 named branches with 21 selectable parents and 96 leaves | The taster can stop at Fruity or Stone Fruit before committing to Peach. |
| [Tastory](https://apps.apple.com/us/app/tastory/id6841353343) | 8 families of 5 shared across foods and drinks | Consistent number of choices. The ten radar axes remain distinct from the words. |

## Which words recur and where they live

Each cell gives the observed button and family. The count includes each product once per concept, with combined and qualified wording shown in the cells. A dash means no listed variant in that product’s specific notes. Grouping variants requires judgment. For example, the smoke row counts pine-smoke and hearth-smoke once for tea.degree. The wet stone row excludes the broader mineral/stone button.

| Concept | Lists | tea.degree | GustoNote | Tea Log | FlavorWheel | Tastory |
| --- | --- | --- | --- | --- | --- | --- |
| Ginger | 5/5 | Ginger (Spiced) | Ginger (Spices) | Ginger (Spicy) | Ginger (Spices) | Ginger (Spice) |
| Clove | 5/5 | Clove (Spiced) | Clove (Spices) | Cloves (Spicy) | Clove (Spices) | Clove (Spice) |
| Orchid | 4/5 | Orchid (Floral) | Orchid (Floral) | Orchid (Floral) | Orchid (Floral) | — |
| Brown sugar | 4/5 | Brown sugar (Honeyed) | Brown sugar / molasses (Sweet) | Brown sugar (Sweet) | — | Brown sugar (Sweet) |
| Cedar | 4/5 | Cedar (Woody) | Wood / cedar (Woody / Earthy › Woody) | — | Cedar (Earthy › Wood) | Cedar (Earthy) |
| Peach | 3/5 | — | Peach / apricot (Fruity › Stone / pome fruit) | Peach (Fruity) | Peach (Fruity › Stone Fruit) | — |
| Toasted rice | 2/5 | Toasted rice (Roasted) | Roasted rice (Nutty / Roasted › Roasted / cereal) | — | — | — |
| Wet stone | 2/5 | Wet stone (Mineral) | — | Wet stone (Mineral) | — | — |
| Smoke | 5/5 | Pine-smoke (Smoky), Hearth-smoke (Smoky) | Smoke / campfire (Smoky) | Smoke (Smoky) | Smoke (Roasted) | Smoke (Earthy) |
| Mint | 3/5 | — | Mint (Vegetal / Green › Herbal) | Mint (Herbaceous) | Mint (Green › Herbal) | — |
| Seaweed | 5/5 | Nori · seaweed (Marine) | Marine / seaweed (nori) (Mineral / Umami › Mineral / marine) | Seaweed (Oceanic) | Seaweed (Earthy › Marine) | Seaweed (Green) |
| Spinach | 4/5 | Steamed spinach (Vegetal) | Spinach / cooked veg (Vegetal / Green › Green) | Spinach (Vegetal) | Spinach (Green › Vegetables) | — |
| Lavender | 3/5 | — | — | Lavender (Herbaceous) | Lavender (Green › Herbal) | Lavender (Floral) |
| Lychee | 4/5 | Lychee (Fruity) | Lychee (Fruity › Dried / tropical) | Lychee (Fruity) | Lychee (Fruity › Tropical) | — |
| Forest floor | 3/5 | Forest floor (Earthy) | Earth / forest floor (Woody / Earthy › Earthy (pu-erh)) | — | — | Forest floor (Earthy) |
| Honey | 5/5 | Wild honey (Honeyed) | Floral honey (Floral), Honey (Sweet) | Honey (Sweet) | Honey (Sweet) | Honey (Sweet) |

## A first round of changes to test

**Test ten additions on an expanded edition.** Start with ginger, clove, orchid, peach, lychee, brown sugar, cedar, smoke, toasted rice and wet stone. This would take the outer count from 120 to 130. Try peach, lychee and orchid with oolong, the spices with black tea, and the roast, smoke and mineral notes across green and roasted teas.

**Keep near neighbors separate.** A pit is different from a stone fruit. Rice porridge is different from toasted grain. A fireplace can evoke smoke or warmth. Algae can suggest seaweed, but a marine note may also be briny. Put related search words near the existing choice before deciding whether a new choice is necessary.

| Candidate | Possible home | Current situation | Test or reason |
| --- | --- | --- | --- |
| Ginger | Spices | No direct leaf | A familiar spice with a specific name. |
| Clove | Spices | Clover is a flower | Keep clove and clover distinct in all three languages. |
| Orchid | Flowers | No orchid leaf. Flowers includes jasmine and osmanthus. | Test on floral oolongs. Honey-orchid can remain a detail in notes. |
| Brown sugar | Sweets | Burnt sugar and caramel differ | Test whether drinkers distinguish it from both existing choices. |
| Cedar | Tree | Oak barrel and sandal are different | A specific dry wood alongside existing wet wood. |
| Peach | Fruits › Stone fruit | Fruit stone means the pit | Add a fresh fruit example. Keep the kernel concept separate. |
| Toasted rice | Roasted › Grain | Rice porridge describes a different preparation | Also explicit on Chá Jì’s green wheel and in Steepwise. |
| Wet stone | Mineral | Wet asphalt is a different association | Specific note on two full lists plus Steepwise. GustoNote offers a broader stone choice. |
| Smoke | Roasted › Smoke | Fireplace, ash and coal are related | Let a taster record smoke without committing to a particular fuel. |
| Mint | Plants › Herbaceous | Menthol is a different cue | Test cooling sensation separately from the herbal aroma. |
| Seaweed | Sea | Algae already exists | Try search wording first. Keep kelp or nori optional until the specificity helps. |
| Spinach | Vegetables | Green peas are a different vegetable | Useful green tea prompt. Preserve the difference between cooked and raw greens. |
| Lavender | Flowers | No direct leaf | Compare floral and herbal placement. |
| Lychee | Fruits › Tropical | Tropical fruits covers a broader range | Useful if broad tropical fruit recurs in oolong sessions. |
| Forest floor | Plants › Forest | No plain forest-floor leaf | A bridge between damp soil, leaves and moss. |
| Honey | Sweets | Light honey and dark honey already exist | Consider a broad pick only when the taster cannot choose either subtype. |

### Reorganize the crowded or ambiguous families

1. **Fruit** could contain citrus, berries, orchard fruit, stone fruit, tropical fruit and dried fruit. Keep current local berry terms accessible. Sweet and sour work better as separate perceptions because a peach or cherry can have both. Preserve fruit pits as their own association.
2. **Green and herbal**, **Earth and forest**, **Mineral**, and **Roast and smoke** would give the current Plants branch clearer boundaries. Keep the existing identity of a moved leaf. A tasting with ash should remain understandable after the move.
3. **Sweet and bakery** can keep separate sugar, honey, dairy and chocolate groups. Move roast and toasted grains together. A broad choice such as honey, floral or mineral should carry the meaning “I can identify the family” without pretending that one subtype was detected.
4. **Woody, aged and off-notes** need neutral descriptions. The current Oxide group joins metal, skin, barn, mildew and fermentation. A tea may have a wood or cellar association without the taster judging it defective. GustoNote’s separate fault list is useful here.
5. Keep the **Air** vocabulary available for expressive tasting. Consider an optional group for atmospheric associations and another for evaluations. Check actual usage before moving or hiding familiar vocabulary.

### Exact baseline by family

The third column counts only same wording and conservative equivalents from complete note lists. It intentionally excludes partial lists, ratings, broad picks and reference wheels. The [full baseline](catalogs.md#mine) gives every child and intermediate heading.

| Tea Taster group | Choices | Shared with ≥1 of 5 note lists | What to review |
| --- | --- | --- | --- |
| Berries | 8 | Raspberry | Test strawberry and blueberry before retiring distinctive local berries. |
| Fruits | 15 | Lime, Lemon, Bergamot, Dried apricots | Replace the sweet/sour split with recognizable fruit groups. Keep dried fruit explicit. |
| Vegetables | 8 | Fresh herbs, Roasted chestnut | Add spinach to the test. Also make chestnut discoverable under nuts or roast. |
| Nuts / seeds | 8 | Walnut, Pine nut, Hazelnut, Almond | Keep the specificity. Distinguish plain sesame from roasted sesame. |
| Spices | 9 | Vanilla, Cinnamon, Cardamom, Camphor, Tobacco, Pepper | Test ginger and clove. Clarify Muscat. Camphor and tobacco can be reached from more than one group. |
| Alcohol | 3 | — | Keep as an optional set. An alcohol note also exists under Chemical. |
| Flowers | 9 | Rose, Lilac, Jasmine, Osmanthus | Test orchid first, then gardenia or lavender. Keep osmanthus. |
| Plants | 13 | Bamboo, Freshly mown grass, Mushrooms, Moss, Ash | Split green plants from soil, woodland and fire. Keep hay and grass easy to reach. |
| Tree | 11 | Wet wood, Sandal, Eucalyptus | Test cedar. Rename Sandal and Needle to reduce ambiguity. |
| Air | 5 | — | Preserve atmospheric associations as optional vocabulary. Test the visibility cost. |
| Sea | 3 | Fish | Make seaweed searchable under Algae. Try kelp or nori for Japanese teas. |
| Oxide | 5 | Metal | Split metal, animal, aging and damp cues. Avoid pre-judging them as defects. |
| Chemical | 5 | — | Make off-notes easy to reach during evaluation. Retain neutral terms for the perception. |
| Sweets | 18 | Dark chocolate, Coffee, Cream, Butter, Burnt sugar, Caramel, Malt | Separate grain/roast from sugar, dairy, chocolate and honey. Expose a broad honey option. |
| Taste and texture | 10 | Salty, Umami | Keep all five tastes. Give texture and finish their own controls. |
| Character | 12 | — | Separate descriptive impressions from preference. Test whether flat, empty and lifeless mean different things to users. |

### Fix meaning before adding more terms

The [English](../../../backend/tea/seed/en.json), [Ukrainian](../../../backend/tea/seed/ua.json) and [Czech](../../../backend/tea/seed/cs.json) files reveal several cases where literal matching gives the wrong answer. These are editorial suggestions, subject to language review.

| Current location | What to clarify | Suggested English treatment |
| --- | --- | --- |
| Fruits › Sour › Lime and Plants › Earthy › Lime | Лайм / Limetka versus Вапно / Vápno | Keep Lime for the fruit. Use Mineral lime for the second until the intended material is confirmed. Do not silently substitute wet stone. |
| Spices › Muscat | Czech Muškátový oříšek means nutmeg. FlavorWheel puts Muscat among fruits and also has Nutmeg. | Confirm the intended spice, then use Nutmeg. Keep Muscat grape independent if added. |
| Fruits › Dried › Apple, Pear, Fruit stone | The first two labels do not say dried. The last means a pit in both translations. | Clarify Dried apple and Dried pear if intended. Separate fresh fruit from Fruit pit. |
| Tree › Sandal and Needle | The other locales point to sandalwood and conifer needles. | Sandalwood and Conifer needles. |
| Flowers › Clover | This is a flower. The five lists contain the spice clove. | Keep Clover. Add Clove under Spices. |
| Sweets › Cocoa and Bread | These are headings. Only the more specific descendants are clickable. | Offer broad picks if users routinely recognize cocoa or bread without a subtype. |
| Vegetables › Cooked › Roasted chestnut | The descriptor is already present. Competing paths include Nutty and Roast. | Cross-link it from nut and roast vocabulary, with one stored identity. |
| Chemical › Alcohol and the Alcohol family | Спирт / Líh signals alcohol itself. The other branch contains beverages. | Distinguish Ethanol from Alcoholic drinks. |

## Taste, texture and what happens after swallowing

Keep Tea Taster’s sweet, sour, salty, bitter and umami choices. A separate finish captures how the sensation changes after swallowing. Compare the [Taiwan wheel](catalogs.md#tai), [Shantou Ji](catalogs.md#mount), [Tea Log](catalogs.md#ll), [Nine Steeps](catalogs.md#nine) and [Steepwise](catalogs.md#sw).

| Layer | Practical first test | Example that becomes possible |
| --- | --- | --- |
| Aroma | One shared lexicon. Optional stage for dry leaf, wet leaf or liquor. | Orchid on wet leaves, peach in the cup. |
| Taste | Keep all five and the optional 1–5 intensity per occurrence. | Bitter 3 on infusion two, bitter 1 on infusion five. |
| Mouthfeel | Keep astringency and texture terms. Test body from light to full, and smoothness from rough to smooth. | Full-bodied and smooth even when sweetness is low. |
| Finish | Test short, medium or long plus independent returning sweetness (回甘), salivation (生津) and throat sensation (喉韵). | Little initial sweetness and a long sweet return. |
| Character | Keep an optional impression separate from the liking score. | A lively, rough cup can still be a favorite. |

Avoid assigning a default mid-score when a sensation was not evaluated. If a family and a more specific child refer to the same perception, count it once in the profile. A chosen broad note and an inferred family roll-up should be distinguishable.

**Style shortcuts worth testing.** Use one vocabulary with different starting suggestions, preserving comparisons between teas. For green tea, try toasted rice, chestnut, spinach, corn and seaweed. For floral oolong, try orchid, osmanthus, peach, lychee and honey. For rock oolong, try charcoal, cinnamon, wet stone and toasted grain. For aged tea, try dried fruit, old wood, camphor, forest floor and cellar. These are proposed prompts based on [Chá Jì](catalogs.md#cj), [tea.degree](catalogs.md#de), [GustoNote](catalogs.md#gn) and [TEAROIR](catalogs.md#japan). They are not mandatory characteristics of these styles.

**A small validation exercise.** With the same green tea, floral oolong, roasted oolong and aged tea, alternate which vocabulary is shown first. Ask tasters to describe each cup in their own words before offering choices. Record unrepresented words, time to the first confident selection, and whether the same tea is described consistently on a second pass. Ask whether a missing label, an unexpected parent or an ambiguous translation blocked the choice. Keep past sessions pinned to their [original catalog](../../../openspec/specs/wheel-catalog/spec.md).

<a id="directory"></a>

## Product directory

The 39 products with current public evidence include the five complete lists above, 21 other tea or multi-drink journals, five chiefly structured around fields or scales and eight matcha-oriented products. A complete wheel and a complete set of score axes are different things. Product names go to sources. Inspect opens the detailed terms and image links.

### Wheels and tags

| Product and source | Public coverage | Evidence and limitation | Terms |
| --- | --- | --- | --- |
| [Chá Jì · 茶記](https://apps.apple.com/cz/app/ch%C3%A1-j%C3%AC-%E8%8C%B6%E8%A8%98/id6820184398) | 2 complete pictured wheels of 12 each + 4 tastes | White and Green screenshots show all twelve spokes each. The listing adds examples for rock oolong and puerh. Sessions can use custom terms or a different wheel. | [Inspect](catalogs.md#cj) |
| [Steepwise](https://apps.apple.com/us/app/steepwise/id6827562634) | 62 notes · 7 aroma sectors + 3 other sectors | Screenshot 3 shows all sectors. Light, clear and strong per note, plus custom wording. No public 62-item list located. | [Inspect](catalogs.md#sw) |
| [tealytics](https://tealytics.app/blog/tea-flavor-wheel-explained) | 13 per-infusion scales · 150+ tags in 17 groups | All 13 sliders documented at 0–10. Picker image shows four groups. Store image adds tags. Editorial examples outside the picker are excluded. | [Inspect](catalogs.md#tal) |
| [MyTeaPal](https://www.myteapal.com/app) | 100+ tags · 10 categories visible | The iOS dictionary shows 10 tabs and one open Woody list. Custom entries mean that saved chips are weaker evidence than picker buttons. | [Inspect](catalogs.md#my) |
| [TeaMemo](https://play.google.com/store/apps/details?id=com.hydroponicglass.tea_journal) | 15 visible buttons in 3 groups | Screenshot 3 shows taste, aroma and mouthfeel with a custom option for each. The lower edge is cropped. | [Inspect](catalogs.md#memo) |
| [SteepPilot](https://apps.apple.com/us/app/steeppilot-gongfu-tea-timer/id6762279084) | 10 flavor buttons shown per infusion | Single ungrouped array on screenshot 3, with a separate star score. | [Inspect](catalogs.md#pilot) |
| [Quiet Kettle](https://play.google.com/store/apps/details?id=com.quietkettle.timer) | 7 visible input tags · 8-spoke summary | Session input and aggregate chart show different sets. The listing also names camphor. Infusion text is separate. | [Inspect](catalogs.md#quiet) |
| [Чайку!](https://play.google.com/store/apps/details?id=com.teagull.app) | Wheel with 4 named families · 7 post tags | Listing examples and one public feed card. The seven chips have no visible parents. English translations supplied here. | [Inspect](catalogs.md#gull) |
| [Steep](https://apps.apple.com/us/app/tea-journal-brew-timer-steep/id6759508547) | 40+ terms · 6 assessments | Listing names six assessments. The example session displays five and two floating descriptors. No full tree found. | [Inspect](catalogs.md#steep) |
| [Steepster](https://steepster.com/teas) | Searchable flavors · sample of 8 tea pages | Read the flavor summaries on eight tea pages and checked the public selector script. Each page is an observed sample, not a native category. | [Inspect](catalogs.md#ss) |
| [茶 Cha · The World of Tea](https://play.google.com/store/apps/details?hl=en-US&id=com.chattybots.cha) | Session tags · 9 examples | Public journal cards show chips. The listing does not give a closed dictionary. | [Inspect](catalogs.md#cha) |
| [차담 · Chadam](https://play.google.com/store/apps/details?id=com.sagecollective.chadam) | Aroma and taste chips | A green tea entry shows separate fields. Taster-generated terms may be included. | [Inspect](catalogs.md#chadam) |
| [Tea Journal · PatchMedia](https://play.google.com/store/apps/details?id=com.patchmedia.teajournal) | Brew flavor tags | Sample tea and history cards, no published default vocabulary. | [Inspect](catalogs.md#tj) |
| [TeaMaster Pro](https://play.google.com/store/apps/details?id=com.teamaster.pro) | 60+ descriptors · 10 categories claimed | The catalog examples are in an encyclopedia. The listing mentions a separate defects checklist and sensory score. | [Inspect](catalogs.md#tm) |
| [Cafeca Journal](https://apps.apple.com/pk/app/cafeca-journal/id6826237709) | Aroma tags + structured tasting fields | Description names fields, including personal text for aroma, taste and finish. The tag list was unavailable. | [Inspect](catalogs.md#caf) |
| [SteepTrace](https://play.google.com/store/apps/details?id=au.softwarehouse.steeptrace) | Tasting tags + 4 named attributes | Listing describes a session history and tags, without a public vocabulary. | [Inspect](catalogs.md#trace) |
| [Steep Notes · 茶叶记录](https://apps.apple.com/us/app/tea-tracker-steep-notes/id6780143502) | Per-infusion fields and tags | Listing and screenshot 2 document a mix of fields and text. None of the example phrases is counted as a preset. | [Inspect](catalogs.md#sn) |
| [TeaTime · お茶ログ](https://apps.apple.com/jp/app/teatime-%E3%81%8A%E8%8C%B6%E3%83%AD%E3%82%B0/id6742354078) | Taste and aroma hashtags | 500+ initial hashtags span many topics. The screenshot identifies the combined taste and aroma group. Custom hashtags are allowed. | [Inspect](catalogs.md#jtea) |
| [My Tea Pack Log](https://play.google.com/store/apps/details?id=com.log.pack.tea.my.obs) | Custom flavor tags | Developer explicitly allows user-defined tags. No fixed names confirmed. | [Inspect](catalogs.md#pack) |
| [홀짝곰](https://apps.apple.com/kr/app/%ED%99%80%EC%A7%9D%EA%B3%B0/id6781584183) | Aroma and taste autocomplete | Alcohol and tea share a journal. Categorical summaries are advertised. Public examples were not clearly tea-specific. | [Inspect](catalogs.md#bear) |
| [GourmetArchive](https://apps.apple.com/us/app/gourmetarchive-tasting-log/id6764540699) | 6 radar axes + suggested or custom notes | Shared multi-food journal, tea is a supported category. A tea-specific tag dictionary was not documented. | [Inspect](catalogs.md#gour) |

### Scales and fields

| Product and source | Public coverage | Evidence and limitation | Terms |
| --- | --- | --- | --- |
| [山头记 · Shantou Ji](https://apps.apple.com/cn/app/%E5%B1%B1%E5%A4%B4%E8%AE%B0/id6777329637) | Pick 6 of 12 radar dimensions | All twelve choices are readable in the high-resolution setup screen. The text says unselected dimensions default to five when saved. | [Inspect](catalogs.md#mount) |
| [喝茶！Tea!](https://apps.apple.com/cn/app/%E5%96%9D%E8%8C%B6-tea/id6790197667) | 7 dimensions | Listed as record fields. No fixed choices confirmed. | [Inspect](catalogs.md#tea) |
| [茶志 · TeaJourney](https://apps.apple.com/us/app/%E8%8C%B6%E5%BF%97/id6834982202) | 4 sensory ratings + overall | Five stars with half steps pictured. | [Inspect](catalogs.md#zhicha) |
| [Nine Steep Tea Brew Timer](https://play.google.com/store/apps/details?id=com.rizkcorsight.ninesteeps) | 6 infusion scales + note prompts | Two different screen sets in the Play gallery. One shows five-step ratings and the other a prompt. Their coexistence in a single release is unverified. | [Inspect](catalogs.md#nine) |
| [티 테이스팅 노트 · Tea Tasting Note](https://apps.apple.com/kr/app/%ED%8B%B0-%ED%85%8C%EC%9D%B4%EC%8A%A4%ED%8C%85-%EB%85%B8%ED%8A%B8/id6799225605) | 5 visible taste scales | Korean listing for East Asian teas. Visible five-step taste panel. Other screens allow text for aroma. | [Inspect](catalogs.md#krt) |

### Matcha and powdered tea

| Product and source | Public coverage | Evidence and limitation | Terms |
| --- | --- | --- | --- |
| [Rating Matcha](https://www.ratingmatcha.com/en/product/isuzu) | 4 axes · 12 translated tag keys | Public product page, review chips and English language data. Some tags might be unused. The authenticated form was not tested. | [Inspect](catalogs.md#rm) |
| [CHALOG](https://apps.apple.com/be/app/chalog-tea-tasting-notes/id6774403553) | 5 taste ratings + froth and aroma tags | Visible matcha bowl with tags. Full tag inventory unknown. | [Inspect](catalogs.md#chalog) |
| [Teeo](https://play.google.com/store/apps/details?id=de.teeo.app) | 5 dimensions | Personal, community and expert profiles are compared. | [Inspect](catalogs.md#teeo) |
| [Matcha Tea · Rituals & Journal](https://play.google.com/store/apps/details?id=com.creativeadventureslab.matcha) | 6 dimensions | Developer describes sliders after each brew. Other teas are also supported. | [Inspect](catalogs.md#ritual) |
| [Matchabook · 抹茶手帳](https://apps.apple.com/jp/app/matchabook-%E6%8A%B9%E8%8C%B6%E6%89%8B%E5%B8%B3/id6787303953) | 5 dimensions | Japanese listing names all five, with vintage and community comparison. | [Inspect](catalogs.md#book) |
| [MATCHA JOURNAL](https://apps.apple.com/us/app/matcha-journal/id6770307916) | 4 named tags + example dashboard | Listing and screenshots. Terms on the dashboard may come from the taster. | [Inspect](catalogs.md#matcha) |
| [Whiskd](https://apps.apple.com/be/app/whiskd/id6760752350) | 5 community groupings · 4 chips visible | The entry screenshot shows five selected, four readable. An older listing advertised 18 tags, which the current description does not confirm. | [Inspect](catalogs.md#whisk) |
| [Matcha Notes](https://apps.apple.com/cy/app/matcha-notes/id6781956986) | Flavor and texture choices | Members select notes. The named examples come from a filter release note. Their exact input grouping is unavailable. | [Inspect](catalogs.md#matnotes) |

### Historical and provisional

These seven leads have indexed text but no live page confirmed on recheck. Their links may fail. Neither availability nor the current vocabulary can be established. They are excluded from all five-list counts.

| Product and source | Public coverage | Evidence and limitation | Terms |
| --- | --- | --- | --- |
| [Aulvok Vne](https://apps.apple.com/ca/app/aulvok-vne/id6805033603) | 25 notes across 10 categories | Indexed App Store text only. Listing returned 404 on recheck. | [Inspect](catalogs.md#aul) |
| [茶素食清單 · 비건 차 노트](https://apps.apple.com/tw/app/%E8%8C%B6%E7%B4%A0%E9%A3%9F%E6%B8%85%E5%96%AE/id6810007862) | 9 flavor tags + 2 sliders | Indexed Taiwanese and Korean descriptions agree. Direct ID links returned 404. | [Inspect](catalogs.md#vegan) |
| [ChaiSlid](https://apps.apple.com/ma/app/chaislid/id6816825336) | 4 sensory sections · 3 temperature stages | Black tea. Indexed Ukrainian description only. Current app link returned 404. | [Inspect](catalogs.md#slid) |
| [Stash Misty](https://apps.apple.com/fr/app/stash-misty/id6841440430) | Wheel at session end | Indexed French description. Link returned 404. | [Inspect](catalogs.md#mist) |
| [Gross ven World](https://apps.apple.com/my/app/gross-ven-world/id6821041655) | Session flavor tags | Indexed store text. Direct page returned 404. | [Inspect](catalogs.md#gross) |
| [甜意生活 · 茶味收藏品茗日志](https://apps.apple.com/tw/app/id6844396276) | Aroma and taste scores | Indexed description only. ID link returned 404. | [Inspect](catalogs.md#life) |
| [茶味罗盘 · Tea Flavor Compass](https://forum.trae.cn/t/topic/37969) | 5 steps · educational prototype | Indexed creator description of a multi-select tasting. Direct link returned 404. Distribution and detailed options are unverified. | [Inspect](catalogs.md#compass) |

### Reference only

These four interactive resources organize or explain teas. They supply comparison vocabulary only. A matching tea in a catalog does not demonstrate a personal tasting input.

| Product and source | Public coverage | Evidence and limitation | Terms |
| --- | --- | --- | --- |
| [TEAROIR](https://tearoir.com/en/aroma-wheel) | 38 descriptors in 8 categories | Japanese tea reference. Counted labels on the public wheel. | [Inspect](catalogs.md#japan) |
| [Taiwan Tea Map](https://taiwanteamap.org/en/flavor/) | Taste, mouthfeel, aroma · 95 named sectors | Read the English wheel. The 95 include headings. Mouthfeel has five pairs of endpoints. | [Inspect](catalogs.md#tai) |
| [Tea Atlas](https://teaatlasguide.com/tools/flavor-wheel) | 12 flavor categories · 34 specific notes | Interactive Chinese tea finder. Tea types are separate filters. Used the published note-to-category associations. | [Inspect](catalogs.md#atlas) |
| [Teatico](https://www.teatico.com/explore/flavors) | 240 discovery notes in 11 families + 16 other registry terms | Joined all 240 names supplied by Explore to its public vocabulary. A given chart renders a subset. Tagged the extra 16 separately because those families are excluded from this wheel. | [Inspect](catalogs.md#tt) |

## How to interpret the evidence

English, Chinese (simplified and traditional), Japanese, Korean, Ukrainian, Russian, French and German searches covered tea tasting and brewing apps, matcha trackers, public tasting tools, tea review communities and multi-beverage journals with explicit tea support. Sources included Apple and Google listings, developer sites, exposed vocabulary data and store screenshots. App names across locales were deduplicated by identity. Plain timers, free-text-only logs, paper charts, isolated review prose and generic flavor education were outside the main comparison.

Tea Taster was reconstructed from the [seed tree](../../../backend/tea/seed/aroma-schema.json), [print additions](../../../backend/tea/seed/print.json), [publication logic](../../../backend/tea/features/wheels/seeding.py) and [infusion specification](../../../openspec/specs/infusion-selection/spec.md). Revision bc1de10 is a repository snapshot. A deployment can publish its own edition. No live catalog or personal usage statistics were assumed.

I opened every tea.degree and GustoNote subgroup in a fresh browser, selected a descriptor in tea.degree, and added Jasmine to a FlavorWheel card. Tea Log’s public dictionary was read without signing into its editor. Tastory was transcribed from the complete wheel image. No native apps were installed and no accounts were created. Some web data URLs are build-specific. If a link expires, start at the product page and compare against the preserved rows.

For [tealytics](catalogs.md#tal) there are 51 legible picker labels across four groups, plus four other examples from the guide and app image. The 13 sliders do not substitute for the missing 13 tag groups. [MyTeaPal](catalogs.md#my) shows 15 Woody choices, ten tabs and other selected chips. [Steepwise](catalogs.md#sw) shows sectors and a handful of examples. These counts are evidence limits, never estimates of inventory size. Store descriptions and screenshots may represent different versions. Private dictionaries, user-created words, regional stores and unindexed mini-programs prevent a complete worldwide census.

**Comparison rules.** Same label ignores letter case and matches a selectable English leaf. Equivalent allows straightforward grammatical variants and reviewed synonyms, such as mushroom/mushrooms and sandalwood/Sandal. Related points to a broader, narrower or neighboring cue, never an automatic substitution. Check label and Ambiguous flag apple, pear and nutmeg/Muscat. No match mapped means no counterpart was assigned in this review. A category may still exist. Context includes form fields and headings. Other axis means a scored dimension lacks a mapped leaf. The case-insensitive index preserves original spelling in the underlying records. Scores compared to words indicate shared vocabulary only, not the same scoring behavior.

**Refresh procedure.** Recount the current seed or published wheel. Recheck each store ID and newly supplied screenshot. Compare complete lists only when the full set can be inspected. Keep a combined button intact, preserve native paths and record custom entries as examples. Revisit ambiguous translations before merging any identities. Report direct and related counts separately.
