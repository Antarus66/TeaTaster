import { useState, type ChangeEvent } from 'react';
import { Button, FormField, PaperDialog, Select, Text } from '@/design-system';
import { choices, useLabels, type Choice } from '@stories/WheelPickerPrototype/catalog';
import s from '@stories/WheelPickerPrototype/Study.module.css';

type PickerProps = { choice: Choice; standard: Choice; choose: (key: Choice) => void };

function WheelSelect({ choice, standard, choose }: PickerProps) {
  const { t, labels, names } = useLabels();
  function change(event: ChangeEvent<HTMLSelectElement>) {
    const next = choices.find((key) => key === event.target.value);

    if (next) choose(next);
  }
  const options = choices.map((key) => (
    <option key={key} value={key}>
      {names[key]} · {t('styleGallery.included')}
      {key === standard && ' · ' + labels.standard}
    </option>
  ));
  return (
    <FormField label={labels.wheel}>
      <Select value={choice} onChange={change}>
        {options}
      </Select>
    </FormField>
  );
}

export function Administrator({
  standard,
  setStandard,
}: {
  standard: Choice;
  setStandard: (choice: Choice) => void;
}) {
  const { t, labels, names } = useLabels();
  const [value, setValue] = useState(standard);
  const [open, show] = useState(false);
  function openSettings() {
    setValue(standard);
    show(true);
  }
  const close = () => show(false);
  function save() {
    setStandard(value);
    close();
  }
  return (
    <>
      <Button className={s.admin} data-open="admin" onClick={openSettings} aria-haspopup="dialog">
        {labels.admin}
      </Button>
      <PaperDialog
        open={open}
        onClose={close}
        closeLabel={t('ui.close')}
        title={labels.admin}
        description={labels.applies}
      >
        <div className={s.stack}>
          <Text tone="muted">
            {labels.current} · {names[standard]}
          </Text>
          <WheelSelect choice={value} standard={standard} choose={setValue} />
          <Button variant="primary" data-apply disabled={value === standard} onClick={save}>
            {t('ui.save')}
          </Button>
        </div>
      </PaperDialog>
    </>
  );
}
