import { isInfusionNumber, reviewGroup, teaDetails } from '@/shared/models/tasting';
import { profileTree } from '@/shared/models/wheel';
import type {
  HistoryResponse,
  HistoryRow,
  TimelineData,
} from '@/features/history/types/history.types';

type Face = HistoryResponse['profile_faces'][number];

function prepare(face: Face) {
  const { publication_id: id, edition, revision, drawing } = face;
  const wheel = { id, revision, edition };
  const tree = drawing ? profileTree(drawing, wheel) : null;
  const slots = tree && new Set(tree.leaves().map((leaf) => leaf.id));

  return { wheel, tree, slots };
}

function observations(row: HistoryRow, slots: Set<string> | null) {
  const { groups } = row.profile;
  const picked = new Set<string>();
  let last = 0;

  if (!row.tracking && groups.length !== 1) throw Error('Expected one untracked group');

  const result = groups.map((group) => {
    const { number, picks } = group;

    if (row.tracking) {
      if (number === undefined || !isInfusionNumber(number) || number <= last) {
        throw Error('Invalid infusion order');
      }

      last = number;
    } else if (number !== undefined) {
      throw Error('Unexpected infusion number');
    }

    if (new Set(picks).size !== picks.length) throw Error('Duplicate observation');

    for (const id of picks) {
      if (slots && !slots.has(id)) throw Error('Pick outside saved wheel');

      picked.add(id);
    }

    return { number, picks, intensities: reviewGroup(group).intensities, fields: [] };
  });

  for (const choice of row.choices) {
    if (!picked.delete(choice.id)) throw Error('Inconsistent saved choice');
  }

  if (slots && picked.size) throw Error('Missing saved choice');

  return result;
}

export function prepareTimeline(page: HistoryResponse): TimelineData {
  const faces = new Map<number, ReturnType<typeof prepare>>();
  const ids = new Set<number>();
  const used = new Set<number>();

  for (const face of page.profile_faces) {
    const id = face.publication_id;

    if (!Number.isSafeInteger(id) || id < 1 || faces.has(id)) throw Error('Invalid profile face');

    faces.set(id, prepare(face));
  }

  const results = page.results.map((row) => {
    const { id, started_at, rating, tracking, choices } = row;
    const face = faces.get(row.profile.publication_id);

    if (!Number.isSafeInteger(id) || id < 1 || ids.has(id)) throw Error('Invalid tasting ID');

    if (!face) throw Error('Missing saved publication');

    ids.add(id);
    used.add(face.wheel.id);
    const groups = observations(row, face.slots);
    return {
      id,
      started_at,
      tracking,
      rating: rating ?? null,
      tea: teaDetails(row.tea),
      choices,
      wheel: face.wheel,
      profile: { tree: face.tree, groups, tracking },
    };
  });

  if (faces.size !== used.size) throw Error('Unused publication');

  return { results, total: page.total, aromas: page.aromas };
}
