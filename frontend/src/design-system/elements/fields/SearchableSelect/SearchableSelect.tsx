import Autocomplete, { type AutocompleteRenderInputParams } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';

type SearchableSelectProps = {
  label: string;
  options: readonly string[];
  value: string;
  emptyLabel: string;
  onChange: (value: string) => void;
};

export function SearchableSelect({
  label,
  options,
  value,
  emptyLabel,
  onChange,
}: SearchableSelectProps) {
  const { t } = useTranslation();
  function select(_: unknown, selected: string | null) {
    onChange(selected ?? '');
  }
  function renderInput(params: AutocompleteRenderInputParams) {
    return (
      <TextField
        {...params}
        placeholder={label}
        inputProps={{ ...params.inputProps, 'aria-label': label }}
      />
    );
  }
  return (
    <Autocomplete
      options={options}
      value={value || null}
      onChange={select}
      openOnFocus
      clearOnEscape
      autoHighlight
      size="small"
      clearText={t('searchSelect.clear')}
      openText={t('searchSelect.open')}
      closeText={t('searchSelect.close')}
      noOptionsText={emptyLabel}
      renderInput={renderInput}
    />
  );
}
