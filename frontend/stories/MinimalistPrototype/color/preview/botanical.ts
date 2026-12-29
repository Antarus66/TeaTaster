import { makePalette } from '@stories/MinimalistPrototype/color/tones';

// Screen interpretations of pale mineral washes with stronger ink-mixed accents.
// Tang materials and techniques documented by S. Balachandran and G. Gates, pp. 1–2.
// https://idp.bl.uk/wp-content/uploads/2023/09/BeyondConservation.pdf
// The pairings follow the independent tasting vocabulary. No historic RGB values are implied.
export const botanical = makePalette(
  [
    ['#87b1a0', '#345947'], // Greens · malachite
    ['#a9b579', '#505d32'], // Herbs · green with yellow earth
    ['#cd9890', '#85483d'], // Floral · pale vermilion
    ['#ddb16d', '#815525'], // Fresh fruit · golden ochre
    ['#bc7f68', '#733e32'], // Dried fruit · iron red
    ['#d4ad50', '#775921'], // Honey · yellow earth
    ['#d2bda0', '#65513b'], // Cream · chalk and ochre
    ['#be9271', '#735036'], // Nuts · brown earth
    ['#c5b579', '#665829'], // Grain · straw
    ['#ce8463', '#883e27'], // Spices · vermilion and red earth
    ['#aa927b', '#5b4636'], // Wood · ink and earth
    ['#8f9e79', '#46533e'], // Forest · shaded malachite
    ['#9cafb9', '#425765'], // Mineral · pale azurite
    ['#77a4a8', '#29565b'], // Marine · azurite and malachite
    ['#aa887f', '#633f37'], // Roast · red earth and carbon
    ['#a196a3', '#514758'], // Aged · grey mauve wash
  ],
  '#f8f1df',
  '#28231e',
);
