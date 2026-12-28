import { interpolateRgb } from 'd3';

// The artwork revision fixes the association between each published pigment and
// its dark accent. Family order and translated names can change independently.
const depths: Readonly<Record<string, string>> = {
  '#87b1a0': '#345947',
  '#a9b579': '#505d32',
  '#cd9890': '#85483d',
  '#ddb16d': '#815525',
  '#bc7f68': '#733e32',
  '#d4ad50': '#775921',
  '#d2bda0': '#65513b',
  '#be9271': '#735036',
  '#c5b579': '#665829',
  '#ce8463': '#883e27',
  '#aa927b': '#5b4636',
  '#8f9e79': '#46533e',
  '#9cafb9': '#425765',
  '#77a4a8': '#29565b',
  '#aa887f': '#633f37',
  '#a196a3': '#514758',
};

export const silk = '#f8f1df';
export const charcoal = '#28231e';
export const whiteGlaze = '#fffdf6';
export const ink = '#1c1813';

export function deep(pigment: string) {
  return depths[pigment.toLowerCase()] ?? interpolateRgb(pigment, charcoal)(0.65);
}
