import { createContext, useContext } from 'react';
import { interpolateRgb } from 'd3';
import { families, type Family } from '@stories/IndependentWheelPrototype/data/edition';

// Family pigment and deep shade, in the order of the independent tasting vocabulary.
const dyes: Pigments = [
  ['#63c896', '#12604b'],
  ['#acd65c', '#496728'],
  ['#f581a5', '#93365c'],
  ['#ff9163', '#a14224'],
  ['#e06b80', '#882e4a'],
  ['#ffc23c', '#80530a'],
  ['#f3ab76', '#864628'],
  ['#d98c56', '#75431b'],
  ['#e7c657', '#785413'],
  ['#ec7950', '#923724'],
  ['#c98e6c', '#713e29'],
  ['#5eb6a1', '#145849'],
  ['#80afe4', '#305386'],
  ['#41c3ce', '#10586b'],
  ['#c77c90', '#723344'],
  ['#ab89d9', '#593c87'],
];

type Pigments = readonly (readonly [string, string])[];
export function makePalette(dyes: Pigments, silk: string, charcoal: string) {
  function pigment(f: Family) {
    return dyes[families.indexOf(f)][0];
  }
  function deep(f: Family) {
    return dyes[families.indexOf(f)][1];
  }
  function tone(f: Family, strength: number) {
    return interpolateRgb(silk, pigment(f))(strength);
  }
  return { pigment, deep, tone, silk, charcoal };
}

export const spectrum = makePalette(dyes, '#fffaf1', '#20283a');
export const PaletteContext = createContext(spectrum);
export function useTones() {
  return useContext(PaletteContext);
}
