import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import ProfileWorkspace, {
  ProfileHeaderScope,
  ProfileHeaderSlot,
  useRequestFullWheel,
} from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { Layout } from '@/features/shell';
import { Button, Input } from '@/design-system';
import '@/shared/i18n';
import type { PanelProps, SceneProps } from '@/shared/types/profile';
import { profileFixtures } from '@stories/profile/profileFixtures';

vi.mock('next/router', () => ({ useRouter: () => ({ pathname: '/' }) }));

afterEach(cleanup);

function Form() {
  const recover = useRequestFullWheel();

  return (
    <form>
      <Input aria-label="Notes" />
      <Button onClick={recover}>Recover</Button>
    </form>
  );
}

function setup() {
  const onCurrent = vi.fn();
  const Scene = vi.fn(({ state }: SceneProps) =>
    state.view === 'wheel' ? null : <span>Projection</span>,
  );
  const page = (identity: string, data = profileFixtures.spring) => {
    const TestPanel = ({ dispatch }: PanelProps) => {
      const selectGroup = () =>
        dispatch({ type: 'select', selection: { kind: 'group', number: 6 } });

      return <Button onClick={selectGroup}>Select six</Button>;
    };

    const renderContent = (active: boolean) => (
      <>
        <Form />
        {active && <Button>Editor</Button>}
      </>
    );

    return (
      <ProfileHeaderScope>
        <header>
          <ProfileHeaderSlot />
        </header>
        <ProfileWorkspace
          mode="live"
          pending={false}
          onCurrent={onCurrent}
          identity={identity}
          title="Spring Mist"
          data={data}
          Scene={Scene}
          Panel={TestPanel}
        >
          {renderContent}
        </ProfileWorkspace>
      </ProfileHeaderScope>
    );
  };
  const { rerender } = render(page('one'));

  return {
    onCurrent,
    replace: (id: string, data = profileFixtures.spring) => rerender(page(id, data)),
    settle: () => act(() => Scene.mock.calls.at(-1)?.[0].onRest?.('wheel')),
  };
}

it('does not expose tasting tabs on ordinary pages', () => {
  render(
    <Layout>
      <main>History</main>
    </Layout>,
  );
  expect(screen.queryByRole('tablist')).toBeNull();
  expect(screen.getByText('Tea Wheel')).toBeTruthy();
});

it('cancels the editor at once and only remounts it after the scene has settled', () => {
  const { onCurrent, settle } = setup();
  const notes = screen.getByLabelText('Notes');
  fireEvent.change(notes, { target: { value: 'Jasmine' } });
  fireEvent.click(screen.getByRole('tab', { name: 'Taste evolution 3D' }));
  expect(screen.queryByText('Editor')).toBeNull();
  expect(notes.closest('[inert]')).toBeTruthy();
  fireEvent.click(screen.getByText('Select six'));
  fireEvent.click(screen.getByRole('tab', { name: 'Full wheel' }));
  expect(onCurrent).toHaveBeenCalledExactlyOnceWith(6);
  expect(screen.queryByText('Editor')).toBeNull();
  expect(screen.queryByText('Select six')).toBeNull();
  settle();
  expect(screen.getByText('Editor')).toBeTruthy();
  expect(screen.getByDisplayValue('Jasmine')).toBe(notes);
  expect(notes.closest('[inert]')).toBeNull();
});

it('returns from a rejected save without changing the editable infusion', () => {
  const { onCurrent, settle } = setup();
  const request = screen.getByText('Recover');
  fireEvent.click(screen.getByRole('tab', { name: 'Taste profile' }));
  fireEvent.click(screen.getByText('Select six'));
  fireEvent.click(request);
  settle();
  expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Full wheel');
  expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }));
  expect(screen.getByRole('textbox')).toBeTruthy();
  expect(onCurrent).not.toHaveBeenCalled();
});

it('removes stale scene and header controls on identity change or a missing wheel', () => {
  const { replace, onCurrent } = setup();
  fireEvent.click(screen.getByRole('tab', { name: 'Taste profile' }));
  fireEvent.click(screen.getByText('Select six'));
  replace('two');
  expect(screen.queryByText('Projection')).toBeNull();
  expect(screen.getByText('Editor')).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: 'Taste evolution 3D' }));
  replace('two', profileFixtures.unavailable);
  expect(screen.queryByRole('tablist')).toBeNull();
  expect(screen.queryByText('Projection')).toBeNull();
  expect(screen.getByRole('textbox')).toBeTruthy();
  expect(onCurrent).not.toHaveBeenCalled();
});

it('limits the gallery to editable drafts and keeps projected artwork when the flag turns off', () => {
  const option = { key: 'lotus', id: 4, name: 'Lotus folio', style: 'lotus', artwork_version: 1 };
  const picker = { options: [option], choose: vi.fn() };
  function Appearance() {
    const { style } = useAppearance();
    return <span data-drawing={style} />;
  }
  const empty = () => null;
  const page = (enabled: boolean, pending = false) => (
    <ProfileHeaderScope access={enabled ? { generation: 1, granted: true } : undefined}>
      <ProfileHeaderSlot />
      <ProfileWorkspace
        mode="live"
        pending={pending}
        onCurrent={vi.fn()}
        identity="draft"
        title="Spring Mist"
        data={profileFixtures.spring}
        edition={option}
        picker={picker}
        Scene={Appearance}
        Panel={empty}
      >
        {empty}
      </ProfileWorkspace>
    </ProfileHeaderScope>
  );
  const { container, rerender } = render(page(true));
  expect(screen.getByRole('button', { name: 'Wheel: Lotus folio' })).toBeTruthy();
  fireEvent.click(screen.getByRole('tab', { name: 'Taste profile' }));
  expect(screen.getByRole('button', { name: 'Wheel: Lotus folio' })).toBeTruthy();

  for (const event of [page(true, true), page(false)]) {
    rerender(event);
    expect(container.querySelector('[data-trigger=gallery]')).toBeNull();
    expect(container.querySelector('[data-drawing=lotus]')).toBeTruthy();
    expect(container.querySelector('[data-view=profile]')).toBeTruthy();
  }
});
