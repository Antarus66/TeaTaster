import { createRoot } from 'react-dom/client';
import { Administration } from '@/features/shell/components/WheelAdministration/Administration';
import { readDocument } from '@/features/shell/components/WheelAdministration/document';
import { TeaThemeProvider } from '@/design-system/theme/theme';
import { restoreLanguage } from '@/shared/i18n';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';

function mount() {
  const panel = document.getElementById('wheel-controls');
  const form = document.getElementById('wheel-form');

  if (!(form instanceof HTMLFormElement) || !panel) return;

  restoreLanguage();
  const initial = readDocument(document);
  createRoot(panel).render(
    <TeaThemeProvider>
      <Administration form={form} initial={initial} back={panel.dataset.back} />
    </TeaThemeProvider>,
  );
}
mount();
