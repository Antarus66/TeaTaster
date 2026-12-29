import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { layout } from '@/shared/models/wheel';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { minimalTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it.each(['en', 'ua', 'cs'])(
  'uses the pinned %s labels and shared selection and intensity controls',
  async (language) => {
    await i18n.changeLanguage(language);
    const pick = vi.fn();
    const change = vi.fn();
    const { outer, spans } = layout(minimalTree);
    const leaf = outer[0];
    const { container } = render(
      <AppearanceContext.Provider value={{ style: 'minimalist' }}>
        <AromaCircle
          width={800}
          aromaTree={minimalTree}
          selected={[leaf.id]}
          onPick={pick}
          intensity={{ change }}
        />
      </AppearanceContext.Provider>,
    );
    expect(container.querySelectorAll('[data-category]')).toHaveLength(16);
    expect(container.querySelector('[data-category]')?.getAttribute('aria-label')).toBe(
      spans[0].node.label(language),
    );
    const buttons = container.querySelectorAll('[data-ring=outer][role=button]');
    expect(buttons).toHaveLength(144);
    expect(Array.from(buttons, (node) => node.getAttribute('aria-label'))).toEqual(
      outer.map((node) => node.label(language)),
    );
    const selected = buttons[0];
    expect(selected.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(selected, { key: '4' });
    expect(change).toHaveBeenLastCalledWith(leaf.id, 4);
    fireEvent.keyDown(selected, { key: '0' });
    expect(change).toHaveBeenLastCalledWith(leaf.id, undefined);
    expect(pick).not.toHaveBeenCalled();
    fireEvent.keyDown(selected, { key: 'Enter' });
    fireEvent.keyDown(buttons[1], { key: ' ' });
    fireEvent.click(buttons[2]);
    expect(pick.mock.calls.map(([node]) => node.id)).toEqual(
      outer.slice(0, 3).map((node) => node.id),
    );
  },
);
