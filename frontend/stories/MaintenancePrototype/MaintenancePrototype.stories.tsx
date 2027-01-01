import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Heading } from '@/design-system';
import { publicIdentity } from '@/shared/constants';
import { languageFor } from '@/shared/i18n/format';
import { TeaBowl } from '@stories/MaintenancePrototype/TeaBowl';
import styles from '@stories/MaintenancePrototype/preview.module.css';

// Explore only. The button simulates a retry while maintenance is still active.
const copy = {
  en: {
    cup: 'Time for a tea break',
    message: 'We’re updating Tea Wheel to make your next tasting a little smoother.',
    time: 'We expect to be back in about 10 minutes.',
    retry: 'Try again',
    waiting: 'The update is still in progress. Please try again in a few minutes.',
  },
  ua: {
    cup: 'Час на чай',
    message: 'Оновлюємо Tea Wheel, щоб вам було ще зручніше записувати враження від чаю.',
    time: 'Плануємо повернутися приблизно за 10 хвилин.',
    retry: 'Спробувати ще раз',
    waiting: 'Оновлення ще триває. Спробуйте знову за кілька хвилин.',
  },
  cs: {
    cup: 'Čas na šálek čaje',
    message: 'Vylepšujeme Tea Wheel, aby se vám při příští degustaci lépe zapisovaly dojmy.',
    time: 'Zpátky bychom měli být asi za 10 minut.',
    retry: 'Zkusit znovu',
    waiting: 'Aktualizace stále probíhá. Zkuste to prosím za pár minut.',
  },
};

function Maintenance() {
  const { i18n } = useTranslation();
  const text = copy[languageFor(i18n.language).key];
  const [attempts, retry] = useState(0);
  function tryAgain() {
    retry(attempts + 1);
  }
  return (
    <main className={styles.page}>
      <div className={styles.brand}>{publicIdentity.displayName}</div>
      <div className={styles.content}>
        <div className={styles.art}>
          <TeaBowl />
        </div>
        <section>
          <Heading level={1} className={styles.title}>
            {text.cup}
          </Heading>
          <p>{text.message}</p>
          <p className={styles.time}>{text.time}</p>
          <Button className={styles.retry} variant="primary" onClick={tryAgain}>
            {text.retry}
          </Button>
          <div className={styles.status} role="status">
            {attempts > 0 && <span key={attempts}>{text.waiting}</span>}
          </div>
        </section>
      </div>
    </main>
  );
}

const meta = {
  title: 'Pages/Prototypes/Maintenance',
  component: Maintenance,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Maintenance>;
export default meta;
type Story = StoryObj<typeof meta>;
export const B: Story = { name: 'B · Tea break' };
