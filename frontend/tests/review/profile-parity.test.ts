import { expect, it } from 'vitest';

import { projectReview } from '@/shared/models/tasting';
import { submission } from '@/features/tasting/models/draft';
import i18n from '@/shared/i18n';
import { setIntensity, toggle } from '@/features/tasting/models/selections';
import { liveProfile } from '@/features/tasting/models/infusions/liveProfile';
import { profileGeometry, reviewProfile } from '@/shared/models/profile';

import { profileDraft, profileResult, profileTree } from '@stories/profile/profileFixtures';

it.each([true, false])(
  'keeps the same geometry after serialization and a locale change, tracking %s',
  (tracking) => {
    const empty = { ...profileDraft(), tracking: true, picks: {}, current: 1 };
    const ids = ['0', '1', '4', '5', '6', '9'];
    const levels = [1, 2, 3, 4, 5, 5] as const;
    const rated = ids.reduce((d, id, i) => setIntensity(d, id, levels[i]), empty);
    const cleared = setIntensity(rated, '9');
    const repeated = toggle({ ...cleared, current: 3 }, '6');
    const draft = tracking ? repeated : setIntensity({ ...repeated, tracking }, '0', 2);
    const before = JSON.stringify(draft);
    const payload = submission(draft);
    const saved = JSON.parse(
      JSON.stringify({ ...profileResult, tracking, groups: payload.groups }),
    );
    const live = liveProfile(draft, profileTree, 'en', i18n.getFixedT('en'));
    const model = projectReview(saved, 'ua', i18n.getFixedT('ua'));
    const review = reviewProfile(model, tracking);
    const geometry = profileGeometry(live);
    const restored = profileGeometry(review);
    expect(restored.planes.map((p) => p.points)).toEqual(geometry.planes.map((p) => p.points));
    expect(restored.planes.map((p) => p.outline)).toEqual(geometry.planes.map((p) => p.outline));
    expect(geometry.planes.map((p) => p.number)).toEqual(tracking ? [1, 3] : [undefined]);
    expect(restored.washes).toEqual([]);
    expect(payload.groups[0].intensities).toEqual(
      tracking ? { '0': 1, '1': 2, '4': 3, '5': 4, '6': 5 } : { '0': 2 },
    );
    const plain = restored.planes[0].points.find((p) => p.id === '9');
    expect(plain).toMatchObject({ level: 4, recorded: undefined });
    expect(payload.groups[1]?.intensities).toBeUndefined();
    expect(JSON.stringify(draft)).toEqual(before);
  },
);
