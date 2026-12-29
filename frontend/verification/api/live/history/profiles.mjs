import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { compose } from '#verification/api/stack.mjs';
import { followTimeline } from '@/features/history/services/controls';
import { prepareTimeline } from '@/features/history/models/profiles';
import { readTimelineV2 } from '@/features/history/services/resources/timeline';
import { navigate } from '@/shared/http';

function leaves(node) {
  return node.children ? node.children.flatMap(leaves) : [node.id];
}

export function checkProfile(page, detail) {
  const row = page.results.find((item) => item.id === detail.id);
  const { wheel, groups } = detail;
  assert.equal(row.profile.publication_id, wheel.id);
  assert.deepEqual(
    row.profile.groups,
    groups.map(({ number, picks, intensities }) => ({
      ...(number !== undefined && { number }),
      picks,
      ...(intensities && { intensities }),
    })),
  );
  const face = page.profile_faces.find((item) => item.publication_id === wheel.id);
  assert.deepEqual(face.edition, wheel.edition);
  assert.equal(face.revision, wheel.revision);
  assert.deepEqual(
    face.drawing.slots.map((slot) => slot.id),
    leaves(wheel.root),
  );
  assert.ok(!('root' in face) && !('notes' in row));
}

// Model two historical states that today's submission form cannot create.
// The compose helper accepts only a disposable verification project.
async function extras(project, tasting, drafts, remove = false) {
  const setup = `
from tea.features.tastings.models import Tasting, ObservationGroup, Pick
from tea.features.wheels.models import WheelVersion
from django.db import transaction
drafts = ${JSON.stringify(drafts)}
with transaction.atomic():
    source = Tasting.objects.get(pk=${tasting})
    if ${remove ? 'True' : 'False'}:
        rows = Tasting.objects.filter(owner=source.owner, draft_id__in=drafts)
        # The immutable wheel is discarded with the verification database.
        rows.delete()
    else:
        def add(draft, version):
            return Tasting.objects.create(owner=source.owner, tea=source.tea, wheel=version, draft_id=draft,
                tracking=True, started_at=source.started_at, fingerprint='fixture')
        saved = add(drafts[0],source.wheel)
        node = source.groups.first().picks.first().node_id
        for key, level in [(1,2),(3,5),(4,None)]:
            group = ObservationGroup.objects.create(tasting=saved,key=key)
            Pick.objects.create(group=group,node_id=node,intensity=level)
        ObservationGroup.objects.create(tasting=saved,key=8)
        absent = WheelVersion.objects.create(legacy_root={'color':'white','children':[]})
        ObservationGroup.objects.create(tasting=add(drafts[1],absent),key=1)
`;
  await compose(project, ['exec', '-T', 'api', 'python', 'manage.py', 'shell', '-c', setup]);
}

async function pair(call, name, filters) {
  const query = '?' + new URLSearchParams(filters);
  const page = await call('profile' + name, { query, service: () => readTimelineV2(filters) });
  const doc = await call('vendor-profile' + name, {
    query,
    service: () => followTimeline(filters),
  });
  assert.deepEqual(doc.data, page);

  for (const { id } of page.results) {
    assert.equal(doc._items[id]._links.review.href, '/api/v2/tastings/' + id + '/');
  }

  return prepareTimeline(page);
}

export async function checkProfiles(project, call, saved, untracked) {
  const drafts = [randomUUID(), randomUUID()];
  await call('vendor-profileSession', { service: () => navigate('v2_session') });
  await extras(project, saved.id, drafts);
  try {
    const { results } = await pair(call, 'Mixed', { name: 'Updated', page: 1 });
    assert.equal(results.length, 4);
    const tracked = results.find((item) => item.id === saved.id);
    const repeated = results.find((item) => item.profile.groups.length === 4);
    const loose = results.find((item) => item.id === untracked.tasting);
    assert.ok(tracked.profile.tree);
    assert.equal(tracked.profile.tree, repeated.profile.tree);
    assert.notEqual(tracked.wheel.id, loose.wheel.id);
    assert.equal(loose.profile.groups[0].number, undefined);
    assert.equal(loose.profile.groups[0].intensities[untracked.node], 3);
    const groups = repeated.profile.groups;
    assert.deepEqual(
      groups.map((g) => g.number),
      [1, 3, 4, 8],
    );
    assert.deepEqual(
      groups.map((g) => g.intensities?.[g.picks[0]]),
      [2, 5, undefined, undefined],
    );
    assert.deepEqual(groups[3].picks, []);
    assert.equal(results.filter((item) => item.profile.tree === null).length, 1);
    const empty = await pair(call, 'Empty', { name: 'NoSuchHistoryTea', page: 1 });
    assert.equal(empty.total, 0);
  } finally {
    await extras(project, saved.id, drafts, true);
  }
}
