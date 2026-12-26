import type { Summary } from '@/shared/types/tasting';

type Choice = { id: string; en: string; ua: string };

export type TimelineData = {
  total: number;
  aromas: Choice[];
  results: (Summary & { choices: (Choice & { color: string })[] })[];
};
