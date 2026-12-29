import { strict as assert } from 'node:assert';
import { compose } from '#verification/api/stack.mjs';

// Only runs on the disposable strict gateway. A new survivor leaves both published
// Lemon occurrences on the absorbed UUID, even after rebuilding the collections.
const fixture = `
import json
from uuid import uuid4

from tea.features.tastings.queries import descriptor_usage
from tea.features.wheels.models import CatalogNode, FamilyMembership, Placement, SensoryDescriptor
from tea.features.wheels.services.audit import descriptor_inventory
from tea.features.wheels.services.decisions import review_descriptors
from tea.features.wheels.snapshots import build_composition, build_snapshot, named_nodes

lemon = SensoryDescriptor.objects.get(seed="lemon")
survivor = SensoryDescriptor.objects.create(
    standalone=True, en="Lemon (fixture)", ua=lemon.ua, cs=lemon.cs,
    descriptor_type=lemon.descriptor_type,
)
pair = (str(lemon.pk), str(survivor.pk))
report = descriptor_inventory(descriptor_usage, nominations=[pair])
case = next(row for row in report["candidates"] if set(row["ids"]) == set(pair))
decision = {
    "id": str(uuid4()), "outcome": "merge", "approved": True,
    "subjects": case["subjects"], "survivor": pair[1], "reviewer": "Synthetic reviewer",
    "rationale": "Unplaced test copy of the same fruit.",
    "evidence": "Exact seed identity and copied source labels with a test suffix.",
    "supersedes": [], "reserve": [],
}
manifest = {
    "version": report["version"], "source_digest": report["source_digest"],
    "batch_id": str(uuid4()), "decisions": [decision],
}
review_descriptors(manifest, descriptor_usage, actor="Synthetic operator", apply=True)
lemon.refresh_from_db()
links = FamilyMembership.objects.filter(descriptor=survivor, source_descriptor=lemon)
scopes = links.values_list("placement__composition_id", flat=True)
grouped = build_composition(
    Placement.objects.filter(composition_id="TeaWheel").select_related("family", "parent"),
    FamilyMembership.objects.filter(placement__composition_id="TeaWheel")
    .select_related("descriptor", "placement"),
)
reference = build_snapshot(
    CatalogNode.objects.filter(retired=False, standalone=False).order_by("position", "id"),
    omit_empty=True,
)
projected = [
    [
        [node[key] for key in ("id", "en", "ua", "cs")]
        for node in named_nodes(root) if node.get("en") == "Lemon"
    ]
    for root in (grouped, reference)
]
print(json.dumps({
    "original": pair[0], "survivor": pair[1], "canonical": str(lemon.canonical_id),
    "scopes": sorted(filter(None, scopes)), "projected": projected,
}))
`;

export async function reviewLemon(project) {
  const output = await compose(project, [
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    fixture,
  ]);
  const { original, survivor, canonical, scopes, projected } = JSON.parse(
    output.split('\n').at(-1),
  );
  assert.notEqual(survivor, original);
  assert.equal(canonical, survivor);
  assert.deepEqual(scopes, ['TeaRoom', 'TeaWheel']);
  const selection = [[original, 'Lemon', 'Лимон', 'Citron']];
  assert.deepEqual(projected, [selection, selection]);
  return { original, survivor };
}
