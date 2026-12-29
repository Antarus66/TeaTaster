import { createRoot } from 'react-dom/client';
import {
  WheelAvailability,
  type WheelAction,
  type WheelOrder,
  type WheelRow,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';
import { saveOrder } from '@/features/shell/components/WheelAdministration/reorder';
import { TeaThemeProvider } from '@/design-system/theme/theme';
import { restoreLanguage } from '@/shared/i18n';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';

// Only the administrator's CSRF-protected Django document supplies this form.
function mount() {
  const panel = document.getElementById('wheel-controls');
  const data = document.getElementById('wheel-rows');
  const form = document.getElementById('wheel-form');

  if (!(form instanceof HTMLFormElement) || !panel || !data?.textContent) return;

  const choice = form.elements.namedItem('choice');
  const action = form.elements.namedItem('action');

  if (!(choice instanceof HTMLInputElement) || !(action instanceof HTMLInputElement)) return;

  const rows: WheelRow[] = JSON.parse(data.textContent);
  const submit = (id: string, intent: WheelAction) => {
    choice.value = id;
    action.value = intent;
    form.requestSubmit();
  };

  const reorder = (move: WheelOrder) => saveOrder(form, move);
  const conflict = new URLSearchParams(location.search).get('order') === 'conflict';

  if (conflict) history.replaceState(null, '', location.pathname);

  function refresh(stale: boolean) {
    if (stale) location.replace(location.pathname + '?order=conflict');
    else location.reload();
  }
  restoreLanguage();
  createRoot(panel).render(
    <TeaThemeProvider>
      <WheelAvailability
        rows={rows}
        onChange={submit}
        conflict={conflict}
        onRefresh={refresh}
        onReorder={reorder}
        back={panel.dataset.back}
        error={panel.dataset.error === 'true'}
      />
    </TeaThemeProvider>,
  );
}

mount();
