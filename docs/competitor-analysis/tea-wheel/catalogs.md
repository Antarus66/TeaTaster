# What each product lets you describe

[Research index](../README.md) · [Decision guide](README.md) · [One row per observation](terms.csv) · [Cross-product index](by-term.csv)

The paths below follow each product’s own grouping when visible. A named tea, screenshot or field can also supply context. Example, Summary and Filter rows do not establish preset membership. Ratings are axes. A slash inside one button stays inside one entry. The CSV includes all source links, seed keys and alternate labels where available.

The capture date was 28 December 2026. A publisher can replace a screenshot or rotate a web file. The primary product page is always linked first.

## Baseline

<a id="mine"></a>

### Tea Taster

**120 outer choices · 14 families + 10 taste/texture + 12 character**

Expanded seed at bc1de10. Per occurrence, intensity is optional from 1 to 5. Up to 20 infusions. Only leaves count. The two inner rings are separate. No live database was assumed.

[1 · aroma-schema.json](../../../backend/tea/seed/aroma-schema.json) · [2 · print.json](../../../backend/tea/seed/print.json) · [3 · en.json](../../../backend/tea/seed/en.json) · [4 · ua.json](../../../backend/tea/seed/ua.json) · [5 · cs.json](../../../backend/tea/seed/cs.json) · [6 · seeding.py](../../../backend/tea/features/wheels/seeding.py) · [7 · README.md](../../../README.md) · [8 · Wheel specification](../../../openspec/specs/wheel-catalog/spec.md)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Berries | Aroma | 8 | Raspberry, Rowan, Currant, Gooseberry, Dog-rose, Dogwood, Cranberries, Guelder rose | 1 |
| Fruits › Sour | Aroma | 4 | Lime, Lemon, Alicha, Bergamot | 1 |
| Fruits › Sweet | Aroma | 4 | Watermelon, Tropical fruits, Fig, Cherry | 1 |
| Fruits › Dried | Aroma | 7 | Date fruit, Raisin, Prunes, Dried apricots, Apple, Pear, Fruit stone | 1 |
| Vegetables › Raw | Aroma | 4 | Fresh herbs, Green peas, Zucchini, Pumpkin | 1 |
| Vegetables › Cooked | Aroma | 4 | Roasted chestnut, Boiled peas, Sun-dried tomato, Vegetable grill | 1 |
| Nuts / seeds | Aroma | 8 | Walnut, Pine nut, Hazelnut, Almond, Sunflower seeds, Pumpkin seeds, Roasted sesame seeds, Nut peel | 1 |
| Spices | Aroma | 9 | Vanilla, Cinnamon, Muscat, Cardamom, Camphor, Menthol, Bay leaf, Tobacco, Pepper | 1 |
| Alcohol | Aroma | 3 | Madeira, Cognac, Wine | 1 |
| Flowers | Aroma | 9 | Rose, Clover, Dandelion, Lilac, Jasmine, Elderflower, Linden, Osmanthus, Field bouquet | 1 |
| Plants › Herbaceous | Aroma | 4 | Hay/Straw, Fallen leaves, Bamboo, Freshly mown grass | 1 |
| Plants › Forest | Aroma | 5 | Mushrooms, Moss, Fireplace, Ash, Coal | 1 |
| Plants › Earthy | Aroma | 4 | Dust, Lime, Raw ground, Sand | 1 |
| Tree | Aroma | 11 | Fresh log house, Heated wood, Wet wood, Oak barrel, Steamed bath, Sandal, Eucalyptus, Needle, Resin, Tar, Paper | 1 |
| Air | Aroma | 5 | Forest fog, Field fog, Snow-capped peak, Wet asphalt, Wind | 1 |
| Sea | Aroma | 3 | Salt, Algae, Fish | 1 |
| Oxide | Aroma | 5 | Metal, Fermentation, Mildew, Barn, Skin | 1 |
| Chemical | Aroma | 5 | Machine oil, Meds, Rubber, Alcohol, Soap | 1 |
| Sweets | Aroma | 3 | Dark honey, Light honey, Coffee | 1 |
| Sweets › Bread | Aroma | 3 | Sponge cake, Brown bread, Bread crust | 1 |
| Sweets › Cocoa | Aroma | 2 | Dark chocolate, Milk chocolate | 1 |
| Sweets › Lactic | Aroma | 5 | Ran over milk, Boiled milk, Ice cream, Cream, Butter | 1 |
| Sweets › Saccharine | Aroma | 5 | Rice porridge, Burnt sugar, Salted caramel, Caramel, Malt | 1 |
| Taste and texture | Inner ring | 10 | Sweet, Astringent, Salty, Viscous, Bitter, Buttery, Sour, Velvety, Umami, Rough | 2 |
| Character | Inner ring | 12 | Lifeless, Flat, Mediocre, Empty, Dry, Rich, Lively, Bright, Distinctive, Full, Fresh, Refined | 2 |

## Full lists

<a id="de"></a>

### tea.degree

**16 × 4 = 64 descriptors · 10 score axes**

All 16 branches opened. Orchid added to an unsaved note. A separate form scores 10 attributes from 1 to 10. Use as a Chinese tea reference for roast, mineral character and aged teas. Camphor and aged aromas each get their own branch.

[1 · Primary source](https://tea.degree/instruments/wheel) · [2 · Supporting page](https://tea.degree/instruments/score)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Floral | Note | 4 | Orchid (兰花香), Osmanthus (桂花香), Gardenia (栀子花香), Honey-orchid (蜜兰香) | 1 |
| Fruity | Note | 4 | Longan (龙眼香), Lychee (荔枝香), Dried apricot (杏干香), Stewed plum (梅子香) | 1 |
| Honeyed | Note | 4 | Wild honey (蜂蜜香), Brown sugar (红糖香), Caramel (焦糖香), Malt (麦芽香) | 1 |
| Vegetal | Note | 4 | Fresh-cut grass (青草香), Steamed spinach (菠菜香), Bean-fragrance (豆香), Bamboo leaf (竹叶香) | 1 |
| Nutty | Note | 4 | Roasted chestnut (炒栗香), Toasted almond (杏仁香), Walnut (核桃香), Sesame (芝麻香) | 1 |
| Roasted | Note | 4 | Fire-work (huǒ gōng) (火工香), Toasted rice (炒米香), Cocoa (可可香), Coffee (咖啡香) | 1 |
| Woody | Note | 4 | Cedar (杉木香), Sandalwood (檀香), Dry bamboo (干竹香), Old timber (老木香) | 1 |
| Earthy | Note | 4 | Forest floor (林地香), Wet clay (湿陶土香), Petrichor (雨后泥土香), Dried jujube (干枣香) | 1 |
| Mineral | Note | 4 | Wet stone (湿石香), Flint (燧石香), Rock-rhyme (岩韵), Iron-like (铁锈香) | 1 |
| Smoky | Note | 4 | Pine-smoke (松烟香), Hearth-smoke (柴火香), Dried tobacco leaf (烟叶香), Charred edge (焦边香) | 1 |
| Spiced | Note | 4 | Cinnamon-bark (桂皮香), Clove (丁香), Ginger (姜香), Black pepper (胡椒香) | 1 |
| Sweet-grain | Note | 4 | Fresh hay (干草香), Cooked rice (米饭香), Sweet corn (玉米香), Biscuit (饼干香) | 1 |
| Camphor · medicinal | Note | 4 | Camphor (樟香), Herbal medicine-cabinet (药香), Betel nut (槟榔香), Cooling menthol (薄荷凉感) | 1 |
| Aged · patina | Note | 4 | Old paper · library (书卷陈香), Damp cellar (地窖陈香), Aged mandarin peel (陈皮香), Leather (皮革香) | 1 |
| Dairy | Note | 4 | Fresh cream (奶油香), Condensed milk (炼乳香), Butter (黄油香), Yoghurt tang (奶酸香) | 1 |
| Marine | Note | 4 | Nori · seaweed (海苔香), Sea-breeze brine (海风咸鲜), Kelp (昆布香), Oyster-shell (蚝壳香) | 1 |
| Score sheet | Rating | 10 | Dry leaf appearance, Wet leaf (yè dǐ), Liquor colour, Aroma intensity, Aroma complexity, Flavour intensity, Flavour complexity, Texture · mouthfeel (kǒu gǎn), Aftertaste (huí gān · hóu yùn), Overall harmony | 2 |

**Comparison with Tea Taster**

| Note comparison | Count | Product wording |
| --- | --- | --- |
| Shared wording or equivalent | 11 | Osmanthus, Dried apricot, Caramel, Malt, Fresh-cut grass, Roasted chestnut, Walnut, Coffee, Sandalwood, Camphor, Butter |
| Related only | 28 | Longan, Lychee, Stewed plum, Wild honey, Bamboo leaf, Toasted almond, Sesame, Cocoa, Dry bamboo, Wet clay, Iron-like, Pine-smoke, Hearth-smoke, Dried tobacco leaf, Charred edge, Cinnamon-bark, Black pepper, Fresh hay, Cooked rice, Herbal medicine-cabinet, Cooling menthol, Old paper · library, Leather, Fresh cream, Condensed milk, Nori · seaweed, Sea-breeze brine, Kelp |
| No match mapped | 25 | Orchid, Gardenia, Honey-orchid, Brown sugar, Steamed spinach, Bean-fragrance, Fire-work (huǒ gōng), Toasted rice, Cedar, Old timber, Forest floor, Petrichor, Dried jujube, Wet stone, Flint, Rock-rhyme, Clove, Ginger, Sweet corn, Biscuit, Betel nut, Damp cellar, Aged mandarin peel, Yoghurt tang, Oyster-shell |

<a id="gn"></a>

### GustoNote · Tea

**9 aroma families · 15 subgroups · 64 choices + 8 faults + 9 scales**

Opened all 15 subgroups in local mode. English buttons match the published data. Custom aromas available. Sliders run 0–10 in quarter steps. Dry leaf and liquor have separate scores. The fault list lets a taster judge excess separately from recognizing a note.

[1 · Primary source](https://infusion.gustonote.com/) · [2 · Dictionary](https://infusion.gustonote.com/data/aromas.tea.json) · [3 · Public web app data](https://infusion.gustonote.com/i18n.js) · [4 · Supporting page](https://www.gustonote.com/tea)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Floral | Note | 7 | Orchid, Jasmine, Rose, Osmanthus, Lily, Floral honey, Lilac / violet | 2 |
| Fruity › Stone / pome fruit | Note | 4 | Peach / apricot, Apple, Pear, Plum | 2 |
| Fruity › Citrus / berry | Note | 4 | Lemon / bergamot, Orange, Wild berries, Muscat grape | 2 |
| Fruity › Dried / tropical | Note | 3 | Raisin / date, Lychee, Pineapple / mango | 2 |
| Vegetal / Green › Green | Note | 6 | Fresh grass, Spinach / cooked veg, Stem / leaf, Cucumber, Artichoke, Peas / pods | 2 |
| Vegetal / Green › Herbal | Note | 4 | Mint, Chamomile, Fresh herbs, Hay | 2 |
| Nutty / Roasted › Nutty | Note | 4 | Hazelnut, Almond, Chestnut, Sesame | 2 |
| Nutty / Roasted › Roasted / cereal | Note | 4 | Roasted rice, Toast / bread, Malt / grain, Burnt sugar | 2 |
| Sweet | Note | 5 | Honey, Caramel, Brown sugar / molasses, Vanilla, Chocolate / cocoa | 2 |
| Woody / Earthy › Woody | Note | 4 | Wood / cedar, Bark, Tobacco, Leather | 2 |
| Woody / Earthy › Earthy (pu-erh) | Note | 4 | Earth / forest floor, Moss / damp forest, Mushroom, Camphor | 2 |
| Spices | Note | 6 | Cinnamon, Clove, Pepper, Licorice, Ginger, Cardamom | 2 |
| Mineral / Umami › Mineral / marine | Note | 3 | Mineral / stone, Marine / seaweed (nori), Salty | 2 |
| Mineral / Umami › Umami | Note | 3 | Umami / broth, Vegetable broth, Butter / cream | 2 |
| Smoky | Note | 3 | Smoke / campfire, Smoked (Lapsang), Burnt wood | 2 |
| Faults / Off-flavors › Faults | Fault | 8 | Stale, Mold / damp, Burnt / over-roasted, Over-astringent, Bitter (over-steeped), Fishy / sulfur, Rancid, Dust / paper | 2 |
| Sensory | Rating | 9 | Dry leaf aroma, Liquor aroma, Flavor, Body / texture, Astringency, Bitterness, Sweetness, Aftertaste (finish), Balance | 1 |

**Comparison with Tea Taster**

| Note comparison | Count | Product wording |
| --- | --- | --- |
| Shared wording or equivalent | 16 | Jasmine, Rose, Osmanthus, Fresh herbs, Hazelnut, Almond, Burnt sugar, Caramel, Vanilla, Tobacco, Mushroom, Camphor, Cinnamon, Pepper, Cardamom, Salty |
| Check meaning or parent | 3 | Apple, Pear, Muscat grape |
| Related only | 25 | Floral honey, Lilac / violet, Plum, Lemon / bergamot, Raisin / date, Lychee, Pineapple / mango, Fresh grass, Peas / pods, Hay, Chestnut, Sesame, Toast / bread, Malt / grain, Honey, Chocolate / cocoa, Leather, Moss / damp forest, Marine / seaweed (nori), Umami / broth, Vegetable broth, Butter / cream, Smoke / campfire, Smoked (Lapsang), Burnt wood |
| No match mapped | 20 | Orchid, Lily, Peach / apricot, Orange, Wild berries, Spinach / cooked veg, Stem / leaf, Cucumber, Artichoke, Mint, Chamomile, Roasted rice, Brown sugar / molasses, Wood / cedar, Bark, Earth / forest floor, Clove, Licorice, Ginger, Mineral / stone |

<a id="ll"></a>

### Tea Log · Lil Lantern

**15 families · 67 flavor notes + mouthfeel controls**

Public web app dictionary, checked against the product tour. Login required for the editor. Five family intensity levels. Dry and wet leaf aromas can differ. An unusually useful model for separating finish length, body, astringency and aroma timing.

[1 · Primary source](https://www.lillantern.com/tea-log/) · [2 · Supporting page](https://tealog.lillantern.com/) · [3 · Public web app data](https://tealog.lillantern.com/assets/index-BGUzkiFN.js) · [4 · Product image](https://www.lillantern.com/app-tea-mouthfeel.jpg)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Floral | Note | 5 | Jasmine, Rose, Orchid, Honeysuckle, Honey blossom | 3 |
| Nutty | Note | 4 | Almond, Hazelnut, Chestnut, Sesame | 3 |
| Buttery | Note | 3 | Butter, Cream, Milk | 3 |
| Sweet | Note | 5 | Honey, Caramel, Vanilla, Brown sugar, Malt | 3 |
| Roasted | Note | 4 | Toasty, Burnt sugar, Coffee, Toffee | 3 |
| Spicy | Note | 5 | Cinnamon, Cloves, Nutmeg, Ginger, Pepper | 3 |
| Smoky | Note | 5 | Smoke, Charcoal, Toast, Leather, Tobacco | 3 |
| Fruity | Note | 7 | Citrus, Peach, Apricot, Berry, Lychee, Apple, Plum | 3 |
| Oceanic | Note | 4 | Seaweed, Briny, Sea breeze, Shellfish | 3 |
| Mineral | Note | 4 | Mineral, Wet stone, Chalk, Granite | 3 |
| Earthy | Note | 7 | Mushroom, Wood, Soil, Moss, Wet leaves, Oak, Pine | 3 |
| Grassy | Note | 3 | Grassy, Hay, Sweetgrass | 3 |
| Vegetal | Note | 5 | Spinach, Asparagus, Peas, Squash, Artichoke | 3 |
| Herbaceous | Note | 4 | Thyme, Mint, Lavender, Fennel | 3 |
| Umami | Note | 2 | Brothy, Savory | 3 |
| Mouthfeel | Rating | 3 | Astringency, Body, Finish | 4 |
| Body | Level | 5 | Light, Medium-Light, Medium, Medium-Full, Full | 3 |
| Finish | Level | 3 | Short, Medium, Long | 3 |
| Texture | Texture | 3 | Creamy, Silky, Drying | 3 |
| Family intensity | Level | 5 | Subtle, Mild, Present, Strong, Intense | 3 |
| Aroma | Field | 2 | Dry, Wet | 4 |

**Comparison with Tea Taster**

| Note comparison | Count | Product wording |
| --- | --- | --- |
| Shared wording or equivalent | 16 | Jasmine, Rose, Almond, Hazelnut, Butter, Cream, Caramel, Vanilla, Malt, Burnt sugar, Coffee, Cinnamon, Pepper, Tobacco, Mushroom, Moss |
| Check meaning or parent | 2 | Nutmeg, Apple |
| Related only | 26 | Chestnut, Sesame, Milk, Honey, Toasty, Toffee, Smoke, Charcoal, Toast, Leather, Citrus, Apricot, Lychee, Plum, Seaweed, Briny, Soil, Wet leaves, Oak, Pine, Grassy, Hay, Peas, Squash, Brothy, Savory |
| No match mapped | 23 | Orchid, Honeysuckle, Honey blossom, Brown sugar, Cloves, Ginger, Peach, Berry, Sea breeze, Shellfish, Mineral, Wet stone, Chalk, Granite, Wood, Sweetgrass, Spinach, Asparagus, Artichoke, Thyme, Mint, Lavender, Fennel |

<a id="fw"></a>

### FlavorWheel · Tea

**9 branches · 96 specific + 21 broader choices**

Selected Tea and added Jasmine to a card. Matched each named sector to its selectable path. Saving sessions requires sign-in. A taster can stop at Fruity, choose Stone Fruit or pick Peach. Treat its grouping of apple and pear under Stone Fruit as app terminology.

[1 · Primary source](https://flavorwheel.app/) · [2 · Public web app data](https://flavorwheel.app/assets/index-hJqGiXYx.js)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Top level | Broad pick | 9 | Green, Floral, Milky, Nutty, Sweet, Roasted, Spices, Fruity, Earthy | 2 |
| Green | Broad pick | 3 | Herbs, Vegetables, Herbal | 2 |
| Green › Herbs | Note | 4 | Cut Grass, Wet Straw, Fresh Hay, Bamboo | 2 |
| Green › Vegetables | Note | 7 | Butternut, Spinach, Bean Sprouts, Asparagus, Peas, Alfalfa, Green Beans | 2 |
| Green › Herbal | Note | 7 | Basil, Parsley, Mint, Lavender, Sage, Thyme, Fennel | 2 |
| Floral | Note | 9 | Osmanthus, Jasmine, Chrysanthemum, Rose, Sweet Pea, Lily, Gardenia, Orchid, Lilac | 2 |
| Milky | Note | 3 | Chocolate, Milk, Dark Chocolate | 2 |
| Nutty | Note | 5 | Almond, Chestnut, Pine Nuts, Walnut, Roasted Nuts | 2 |
| Sweet | Note | 7 | Malt, Honey, Caramel, Golden Syrup, Toffee, Maple Syrup, Biscuit | 2 |
| Roasted | Note | 6 | Ash, Toast, Smoke, Tobacco, Burnt, Cocoa | 2 |
| Spices | Note | 9 | Ginger, Star Anise, Licorice, Cardamom, Clove, Vanilla, Pepper, Nutmeg, Cinnamon | 2 |
| Fruity | Broad pick | 4 | Berry, Citrus, Stone Fruit, Tropical | 2 |
| Fruity › Berry | Note | 4 | Blackcurrant, Strawberry, Raspberry, Blueberry | 2 |
| Fruity › Citrus | Note | 5 | Lime, Bergamot, Lemon, Orange, Mandarin | 2 |
| Fruity › Stone Fruit | Note | 6 | Muscat, Grape, Peach, Pear, Apricot, Apple | 2 |
| Fruity › Tropical | Note | 4 | Mango, Melon, Banana, Lychee | 2 |
| Earthy | Broad pick | 5 | Marine, Mineral, Earth, Animal, Wood | 2 |
| Earthy › Marine | Note | 3 | Ocean Air, Seaweed, Fish | 2 |
| Earthy › Mineral | Note | 3 | Sulfur, Chalk, Metal | 2 |
| Earthy › Earth | Note | 5 | Decaying Bark, Compost, Moss, Musty, Damp Earth | 2 |
| Earthy › Animal | Note | 2 | Musk, Leather | 2 |
| Earthy › Wood | Note | 7 | Eucalyptus, Mahogany, Oak, Cedar, Sawdust, Wet Wood, Pine | 2 |

**Comparison with Tea Taster**

| Note comparison | Count | Product wording |
| --- | --- | --- |
| Shared wording or equivalent | 27 | Cut Grass, Bamboo, Osmanthus, Jasmine, Rose, Lilac, Dark Chocolate, Almond, Pine Nuts, Walnut, Malt, Caramel, Ash, Tobacco, Cardamom, Vanilla, Pepper, Cinnamon, Raspberry, Lime, Bergamot, Lemon, Fish, Metal, Moss, Eucalyptus, Wet Wood |
| Check meaning or parent | 4 | Nutmeg, Muscat, Pear, Apple |
| Related only | 25 | Wet Straw, Fresh Hay, Butternut, Peas, Chocolate, Milk, Chestnut, Honey, Toffee, Toast, Smoke, Burnt, Cocoa, Blackcurrant, Apricot, Mango, Melon, Banana, Lychee, Seaweed, Musty, Damp Earth, Leather, Oak, Pine |
| No match mapped | 40 | Spinach, Bean Sprouts, Asparagus, Alfalfa, Green Beans, Basil, Parsley, Mint, Lavender, Sage, Thyme, Fennel, Chrysanthemum, Sweet Pea, Lily, Gardenia, Orchid, Roasted Nuts, Golden Syrup, Maple Syrup, Biscuit, Ginger, Star Anise, Licorice, Clove, Strawberry, Blueberry, Orange, Mandarin, Grape, Peach, Ocean Air, Sulfur, Chalk, Decaying Bark, Compost, Musk, Mahogany, Cedar, Sawdust |

<a id="tast"></a>

### Tastory

**8 × 5 = 40 shared terms · 10 radar axes**

Full wheel visible in screenshot 5. Also covers coffee, food and chocolate. The same vocabulary serves aroma and flavor. Compare its broad Savoury family and quick scoring. Cup type in the editor screenshot is unspecified.

[1 · Primary source](https://apps.apple.com/us/app/tastory/id6841353343) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/f5/a2/38/f5a23801-c94a-952e-f938-3b771afd4ecd/05-flavour-wheel.png/1320x2868bb.png)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Fruity | Note | 5 | Berry, Citrus, Stone fruit, Tropical, Dried fruit | 2 |
| Floral | Note | 5 | Jasmine, Rose, Orange blossom, Chamomile, Lavender | 2 |
| Sweet | Note | 5 | Honey, Caramel, Vanilla, Brown sugar, Maple | 2 |
| Roast & nut | Note | 5 | Hazelnut, Almond, Toast, Cocoa, Malt | 2 |
| Spice | Note | 5 | Cinnamon, Black pepper, Clove, Ginger, Chilli | 2 |
| Earthy | Note | 5 | Mushroom, Cedar, Forest floor, Mineral, Smoke | 2 |
| Green | Note | 5 | Fresh grass, Hay, Seaweed, Herbs, Snap pea | 2 |
| Savoury | Note | 5 | Umami, Salted, Brothy, Cheesy, Garlic | 2 |
| Radar | Rating | 10 | Sweet, Bright, Bitter, Savoury, Fruity, Floral, Roast & nut, Spice, Earthy, Green | 1 |
| Record | Field | 3 | Texture, Body, Aroma intensity | 1 |

**Comparison with Tea Taster**

| Note comparison | Count | Product wording |
| --- | --- | --- |
| Shared wording or equivalent | 10 | Jasmine, Rose, Caramel, Vanilla, Hazelnut, Almond, Malt, Cinnamon, Mushroom, Umami |
| Related only | 15 | Citrus, Tropical, Dried fruit, Honey, Toast, Cocoa, Black pepper, Smoke, Fresh grass, Hay, Seaweed, Herbs, Snap pea, Salted, Brothy |
| No match mapped | 15 | Berry, Stone fruit, Orange blossom, Chamomile, Lavender, Brown sugar, Maple, Clove, Ginger, Chilli, Cedar, Forest floor, Mineral, Cheesy, Garlic |

## Wheels and tags

<a id="cj"></a>

### Chá Jì · 茶記

**2 complete pictured wheels of 12 each + 4 tastes**

White and Green screenshots show all twelve spokes each. The listing adds examples for rock oolong and puerh. Sessions can use custom terms or a different wheel. A small style-specific vocabulary is easier to scan. Use it as a shortcut to a shared catalog.

[1 · Primary source](https://apps.apple.com/cz/app/ch%C3%A1-j%C3%AC-%E8%8C%B6%E8%A8%98/id6820184398) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/82/7f/77/827f7731-0040-a278-febe-15425af8f855/2_Flavour_wheel.png/460x998bb.webp) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/2d/e3/50/2de35052-5c30-e021-8e18-c1f38c5eeb68/5_Tasting.png/460x998bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| White | Spoke | 12 | Sugarcane, Red date, Vanilla, Floral, Melon, Apricot, Dried fruit, Woody, Honey, Hay, Grassy, Licorice | 2 |
| Green | Spoke | 12 | Toasted rice, Chestnut, Melon, Corn, Floral, Grassy, Seaweed, Honey, Citrus, Mint, Peach, Vegetal | 3 |
| Separate taste row | Rating | 4 | Sweet, Sour, Bitter, Umami | 3 |
| Rock oolong | Example | 2 | Charcoal, Cinnamon | 1 |
| Puerh | Example | 2 | Apricot, Cave | 1 |
| Record | Field | 4 | Aroma, Flavour, Texture, General | 3 |

<a id="sw"></a>

### Steepwise

**62 notes · 7 aroma sectors + 3 other sectors**

Screenshot 3 shows all sectors. Light, clear and strong per note, plus custom wording. No public 62-item list located. Finish has the same visual weight as taste and mouthfeel. A useful way to remember what changes after swallowing.

[1 · Primary source](https://apps.apple.com/us/app/steepwise/id6827562634) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/db/5a/da/db5ada71-32dd-e511-ca36-41f25feb8e09/3.png/1320x2868bb.png)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Aroma | Category | 7 | Floral, Fruity, Green, Sweet, Roasted, Earthy & woody, Spice & smoke | 2 |
| Other sectors | Category | 3 | Taste, Mouthfeel, Finish | 2 |
| Aroma › Roasted | Example | 3 | Toast, Nutty, Chestnut | 2 |
| Listing · parent unspecified | Example | 5 | Orchid, Stone fruit, Toasted rice, Wet stone, Sweet aftertaste | 1 |
| Intensity | Level | 3 | Light, Clear, Strong | 1 |

<a id="tal"></a>

### tealytics

**13 per-infusion scales · 150+ tags in 17 groups**

All 13 sliders documented at 0–10. Picker image shows four groups. Store image adds tags. Editorial examples outside the picker are excluded. Scores describe how floral the brew is. Tags say which flower. Keep both kinds of information distinct.

[1 · Primary source](https://tealytics.app/blog/tea-flavor-wheel-explained) · [2 · Supporting page](https://tealytics.app/blog/how-to-track-gongfu-sessions) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/85/83/19/85831987-f703-e099-8892-b6cfc2b670b0/en-phone-03-collection.png/460x998bb.webp) · [4 · Supporting page](https://apps.apple.com/us/app/tealytics-tea-journal/id6785983020)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Infusion radar | Rating | 13 | Sweetness, Bitterness, Astringency, Umami, Floral, Fruity, Vegetal, Roasted, Earthy, Spicy, Mineral, Body weight, Smoothness | 2 |
| Floral | Tag | 16 | Jasmine, Orchid, Rose, Osmanthus, Honeysuckle, Chrysanthemum, Violet, Lavender, Magnolia, Lily, Wildflower, Gardenia, Peony, Lilac, Orange blossom, Lotus | 1 |
| Fruity | Tag | 21 | Peach, Apricot, Plum, Lychee, Mango, Apple, Citrus, Berry, Grape, Melon, Pear, Longan, Pineapple, Passion fruit, Fig, Date, Persimmon, Muscatel, Stone fruit, Mulberry, Watermelon | 1 |
| Citrus | Tag | 9 | Lemon, Orange, Bergamot, Grapefruit, Yuzu, Mandarin, Lime, Kumquat, Pomelo | 1 |
| Dried fruit | Tag | 5 | Raisin, Prune, Dried apricot, Jujube, Dried longan | 1 |
| Guide · group unspecified | Example | 1 | Camphor | 1 |
| Profile · group unspecified | Example | 3 | Toasted nuts, Chocolate, Honey | 3 |

<a id="my"></a>

### MyTeaPal

**100+ tags · 10 categories visible**

The iOS dictionary shows 10 tabs and one open Woody list. Custom entries mean that saved chips are weaker evidence than picker buttons. Useful wood vocabulary. Compare camphor in Woody here with Spices in Tea Taster and Earthy in GustoNote.

[1 · Primary source](https://www.myteapal.com/app) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource115/v4/b0/cf/1d/b0cf1d6c-f138-72d4-6ce5-1060ef44fbc7/d102f168-0142-4417-af0a-f9585b6f7f21_5.png/460x996bb.webp) · [3 · Supporting page](https://apps.apple.com/us/app/myteapal-tea-timer-journal/id1532542738)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Dictionary | Category | 10 | Fruity, Floral, Vegetal, Sweet, Earthy, Woody, Mineral, Nutty, Spicy, Burnt | 2 |
| Woody | Tag | 15 | Bark, Camphor, Cedar, Cherry wood, Dry wood, Eucalyptus, Fir, Ground coffee, Maple, Oak, Pine, Resin/sap, Sawdust, Wet wood, Wood chips | 2 |
| Other selected chips | Example | 3 | Methanol, Stonefruit, Sweet | 2 |

<a id="memo"></a>

### TeaMemo

**15 visible buttons in 3 groups**

Screenshot 3 shows taste, aroma and mouthfeel with a custom option for each. The lower edge is cropped. A small palate vocabulary with separate mouthfeel is useful for short tastings.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.hydroponicglass.tea_journal) · [2 · Store image](https://play-lh.googleusercontent.com/3koGm5Q70n_39hkn8t1hZQQ3ipzM236KYZkrei9D3Rl111s2Bj6GKx0p-ruZcykYFyI-ZRchPMV7ePMWbUi0ZE4=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Taste | Tag | 4 | Sweet, Bitter, Tart, Umami | 2 |
| Aroma | Tag | 7 | Floral, Fruity, Grassy, Nutty, Woody, Smoky, Toasted nuts | 2 |
| Mouthfeel | Tag | 4 | Astringent, Smooth, Full-bodied, Clean | 2 |

<a id="pilot"></a>

### SteepPilot

**10 flavor buttons shown per infusion**

Single ungrouped array on screenshot 3, with a separate star score. Useful as a comparison for fast, broad marking between pours.

[1 · Primary source](https://apps.apple.com/us/app/steeppilot-gongfu-tea-timer/id6762279084) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/b1/ab/38/b1ab3898-1607-b411-eab8-f99de01f8669/03-tasting.jpg/460x998bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| How does it taste? | Tag | 10 | Sweet, Floral, Nutty, Mineral, Fruity, Earthy, Smoky, Creamy, Vegetal, Malty | 2 |

<a id="quiet"></a>

### Quiet Kettle

**7 visible input tags · 8-spoke summary**

Session input and aggregate chart show different sets. The listing also names camphor. Infusion text is separate. An aggregate chart need not enumerate every input.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.quietkettle.timer) · [2 · Store image](https://play-lh.googleusercontent.com/pcsb/AEecphbskhvEmuu-80aB2zNHgsDxvlr_kTJdGdoqvSFx4m9_-BWr4ZEhhsDUN4MCAMeo4Hhtx6j1dOUHsZ_XNZc3qq435jLB6m0=w1080) · [3 · Store image](https://play-lh.googleusercontent.com/pcsb/AEecphYCZOUZ1_QZL6n90Cshin8yp1TLESP62xnlXK5P2XbOTASMAYVBFgmhKCeBFo-i7mTMStLt-2tvFipXTBVQSF4QEuc8Zlc=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Aroma and taste | Tag | 7 | Floral, Fruity, Honey, Sweet, Vegetal, Nutty, Roasted | 2 |
| Additional listing tag | Example | 1 | Camphor | 1 |
| Your aromas | Summary | 8 | Floral, Honey, Sweet, Roasted, Woody, Earthy, Mineral, Creamy | 3 |

<a id="gull"></a>

### Чайку!

**Wheel with 4 named families · 7 post tags**

Listing examples and one public feed card. The seven chips have no visible parents. English translations supplied here. Several match Tea Taster choices, including bread crust and lilac. Baked milk differs from boiled milk.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.teagull.app) · [2 · Store image](https://play-lh.googleusercontent.com/VWKqmVoB_BFFuZOlv9nwMGVBxSiOKZYs5b77gOw3KkCobizuQX-FpYuhoAONKVTd59uyQjDoT4pm0xJk7n-u=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Families named | Category | 4 | Floral, Fruity, Woody, Spicy | 1 |
| Feed example | Example | 7 | Coal (Уголь), Cedar (Кедр), Lilac (Сирень), Baked milk (Топлёное молоко), Hazelnut (Лесной орех), Bread crust (Хлебная корка), Caramel (Карамель) | 2 |

<a id="steep"></a>

### Steep

**40+ terms · 6 assessments**

Listing names six assessments. The example session displays five and two floating descriptors. No full tree found. The Chinese text calls out 回甘 and 茶气. Keep perceived bodily effects separate from aromas.

[1 · Primary source](https://apps.apple.com/us/app/tea-journal-brew-timer-steep/id6759508547) · [2 · Supporting page](https://apps.apple.com/cn/app/%E8%8C%B6%E6%97%A5%E5%BF%97%E8%AE%A1%E6%97%B6%E5%99%A8-steep/id6759508547) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/24/da/39/24da3907-4476-7d0f-3d6b-7556151be787/iphone_6_9_5.png/460x998bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Assessment | Rating | 6 | Aroma, Flavor, Mouthfeel, Aftertaste, Sweetness, Cha qi | 1 |
| Promotional labels | Example | 2 | Orchid, Honey | 3 |

<a id="ss"></a>

### Steepster

**Searchable flavors · sample of 8 tea pages**

Read the flavor summaries on eight tea pages and checked the public selector script. Each page is an observed sample, not a native category. Free-text reviews and community labels capture detail. Berries and Berry illustrate a duplicate worth avoiding.

[1 · Primary source](https://steepster.com/teas) · [2 · Public web app data](https://steepster.com/assets/tasting-note.js?v=3) · [3 · Tea page](https://steepster.com/teas/rishi-tea/103368-sweet-starflower-oolong) · [4 · Tea page](https://steepster.com/teas/mandala-tea/37380-special-dark) · [5 · Tea page](https://steepster.com/teas/whispering-pines-tea-company/77409-premium-taiwanese-assam) · [6 · Tea page](https://steepster.com/teas/yunnan-sourcing/80197-king-of-duck-shit-aroma-dan-cong-oolong-tea-star-spring-2017) · [7 · Tea page](https://steepster.com/teas/fortnum-and-mason/6679-lapsang-souchong) · [8 · Tea page](https://steepster.com/teas/the-essence-of-tea/62284-2012-eot-baotang-puerh) · [9 · Tea page](https://steepster.com/teas/verdant-tea/20060-hand-picked-tieguanyin-spring-oolong-2011) · [10 · Tea page](https://steepster.com/teas/simpson-and-vail/29008-strawberry-cupcake)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Tea page · Starflower oolong | Example | 9 | Passion Fruit, Fruity, Citrus, Fruit Tree Flowers, Herbaceous, Marigold, Mint, Pepper, Spicy | 3 |
| Tea page · Special Dark | Example | 12 | Chocolate, Cocoa, Dark Chocolate, Earth, Caramel, Cream, Bittersweet Chocolate, Cacao, Cherry, Wood, Brown Sugar, Dates | 4 |
| Tea page · Taiwanese Assam | Example | 12 | Caramel, Malt, Bread, Sweet, Cherry, Cocoa, Cream, Grapes, Honey, Raisins, Smooth, Strawberry | 5 |
| Tea page · Dancong | Example | 12 | Floral, Honey, Candy, Earth, Sweet, Bread, Fruity, Mineral, Nutty, Vegetal, Almond, Apple | 6 |
| Tea page · Lapsang souchong | Example | 12 | Smoke, Earth, Pine, Campfire, Dried Fruit, Herbaceous, Medicinal, Plum, Scotch, Smoked, Sweet, Tobacco | 7 |
| Tea page · Baotang puerh | Example | 12 | Sweet, Bitter, Camphor, Astringent, Butter, Cocoa, Hay, Medicinal, Smoke, Smooth, Tobacco, Wood | 8 |
| Tea page · Tieguanyin | Example | 10 | Flowers, Berries, Berry, Citrus Zest, Cream, Floral, Sugar, Toasted Rice, Tobacco, White Chocolate | 9 |
| Tea page · Strawberry Cupcake | Example | 12 | Chocolate, Strawberry, Sweet, Artificial, Cake, Creamy, Astringent, Berries, Biting, Bitter, Bittersweet Chocolate, Candy | 10 |

<a id="cha"></a>

### 茶 Cha · The World of Tea

**Session tags · 9 examples**

Public journal cards show chips. The listing does not give a closed dictionary. Clean, complex and delicate describe the whole cup.

[1 · Primary source](https://play.google.com/store/apps/details?hl=en-US&id=com.chattybots.cha) · [2 · Store image](https://play-lh.googleusercontent.com/5ctYvDOpFa_cA1BPhASBgPP132qOM13N3mLtEcVbWvhDC1Bn9zhnOJBmUKqwFzVyxwRlL8zFLveKrxhBgfR02zY=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Session examples | Example | 9 | Sweet, Floral, Clean, Creamy, Complex, Delicate, Honeyed, Mineral, Roasted | 2 |

<a id="chadam"></a>

### 차담 · Chadam

**Aroma and taste chips**

A green tea entry shows separate fields. Taster-generated terms may be included. Common descriptors bridge perception and judgment.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.sagecollective.chadam) · [2 · Store image](https://play-lh.googleusercontent.com/ot_z6Hmpwv5X8l3jw73KbiiIbjXhNR4OdNvW62iGyMhdvnedf6EVL2NNUYq0Y5t8SJYKZWDELU2MDVGf2nLsRzk=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Aroma | Example | 3 | Grassy (풀향), Chestnut (밤향), Seaweed (해조류향) | 2 |
| Taste | Example | 3 | Clean (깔끔한), Smooth (부드러운), Refreshing (산뜻한) | 2 |

<a id="tj"></a>

### Tea Journal · PatchMedia

**Brew flavor tags**

Sample tea and history cards, no published default vocabulary. Quick labels repeat across the tea and the brew.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.patchmedia.teajournal) · [2 · Store image](https://play-lh.googleusercontent.com/SgVAwIfU3EleEY4i3NSifk_0cX8vG0VsCutt2JGe9Ac29kP_wkMqeLdxS_V48RegZcrUA-O6gXTp0w94l0ZTreo=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Dragonwell example | Example | 3 | Chestnut, Sweet, Grassy | 2 |

<a id="tm"></a>

### TeaMaster Pro

**60+ descriptors · 10 categories claimed**

The catalog examples are in an encyclopedia. The listing mentions a separate defects checklist and sensory score. No verified picker labels. Tea descriptions were excluded.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.teamaster.pro)

No fixed term list was verified for this product.

<a id="caf"></a>

### Cafeca Journal

**Aroma tags + structured tasting fields**

Description names fields, including personal text for aroma, taste and finish. The tag list was unavailable. Compare finish text with a separate aftertaste field.

[1 · Primary source](https://apps.apple.com/pk/app/cafeca-journal/id6826237709)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 8 | Aroma, Taste, Finish, Body, Sweetness, Bitterness, Astringency, Aftertaste | 1 |

<a id="trace"></a>

### SteepTrace

**Tasting tags + 4 named attributes**

Listing describes a session history and tags, without a public vocabulary. Body and finish are explicit.

[1 · Primary source](https://play.google.com/store/apps/details?id=au.softwarehouse.steeptrace)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 4 | Aroma, Body, Sweetness, Finish | 1 |

<a id="sn"></a>

### Steep Notes · 茶叶记录

**Per-infusion fields and tags**

Listing and screenshot 2 document a mix of fields and text. None of the example phrases is counted as a preset. Throat feel appears separately from aroma.

[1 · Primary source](https://apps.apple.com/us/app/tea-tracker-steep-notes/id6780143502) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/f0/90/72/f090723e-4fb6-c30d-2840-8c04ed4304b6/02-every-steep.png/460x1022bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 4 | Aroma, Flavor, Aftertaste, Body | 1 |
| Infusion examples | Field | 2 | Texture, Throat feel | 2 |

<a id="jtea"></a>

### TeaTime · お茶ログ

**Taste and aroma hashtags**

500+ initial hashtags span many topics. The screenshot identifies the combined taste and aroma group. Custom hashtags are allowed. Do not count all hashtags as flavor notes.

[1 · Primary source](https://apps.apple.com/jp/app/teatime-%E3%81%8A%E8%8C%B6%E3%83%AD%E3%82%B0/id6742354078) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/30/5d/8e/305d8e18-e154-8ab9-e44f-d0379d761282/Simulator_Screenshot_-_iPhone_16_Pro_Max_-_2025-03-19_at_16.56.06.png/460x998bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Hashtag group | Category | 1 | Taste and aroma (味・香り) | 2 |

<a id="pack"></a>

### My Tea Pack Log

**Custom flavor tags**

Developer explicitly allows user-defined tags. No fixed names confirmed. A personal vocabulary cannot be enumerated.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.log.pack.tea.my.obs)

No fixed term list was verified for this product.

<a id="bear"></a>

### 홀짝곰

**Aroma and taste autocomplete**

Alcohol and tea share a journal. Categorical summaries are advertised. Public examples were not clearly tea-specific. Autocomplete offers another way to approach a large vocabulary.

[1 · Primary source](https://apps.apple.com/kr/app/%ED%99%80%EC%A7%9D%EA%B3%B0/id6781584183)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 2 | Aroma, Taste | 1 |

<a id="gour"></a>

### GourmetArchive

**6 radar axes + suggested or custom notes**

Shared multi-food journal, tea is a supported category. A tea-specific tag dictionary was not documented. Includes all five basic taste labels alongside body.

[1 · Primary source](https://apps.apple.com/us/app/gourmetarchive-tasting-log/id6764540699)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Radar | Rating | 6 | Sweet, Sour, Bitter, Salty, Umami, Body | 1 |

## Scales and fields

<a id="mount"></a>

### 山头记 · Shantou Ji

**Pick 6 of 12 radar dimensions**

All twelve choices are readable in the high-resolution setup screen. The text says unselected dimensions default to five when saved. Returning sweetness, salivation, throat sensation and infusion endurance are distinct. Missing scores should remain unset in Tea Taster.

[1 · Primary source](https://apps.apple.com/cn/app/%E5%B1%B1%E5%A4%B4%E8%AE%B0/id6777329637) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/98/36/c3/9836c39b-9c97-eaa5-fb46-853d4cdf5920/tea_info_1284.png/1284x2778bb.png)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Radar setup | Rating | 12 | Liquor aroma (汤香), Sweet and mellow quality (甜润度), Underlying bitterness (苦底), Astringency (涩感), Fresh briskness (鲜爽度), Harmony (协调度), Bodily sensation (体感), Throat resonance (喉韵), Infusion endurance (耐泡度), Liquor mouthfeel (汤感), Salivation (生津), Returning sweetness (回甘) | 2 |

<a id="tea"></a>

### 喝茶！Tea!

**7 dimensions**

Listed as record fields. No fixed choices confirmed. Distinguishes mouthfeel, bodily response, emotional impression and lingering finish.

[1 · Primary source](https://apps.apple.com/cn/app/%E5%96%9D%E8%8C%B6-tea/id6790197667)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Tasting record | Field | 7 | Appearance (外观), Aroma (香气), Taste (滋味), Mouthfeel (口感), Body sensations (身体感受), Lingering aftertaste (余韵), Emotional impressions (情感印象) | 1 |

<a id="zhicha"></a>

### 茶志 · TeaJourney

**4 sensory ratings + overall**

Five stars with half steps pictured. Returning sweetness is independent of the overall score.

[1 · Primary source](https://apps.apple.com/us/app/%E8%8C%B6%E5%BF%97/id6834982202) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/9e/65/56/9e655629-fca5-08dd-0b7f-da2d38cb6262/02-tasting-detail.png/460x1022bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Score | Rating | 5 | Overall (综合评分), Aroma (香气), Mouthfeel (口感), Liquor color (汤色), Returning sweetness (回甘) | 2 |

<a id="nine"></a>

### Nine Steep Tea Brew Timer

**6 infusion scales + note prompts**

Two different screen sets in the Play gallery. One shows five-step ratings and the other a prompt. Their coexistence in a single release is unverified. Body and mouthfeel are separate.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.rizkcorsight.ninesteeps) · [2 · Store image](https://play-lh.googleusercontent.com/XNS3DNHoSFpzjIB7HXVEqNXKBh1QNu6H7cMmVbfC1QTLd9-q0xF6d-tP2OTaBvo-RqhcxY3Blb5vtPU140kxQfo=w1080) · [3 · Store image](https://play-lh.googleusercontent.com/xoYSEtZvPc5nqvnqaHbIZsQ6BKLHrqcWNCNsClTiNYx9inXRYwYE70rLEfTiYnNjxqKwivbANk_TK9a2CPsTlg=w1080)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Per infusion | Rating | 6 | Body, Finish, Mouthfeel, Bitterness, Astringency, Sweetness | 2 |
| Record | Field | 4 | Aroma, Texture, Finish, Aftertaste | 3 |

<a id="krt"></a>

### 티 테이스팅 노트 · Tea Tasting Note

**5 visible taste scales**

Korean listing for East Asian teas. Visible five-step taste panel. Other screens allow text for aroma. Astringency is one of the scored sensations. A salt scale is not visible.

[1 · Primary source](https://apps.apple.com/kr/app/%ED%8B%B0-%ED%85%8C%EC%9D%B4%EC%8A%A4%ED%8C%85-%EB%85%B8%ED%8A%B8/id6799225605) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/ba/7c/1d/ba7c1d19-9339-a24a-b7ca-d8b17a60c4a0/TeaTastingNote_note2.png/460x998bb.webp) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/f7/64/0c/f7640c2f-9540-ec20-6f6f-5c1d308c1384/TeaTastingNote_note3.png/460x998bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Taste assessment | Rating | 5 | Sweetness (단맛), Umami (감칠맛), Sourness (신맛), Bitterness (쓴맛), Astringency (떫은맛) | 2 |

## Matcha and powdered tea

<a id="rm"></a>

### Rating Matcha

**4 axes · 12 translated tag keys**

Public product page, review chips and English language data. Some tags might be unused. The authenticated form was not tested. Uses one flat set with aroma families, specific notes and tastes.

[1 · Primary source](https://www.ratingmatcha.com/en/product/isuzu)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Flavor profile | Rating | 4 | Umami, Sweetness, Bitterness, Aroma | 1 |
| Flavor tags | Tag | 12 | Floral, Marine, Chestnut, Cocoa, Grassy, Nutty, Creamy, Fruity, Sweet, Bitter, Roasted, Umami | 1 |

<a id="chalog"></a>

### CHALOG

**5 taste ratings + froth and aroma tags**

Visible matcha bowl with tags. Full tag inventory unknown. Froth belongs in a preparation-specific form.

[1 · Primary source](https://apps.apple.com/be/app/chalog-tea-tasting-notes/id6774403553) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/86/3b/a6/863ba6d5-f354-9c3b-43e9-871fdf99bd45/03.jpg/460x1022bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Taste | Rating | 5 | Umami, Sweetness, Bitterness, Astringency, Aftertaste | 1 |
| Preparation | Rating | 1 | Froth | 1 |
| Bowl example | Example | 3 | Umami, Sweet, Seaweed | 2 |

<a id="teeo"></a>

### Teeo

**5 dimensions**

Personal, community and expert profiles are compared. Includes two broad aroma notes as scored dimensions.

[1 · Primary source](https://play.google.com/store/apps/details?id=de.teeo.app)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Profile | Rating | 5 | Umami, Sweetness, Bitterness, Nutty, Grassy | 1 |

<a id="ritual"></a>

### Matcha Tea · Rituals & Journal

**6 dimensions**

Developer describes sliders after each brew. Other teas are also supported. Short profile with both body and finish.

[1 · Primary source](https://play.google.com/store/apps/details?id=com.creativeadventureslab.matcha)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| After brewing | Rating | 6 | Umami, Sweet, Body, Finish, Astringent, Vegetal | 1 |

<a id="book"></a>

### Matchabook · 抹茶手帳

**5 dimensions**

Japanese listing names all five, with vintage and community comparison. Aroma stays broad while three tastes are separate.

[1 · Primary source](https://apps.apple.com/jp/app/matchabook-%E6%8A%B9%E8%8C%B6%E6%89%8B%E5%B8%B3/id6787303953)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Profile | Rating | 5 | Umami (旨), Sweetness (甘), Bitterness (苦), Aroma (香), Mouthfeel (口感) | 1 |

<a id="matcha"></a>

### MATCHA JOURNAL

**4 named tags + example dashboard**

Listing and screenshots. Terms on the dashboard may come from the taster. Preserve qualified impressions in optional notes.

[1 · Primary source](https://apps.apple.com/us/app/matcha-journal/id6770307916) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/ed/55/fe/ed55fe29-52b3-0b6f-5bbd-8daa46878959/IMG_3010.png/460x996bb.webp) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/88/3b/1e/883b1e78-9741-e361-6214-9ff61c4c9a7a/IMG_3005.png/460x996bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Listing | Example | 4 | Umami, Grassy, Sweet, Floral | 1 |
| Additional saved label | Example | 1 | Marine | 2 |
| Additional dashboard words | Example | 5 | Deep umami, Mellow sweetness, Rich and balanced, Delicate bitterness, Creamy | 3 |

<a id="whisk"></a>

### Whiskd

**5 community groupings · 4 chips visible**

The entry screenshot shows five selected, four readable. An older listing advertised 18 tags, which the current description does not confirm. Aggregate categories need not equal input groups.

[1 · Primary source](https://apps.apple.com/be/app/whiskd/id6760752350) · [2 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/cf/b3/21/cfb321cc-4dc7-6063-f1a6-939d78dd0f73/4-rate.png/460x1022bb.webp) · [3 · Store image](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/e2/8f/89/e28f8919-0349-2b69-febe-5918d6705922/5-matcha.png/460x1022bb.webp)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Selected chips | Example | 4 | Umami, Floral, Sweet, Smooth | 2 |
| Community notes | Summary | 5 | Umami & Marine, Fresh & Vegetal, Body & Texture, Sweet, Roasted & Earthy | 3 |

<a id="matnotes"></a>

### Matcha Notes

**Flavor and texture choices**

Members select notes. The named examples come from a filter release note. Their exact input grouping is unavailable. Compare the catalog filter with the user’s own review terms.

[1 · Primary source](https://apps.apple.com/cy/app/matcha-notes/id6781956986)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Filter examples | Filter | 4 | Umami, Sweet, Nutty, Floral | 1 |

## Historical and provisional

<a id="aul"></a>

### Aulvok Vne

**25 notes across 10 categories**

Indexed App Store text only. Listing returned 404 on recheck. Four named examples, with no verified parents.

[1 · Primary source](https://apps.apple.com/ca/app/aulvok-vne/id6805033603)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Listing | Example | 4 | Jasmine, Stone fruit, Wet stone, Umami | 1 |

<a id="vegan"></a>

### 茶素食清單 · 비건 차 노트

**9 flavor tags + 2 sliders**

Indexed Taiwanese and Korean descriptions agree. Direct ID links returned 404. Combines aromas, umami and astringency in one short set.

[1 · Primary source](https://apps.apple.com/tw/app/%E8%8C%B6%E7%B4%A0%E9%A3%9F%E6%B8%85%E5%96%AE/id6810007862) · [2 · Supporting page](https://apps.apple.com/kr/app/%EB%B9%84%EA%B1%B4-%EC%B0%A8-%EB%85%B8%ED%8A%B8/id6810007862)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Flavor tags | Tag | 9 | Floral (花香), Herbal (草本), Malty (麥香), Citrus (柑橘), Spicy (辛香), Roasted (烘烤), Milky (奶香), Umami (鮮味), Astringent (澀感) | 1 |
| Sliders | Rating | 2 | Aroma, Body | 1 |

<a id="slid"></a>

### ChaiSlid

**4 sensory sections · 3 temperature stages**

Black tea. Indexed Ukrainian description only. Current app link returned 404. Hot, warm and cool can describe the same steep. Preference and intensity are separate concepts.

[1 · Primary source](https://apps.apple.com/ma/app/chaislid/id6816825336)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 4 | Aroma, Taste, Mouthfeel, Finish | 1 |
| Example observations | Example | 5 | Floral, Sweetness, Astringency, Body, Aftertaste | 1 |

<a id="mist"></a>

### Stash Misty

**Wheel at session end**

Indexed French description. Link returned 404. No verifiable vocabulary.

[1 · Primary source](https://apps.apple.com/fr/app/stash-misty/id6841440430)

No fixed term list was verified for this product.

<a id="gross"></a>

### Gross ven World

**Session flavor tags**

Indexed store text. Direct page returned 404. No verifiable vocabulary.

[1 · Primary source](https://apps.apple.com/my/app/gross-ven-world/id6821041655)

No fixed term list was verified for this product.

<a id="life"></a>

### 甜意生活 · 茶味收藏品茗日志

**Aroma and taste scores**

Indexed description only. ID link returned 404. No preset note inventory verified.

[1 · Primary source](https://apps.apple.com/tw/app/id6844396276)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Record | Field | 3 | Liquor color, Aroma, Taste | 1 |

<a id="compass"></a>

### 茶味罗盘 · Tea Flavor Compass

**5 steps · educational prototype**

Indexed creator description of a multi-select tasting. Direct link returned 404. Distribution and detailed options are unverified. Includes an evaluation of infused leaves.

[1 · Primary source](https://forum.trae.cn/t/topic/37969)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Assessment sequence | Field | 5 | Appearance (外形), Liquor color (汤色), Aroma (香气), Taste (滋味), Infused leaves (叶底) | 1 |

## Reference only

<a id="japan"></a>

### TEAROIR

**38 descriptors in 8 categories**

Japanese tea reference. Counted labels on the public wheel. Useful for distinguishing green aromas from marine ones. No tasting entry verified.

[1 · Primary source](https://tearoir.com/en/aroma-wheel)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Green / Vegetal | Reference | 6 | Fresh-cut grass, Steamed greens, Spinach, Edamame, Bamboo leaf, Moss | 1 |
| Marine / Umami | Reference | 4 | Nori seaweed, Kelp broth, Oyster shell, Dried bonito | 1 |
| Floral | Reference | 6 | Jasmine, Orchid, Cherry blossom, Violet, Rose, Osmanthus | 1 |
| Fruity | Reference | 6 | Citrus zest, Muscat grape, Berry, Green apple, Tropical fruit, Dried fruit | 1 |
| Roasted / Nutty | Reference | 5 | Toasted rice, Roasted chestnut, Caramel, Almond, Cocoa | 1 |
| Sweet | Reference | 4 | Honey, Vanilla, Brown sugar, Milky | 1 |
| Mineral / Earthy | Reference | 4 | Wet stone, Clay, Metallic, Aged wood | 1 |
| Spice | Reference | 3 | Cinnamon, Clove, Mint | 1 |

<a id="tai"></a>

### Taiwan Tea Map

**Taste, mouthfeel, aroma · 95 named sectors**

Read the English wheel. The 95 include headings. Mouthfeel has five pairs of endpoints. Especially helpful for deciding which sensations to score. This is the site’s presentation, not an independent review of a national standard.

[1 · Primary source](https://taiwanteamap.org/en/flavor/)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Taste › Basic taste | Reference | 5 | Sour, Sweet, Bitter, Salty, Umami | 1 |
| Mouthfeel › Cleanness | Reference | 2 | clean, muddled | 1 |
| Mouthfeel › Fineness | Reference | 2 | fine, coarse | 1 |
| Mouthfeel › Smoothness | Reference | 2 | smooth, rough | 1 |
| Mouthfeel › Body | Reference | 2 | thick, thin | 1 |
| Mouthfeel › Finish | Reference | 2 | long, short | 1 |
| Aroma › Green › Grass | Reference | 4 | fresh grass, hay, mesona, tobacco | 1 |
| Aroma › Green › Vegetable | Reference | 5 | sweet potato leaf, water spinach, bamboo shoot, chayote shoot, baby corn | 1 |
| Aroma › Green › Bean | Reference | 4 | mung bean, soybean, tofu, plant protein | 1 |
| Aroma › Sweet › Sugar | Reference | 2 | caramel, rock sugar | 1 |
| Aroma › Sweet › Honey | Reference | 1 | honey | 1 |
| Aroma › Floral › Flower | Reference | 3 | jasmine, pomelo blossom, osmanthus | 1 |
| Aroma › Fruity › Fruit | Reference | 4 | lemon, guava, citrus, pomelo | 1 |
| Aroma › Nut & grain › Nut | Reference | 3 | peanut, almond, chestnut | 1 |
| Aroma › Nut & grain › Root | Reference | 3 | sweet potato, taro, beetroot | 1 |
| Aroma › Roasted › Baked | Reference | 1 | puffed rice | 1 |
| Aroma › Roasted › Smoky | Reference | 2 | smoked plum, smoke | 1 |
| Aroma › Other › Woody | Reference | 4 | cypress, pine, camphor, bamboo | 1 |
| Aroma › Other › Spice | Reference | 3 | mint, basil, pepper | 1 |
| Aroma › Other › Stale | Reference | 3 | earth, mud, mould | 1 |
| Aroma › Other › Marine | Reference | 3 | kelp, nori, fishy | 1 |
| Aroma › Other › Chemical | Reference | 3 | plastic, rubber, medicine | 1 |

<a id="atlas"></a>

### Tea Atlas

**12 flavor categories · 34 specific notes**

Interactive Chinese tea finder. Tea types are separate filters. Used the published note-to-category associations. Shows how to keep specific honey and mineral subtypes accessible. No personal note entry verified.

[1 · Primary source](https://teaatlasguide.com/tools/flavor-wheel)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Floral | Reference | 4 | Orchid, Jasmine, Osmanthus, Lily | 1 |
| Fruity | Reference | 4 | Peach, Lychee, Citrus, Berry | 1 |
| Sweet | Reference | 3 | Honey, Caramel, Brown Sugar | 1 |
| Honey | Reference | 2 | Wildflower Honey, Honeycomb | 1 |
| Nutty | Reference | 3 | Chestnut, Almond, Walnut | 1 |
| Roasted | Reference | 3 | Charcoal, Toast, Cocoa | 1 |
| Smoky | Reference | 2 | Pine Smoke, Campfire | 1 |
| Woody | Reference | 3 | Sandalwood, Cedar, Camphor | 1 |
| Vegetal | Reference | 3 | Grass, Bamboo, Seaweed | 1 |
| Marine | Reference | 2 | Wet Stone, Slate | 1 |
| Mineral | Reference | 2 | Chalk, Flint | 1 |
| Earthy | Reference | 3 | Mushroom, Forest Floor, Leather | 1 |

<a id="tt"></a>

### Teatico

**240 discovery notes in 11 families + 16 other registry terms**

Joined all 240 names supplied by Explore to its public vocabulary. A given chart renders a subset. Tagged the extra 16 separately because those families are excluded from this wheel. Search vocabulary includes flavored teas. No evidence that this list is a personal tasting picker.

[1 · Primary source](https://www.teatico.com/explore/flavors) · [2 · Public web app data](https://www.teatico.com/_next/static/immutable/chunks/2-k6imuwbk450.js)

| Category or context | Kind | Count | Labels | Source |
| --- | --- | --- | --- | --- |
| Floral | Reference | 2 | Floral, Perfume | 2 |
| Floral › Blossoms | Reference | 8 | Jasmine, Honeysuckle, Gardenia, Osmanthus, Orange Blossom, Cherry Blossom, Fruit Blossom, Narcissus | 2 |
| Floral › Rich Florals | Reference | 10 | Rose, Orchid, Lavender, Violet, Peony, Chrysanthemum, Geranium, Hibiscus, Dandelion, Chamomile | 2 |
| Fruity | Reference | 3 | Fruity, Fruit Punch, Rhubarb | 2 |
| Fruity › Citrus | Reference | 8 | Citrus, Lemon, Lime, Orange, Blood Orange, Mandarin, Grapefruit, Bergamot | 2 |
| Fruity › Berries | Reference | 10 | Berries, Strawberry, Raspberry, Blueberry, Blackberry, Cranberry, Blackcurrant, Huckleberry, Goji, Rosehip | 2 |
| Fruity › Orchard & Stone | Reference | 8 | Stone Fruit, Peach, Apricot, Cherry, Plum, Apple, Green Apple, Pear | 2 |
| Fruity › Tropical & Melon | Reference | 11 | Mango, Pineapple, Banana, Coconut, Lychee, Guava, Passion Fruit, Melon, Honeydew, Cantaloupe, Tropical Fruit | 2 |
| Fruity › Vine & Dried | Reference | 8 | Grape, Muscatel, Raisin, Date, Fig, Dried Fruit, Stewed Fruit, Jam | 2 |
| Sweet & Confection › Honey & Caramel | Reference | 8 | Honey, Caramel, Toffee, Butterscotch, Molasses, Brown Sugar, Sugarcane, Maple | 2 |
| Sweet & Confection | Reference | 1 | Vanilla | 2 |
| Sweet & Confection › Chocolate | Reference | 4 | Chocolate, Dark Chocolate, White Chocolate, Cocoa | 2 |
| Sweet & Confection › Confection | Reference | 6 | Candy, Cotton Candy, Marshmallow, Meringue, Frosting, Licorice | 2 |
| Nutty & Milky › Nuts | Reference | 14 | Nutty, Almond, Chestnut, Walnut, Pecan, Peanut, Hazelnut, Pine Nut, Roasted Nuts, Marzipan, Sesame, Pistachio, Cashew, Macadamia | 2 |
| Nutty & Milky › Dairy & Cream | Reference | 6 | Cream, Milk, Butter, Custard, Yogurt, Eggnog | 2 |
| Grains & Bakery › Bread & Pastry | Reference | 7 | Baked Bread, Toast, Pastry, Cake, Cookie, Graham Cracker, Yeast | 2 |
| Grains & Bakery › Grains | Reference | 10 | Malt, Grain, Wheat, Rye, Oats, Rice, Toasted Rice, Roasted Barley, Popcorn, Corn Husk | 2 |
| Vegetal & Herbaceous | Reference | 1 | Vegetal | 2 |
| Vegetal & Herbaceous › Grass & Hay | Reference | 6 | Grass, Fresh-cut Grass, Hay, Straw, Alfalfa, Bamboo | 2 |
| Vegetal & Herbaceous › Vegetables | Reference | 18 | Spinach, Kale, Lettuce, Bok Choy, Broccoli, Asparagus, Green Beans, Peas, Lima Beans, Bean Sprouts, Soybean, Zucchini, Cucumber, Celery, Artichoke, Bell Pepper, Leek, Plant Stems | 2 |
| Vegetal & Herbaceous › Squash & Roots | Reference | 6 | Pumpkin, Butternut Squash, Sweet Potato, Taro, Potato, Carrot | 2 |
| Vegetal & Herbaceous › Herbs | Reference | 15 | Herbs, Mint, Peppermint, Spearmint, Lemongrass, Basil, Fennel, Parsley, Rosemary, Sage, Thyme, Dill, Tulsi, Eucalyptus, Cannabis | 2 |
| Spice | Reference | 1 | Spices | 2 |
| Spice › Warm Spices | Reference | 7 | Cinnamon, Nutmeg, Clove, Cardamom, Anise, Saffron, Coriander | 2 |
| Spice › Pungent Spices | Reference | 2 | Ginger, Pepper | 2 |
| Roasted & Smoked › Roast & Char | Reference | 7 | Roasted, Smoke, Char, Ash, Campfire, Tar, Coffee | 2 |
| Roasted & Smoked › Tobacco & Leather | Reference | 3 | Tobacco, Leather, Meat | 2 |
| Earthy & Woody › Earth & Soil | Reference | 9 | Earthy, Wet Earth, Loam, Petrichor, Clay, Peat, Dust, Compost, Barnyard | 2 |
| Earthy & Woody › Forest Floor | Reference | 4 | Forest Floor, Moss, Mushroom, Autumn Leaves | 2 |
| Earthy & Woody › Wood | Reference | 8 | Woody, Oak, Cedar, Pine, Wet Wood, Decaying Wood, Bark, Sap | 2 |
| Marine & Mineral › Marine | Reference | 5 | Seaweed, Ocean Air, Fish, Shellfish, Iodine | 2 |
| Marine & Mineral › Mineral | Reference | 7 | Mineral, Wet Stone, Limestone, Granite, Volcanic, Sulphur, Metallic | 2 |
| Fermented & Aged › Aged & Fermented | Reference | 5 | Musty, Camphor, Medicinal, Fermented, Vinegar | 2 |
| Fermented & Aged › Wine & Spirits | Reference | 9 | Hops, Red Wine, White Wine, Champagne, Whisky, Rum, Brandy, Sake, Alcohol | 2 |
| Fermented & Aged › Savory & Broth | Reference | 3 | Broth, Soy Sauce, Olive | 2 |
| Off-notes | Registry only | 4 | Artificial, Soap, Paper, Sweat | 2 |
| Basic Tastes | Registry only | 5 | Sweet, Sour, Salty, Bitter, Umami | 2 |
| Mouthfeel & Body | Registry only | 7 | Astringent, Tannic, Smooth, Thick, Drying, Silky, Brisk | 2 |
