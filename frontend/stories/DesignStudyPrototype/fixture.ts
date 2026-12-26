import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { languageFor } from '@/shared/i18n/format';
import { AromaTree, type Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import { liveDraft } from '@stories/tasting/LiveFixture';

export type Direction = 'A' | 'B' | 'C';
export type View = 'tasting' | 'system';
export const tree = new AromaTree(liveDraft.wheel.root);
export const leaves = new Map(tree.leaves().map((note) => [note.id, note]));
export const metrics = ['temperature', 'volume', 'weight', 'seconds'] as const;
type Key = (typeof metrics)[number];
type Pour = {
  picks: string[];
  strengths: Record<string, Intensity>;
  readings: Record<Key, string>;
};

function infusion(seconds: string, picks: string[]): Pour {
  return {
    readings: { temperature: '85', volume: '150', weight: '4', seconds },
    picks,
    strengths: {},
  };
}

const sample = [
  infusion('20', ['lemon', 'rose', 'character-fresh', 'taste-sweet']),
  infusion('30', ['jasmine', 'lemon', 'light-honey', 'taste-velvety']),
  infusion('45', ['fig', 'dark-honey', 'character-rich']),
];

const copy = {
  en: {
    tasting: 'Tasting',
    system: 'Components',
    reset: 'Reset example',
    example: 'Saved in this preview',
    colors: ['Paper', 'Surface', 'Ink', 'Action', 'Accent'],
    directions: { A: 'Tea Journal', B: 'Japanese Porcelain', C: 'Contemporary Tea House' },
    palette: 'Palette',
    type: 'Typography',
    controls: 'Controls',
    actions: 'Actions',
    note: 'White flowers at first, then a soft honey finish.',
    tea: 'Spring Mist',
    oolong: 'Oolong',
  },
  ua: {
    tasting: 'Дегустація',
    system: 'Компоненти',
    reset: 'Скинути приклад',
    example: 'Збережено у прикладі',
    colors: ['Папір', 'Поверхня', 'Туш', 'Дія', 'Акцент'],
    directions: { A: 'Чайний щоденник', B: 'Японська порцеляна', C: 'Сучасна чайна' },
    palette: 'Палітра',
    type: 'Типографіка',
    controls: 'Елементи керування',
    actions: 'Дії',
    note: 'Спершу білі квіти, потім м’який медовий післясмак.',
    tea: 'Весняний туман',
    oolong: 'Улун',
  },
  cs: {
    tasting: 'Degustace',
    system: 'Komponenty',
    reset: 'Obnovit ukázku',
    example: 'Uloženo v ukázce',
    colors: ['Papír', 'Plocha', 'Inkoust', 'Akce', 'Akcent'],
    directions: { A: 'Čajový deník', B: 'Japonský porcelán', C: 'Moderní čajovna' },
    palette: 'Paleta',
    type: 'Typografie',
    controls: 'Ovládací prvky',
    actions: 'Akce',
    note: 'Nejprve bílé květy, potom jemná medová dochuť.',
    tea: 'Jarní mlha',
    oolong: 'Oolong',
  },
};

export function useExample(direction: Direction) {
  const { t, i18n } = useTranslation();
  const lang = languageFor(i18n.language).key;
  const words = copy[lang];
  const [index, choose] = useState(1);
  const [pours, setPours] = useState(sample);
  const [notes, setNotes] = useState<string>();
  const [rating, setRating] = useState<number | null>(4);
  const [snapshot, saveSnapshot] = useState('');
  const current = pours[index];

  function update(pour: Pour) {
    setPours(pours.map((item, n) => (n === index ? pour : item)));
  }

  function measure(key: Key, value: string) {
    update({ ...current, readings: { ...current.readings, [key]: value } });
  }

  function remove(id: string) {
    const strengths = { ...current.strengths };
    delete strengths[id];
    update({ ...current, picks: current.picks.filter((pick) => pick !== id), strengths });
  }

  function addStrength(id: string, value?: Intensity) {
    const strengths = { ...current.strengths };

    if (value) strengths[id] = value;
    else delete strengths[id];

    const picks = value && !current.picks.includes(id) ? [...current.picks, id] : current.picks;
    update({ ...current, picks, strengths });
  }

  function pick(node: Aroma) {
    if (current.picks.includes(node.id)) remove(node.id);
    else update({ ...current, picks: [...current.picks, node.id] });
  }

  const serialized = JSON.stringify({ pours, notes, rating });
  const save = () => saveSnapshot(serialized);
  const saved = snapshot === serialized;
  const invalid = pours.some((pour) => Object.values(pour.readings).some(invalidReading));
  const canSave = !invalid && pours.some((pour) => pour.picks.length > 0);

  return {
    t,
    words,
    lang,
    direction,
    pours,
    index,
    current,
    choose,
    measure,
    notes: notes ?? words.note,
    setNotes,
    rating,
    setRating,
    remove,
    addStrength,
    pick,
    save,
    saved,
    canSave,
  };
}

export function invalidReading(value: string) {
  return value !== '' && !(Number(value.replace(',', '.')) > 0);
}

export type Example = ReturnType<typeof useExample>;
