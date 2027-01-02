/// <reference types="vite/client" />
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';

import copy from '@/design-system/assets/maintenance/copy.json';
import html from '@/design-system/assets/maintenance/page.html?raw';
import css from '@/design-system/assets/maintenance/page.module.css?raw';
import tokens from '@/design-system/tokens/tokens.css?raw';
import { languageFor } from '@/shared/i18n/format';
import styles from '@stories/Maintenance/preview.module.css';

function Maintenance({ waiting }: { waiting: boolean }) {
  const { i18n } = useTranslation();
  const text = copy[languageFor(i18n.language).key];
  const values = { ...text, waiting: waiting ? text.waiting : '', css: tokens + css };
  const page = html.replace(/\{([a-z]+)\}/g, (_, key: keyof typeof values) => values[key]);
  return <iframe className={styles.page} title={text.cup} srcDoc={page} />;
}

const meta = {
  title: 'Pages/Maintenance',
  component: Maintenance,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Maintenance>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TeaBreak: Story = { args: { waiting: false } };
export const StillUpdating: Story = { args: { waiting: true } };
