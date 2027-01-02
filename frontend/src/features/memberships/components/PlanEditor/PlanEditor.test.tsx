import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import '@/shared/i18n';
import { PlanEditor } from '@/features/memberships/components/PlanEditor/PlanEditor';
import type { MembershipAdministrationApi } from '@/features/memberships/types/administration.types';

afterEach(cleanup);
test('creates a plan with no benefits until matrix configuration', async () => {
  const createPlan = vi.fn().mockResolvedValue(undefined);
  const refreshed = vi.fn();
  const api = { createPlan } as unknown as MembershipAdministrationApi;
  render(<PlanEditor api={api} plans={[]} refreshed={refreshed} />);
  fireEvent.change(screen.getByLabelText('Plan key'), { target: { value: 'friends' } });
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Friends' } });
  fireEvent.change(screen.getByLabelText('Priority'), { target: { value: '30' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() =>
    expect(createPlan).toHaveBeenCalledWith({
      key: 'friends',
      name: 'Friends',
      priority: 30,
      is_active: true,
      benefits: [],
    }),
  );
  expect(refreshed).toHaveBeenCalledOnce();
});
