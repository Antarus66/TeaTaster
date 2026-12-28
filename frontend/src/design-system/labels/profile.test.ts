import { expect, it } from 'vitest';

import { evolutionGuidance } from '@/design-system/labels/profile';
import { profileFixtures } from '@stories/profile/profileFixtures';

it('uses recorded groups before filtering and keeps reviews free of editing guidance', () => {
  const { session, empty, levels, sparse, spring } = profileFixtures;
  expect(evolutionGuidance('live', session)).toBe('profile.trackForEvolution');
  expect(evolutionGuidance('live', empty)).toBeUndefined();
  expect(evolutionGuidance('live', levels)).toBe('profile.addSecondInfusion');
  expect(evolutionGuidance('live', { ...sparse, groups: [sparse.groups[1]] })).toBe(
    'profile.addSecondInfusion',
  );
  expect(evolutionGuidance('live', sparse)).toBeUndefined();
  expect(evolutionGuidance('live', spring)).toBeUndefined();
  expect(evolutionGuidance('review', session)).toBeUndefined();
  expect(evolutionGuidance('review', levels)).toBeUndefined();
});
