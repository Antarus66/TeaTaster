import type { Display } from "../components/Result";
import { AromaTree } from "../models/aroma/AromaTree";
import type {
  ProfileData,
  ProfileGroup,
  ProfileState,
} from "../models/profile/contracts";
import { historicalWheel, selected } from "./historicalWheel";
import { comparison } from "./springMist";

export const profileTree = new AromaTree(historicalWheel.root);
export const profileState: ProfileState = {
  view: "profile",
  panel: "table",
  selection: { kind: "all" },
  playing: false,
  names: true,
  infusions: true,
};

const example: [number, number, string][] = [
  [
    82,
    15,
    "forest-fog bamboo mown-grass jasmine bergamot lemon character-fresh",
  ],
  [
    85,
    20,
    "forest-fog bamboo jasmine osmanthus pear bergamot light-honey raspberry taste-sweet",
  ],
  [
    89,
    25,
    "jasmine osmanthus pear fig raspberry light-honey vanilla almond character-bright",
  ],
  [
    91,
    35,
    "osmanthus fig light-honey vanilla almond cinnamon roasted-chestnut caramel taste-velvety",
  ],
  [
    94,
    50,
    "fig dark-honey cinnamon roasted-chestnut heated-wood sandal moss character-rich",
  ],
  [96, 75, "dark-honey heated-wood sandal moss forest-fog taste-astringent"],
];

// Map the study's names once to the IDs of this historical wheel.
export const profileResult: Display = {
  ...comparison,
  wheel: historicalWheel,
  groups: example.map(([temperature, seconds, names], i) => ({
    number: i + 1,
    temperature,
    seconds,
    volume: 150,
    weight: 4,
    picks: names
      .split(" ")
      .map((name) =>
        selected.includes(name) ? String(selected.indexOf(name)) : name,
      ),
  })),
};
function sample(groups: readonly ProfileGroup[], tracking = true): ProfileData {
  return { tree: profileTree, groups, tracking };
}
const reference = profileResult.groups.map(
  ({ number, picks, temperature, volume, weight, seconds }) => ({
    number,
    picks,
    fields: [
      {
        key: "temperature",
        label: "Temperature",
        value: Number(temperature),
        unit: "°C",
      },
      { key: "volume", label: "Volume", value: Number(volume), unit: "ml" },
      { key: "weight", label: "Weight", value: Number(weight), unit: "g" },
      { key: "seconds", label: "Time", value: Number(seconds), unit: "s" },
    ],
  }),
);

export const profileFixtures = {
  spring: sample(reference),
  // Lemon 4 → 2. Light honey plots at 4 but has no recorded value.
  rated: sample([
    {
      number: 1,
      picks: ["0", "1"],
      intensities: { "0": 4, "1": 3 },
      fields: [],
    },
    {
      number: 2,
      picks: ["0", "4", "9"],
      intensities: { "0": 2, "4": 5 },
      fields: [],
    },
  ]),
  levels: sample([
    {
      number: 1,
      picks: ["0", "1", "4", "5", "6", "9"],
      intensities: { "0": 1, "1": 2, "4": 3, "5": 4, "6": 5 },
      fields: [],
    },
  ]),
  inner: sample([{ number: 1, picks: ["2", "3"], fields: [] }]),
  empty: sample([]),
  session: sample(
    [{ picks: ["0", "1"], intensities: { "0": 3 }, fields: [] }],
    false,
  ),
  sparse: sample([reference[0], reference[2], { ...reference[5], number: 20 }]),
  many: sample(
    Array.from({ length: 20 }, (_, i) => ({
      ...reference[i % 6],
      number: i + 1,
    })),
  ),
  unavailable: { ...sample(reference), tree: null },
} satisfies Record<string, ProfileData>;
