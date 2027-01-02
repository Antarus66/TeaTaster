import { beforeEach, expect, test, vi } from 'vitest';
import { navigate, observedTag } from '@/shared/http';
import { membershipAdministrationApi } from '@/features/memberships/services/administration';

vi.mock('@/shared/http', () => ({ navigate: vi.fn(), observedTag: vi.fn() }));
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(observedTag).mockReturnValue('"v1"');
});
const matrix = {
  data: {
    features: ['premium_wheels'],
    plans: [{ key: 'free', name: 'Free', priority: 0, benefits: [], is_active: true }],
  },
};
const id = '2276aa51-3371-40c4-80e7-3466f7198b1c';
test('matrix saves only from its reviewed representation and validator', async () => {
  vi.mocked(navigate).mockResolvedValue(matrix);
  const api = membershipAdministrationApi();
  const reviewed = await api.readMatrix();
  await expect(
    api.saveMatrix({ plans: [{ key: 'free', benefits: [] }] }, '"old"'),
  ).rejects.toThrow();
  await api.saveMatrix({ plans: [{ key: 'free', benefits: ['premium_wheels'] }] }, reviewed.tag);
  expect(navigate).toHaveBeenLastCalledWith(
    'v2_update_membership_matrix',
    expect.objectContaining({ relation: 'update-matrix', from: matrix }),
  );
});
test('revoke only follows a grant from the last observed page', async () => {
  const page = { data: { results: [{ id }], page: 1, page_size: 50, total: 1 } };
  const detail = { data: { id } };
  vi.mocked(navigate)
    .mockResolvedValueOnce(page)
    .mockResolvedValueOnce(detail)
    .mockResolvedValueOnce(detail);
  const api = membershipAdministrationApi();
  await api.readGrants('', 1);
  await expect(api.revokeGrant('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')).rejects.toThrow();
  await api.revokeGrant(id);
  expect(navigate).toHaveBeenNthCalledWith(2, 'v2_membership_grant', {
    relation: 'grant',
    from: page,
    id,
  });
  expect(navigate).toHaveBeenNthCalledWith(3, 'v2_revoke_membership_grant', {
    relation: 'revoke-grant',
    from: detail,
    id,
  });
});

test('creates a grant from the reviewed page and searches through the offered members link', async () => {
  const page = { data: { results: [], page: 1, page_size: 50, total: 0 } };
  const found = { data: { results: [{ id, name: 'Alex' }], has_more: false } };
  const receipt = { data: { id } };
  vi.mocked(navigate)
    .mockResolvedValueOnce(page)
    .mockResolvedValueOnce(found)
    .mockResolvedValueOnce(receipt);
  const api = membershipAdministrationApi();
  await api.readGrants('', 1);
  expect(await api.searchMembers('Alex')).toEqual(found.data);
  const body = {
    identity: id,
    plan: 'lover',
    starts_at: '2027-01-02T00:00:00Z',
    ends_at: null,
    operation_id: id,
  };
  await api.createGrant(body);
  expect(navigate).toHaveBeenNthCalledWith(2, 'v2_membership_member_search', {
    relation: 'members',
    from: page,
    query: { search: 'Alex' },
  });
  expect(navigate).toHaveBeenNthCalledWith(3, 'v2_create_membership_grant', {
    relation: 'create-grant',
    from: page,
    body,
  });
});
