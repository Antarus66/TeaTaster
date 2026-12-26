import { useTranslation } from 'react-i18next';

import { Button, FormField, Select } from '@/design-system';
import { TeaForm } from '@/design-system/organisms/TeaForm/TeaForm';
import type { Draft } from '@/features/tasting/models/draft';
import { empty } from '@/features/tasting/models/inlineTea';
import type { Details } from '@/shared/types/tea';

import { useDraft } from '@/features/tasting/hooks/useDraft';
import type { useTeaOptions } from '@/features/tasting/hooks/useTeaOptions';

type TeaPickerProps = {
  options: ReturnType<typeof useTeaOptions>;
  draft: Draft;
  unavailable: boolean;
  creating: boolean;
  setCreating: (value: boolean) => void;
  missing: boolean;
  clearMissingTea: () => void;
  retryTeaOptions: () => void;
};

export function TeaPicker({
  options,
  draft,
  unavailable,
  creating,
  setCreating,
  missing,
  clearMissingTea,
  retryTeaOptions,
}: TeaPickerProps) {
  const { t } = useTranslation();
  const { edit } = useDraft();
  const { teas, types, loaded, failed } = options;
  const invalid = missing || unavailable;
  const showSavedPlaceholder = draft.tea && (!loaded || unavailable);

  const toggleCreate = () => {
    clearMissingTea();
    setCreating(!creating);
    void edit((d) => ({
      ...d,
      tea: undefined,
      inline: creating ? undefined : d.inline || empty,
    }));
  };

  const selectTea = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tea = Number(e.target.value) || undefined;
    clearMissingTea();
    setCreating(false);
    void edit((d) => ({
      ...d,
      tea,
      inline: tea ? d.inline : undefined,
    }));
  };

  const teaOptions = teas.map((v) => (
    <option key={v.id} value={v.id}>
      {[v.name, v.type_name, v.producer, v.year].filter(Boolean).join(' · ')}
    </option>
  ));

  const changeInlineTea = (inline: Details) => void edit((d) => ({ ...d, inline }));

  return (
    <div>
      <FormField
        label={t('ui.tea')}
        action={
          <Button
            type="button"
            className="quiet"
            variant="quiet"
            aria-expanded={creating}
            onClick={toggleCreate}
          >
            {t(creating ? 'ui.cancel' : 'ui.newTea')}
          </Button>
        }
      >
        <Select
          density="compact"
          id="tea-choice"
          disabled={!loaded}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'tea-error' : undefined}
          value={draft.tea || ''}
          onChange={selectTea}
        >
          <option value="">{t('ui.selectTea')}</option>
          {showSavedPlaceholder && (
            <option disabled value={draft.tea}>
              #{draft.tea} · {t(loaded ? 'ui.archived' : 'ui.loading')}
            </option>
          )}
          {teaOptions}
        </Select>
      </FormField>
      {invalid && (
        <div id="tea-error" role="alert">
          {t(unavailable ? 'ui.chooseAnother' : 'ui.chooseTea')}
        </div>
      )}
      {failed && (
        <div role="alert">
          {t('ui.fetchError')}{' '}
          <Button type="button" className="btn" onClick={retryTeaOptions}>
            {t('ui.retry')}
          </Button>
        </div>
      )}
      {creating && (
        <TeaForm
          density="compact"
          types={types}
          value={draft.inline || empty}
          change={changeInlineTea}
        />
      )}
    </div>
  );
}
