import type { paths } from '@/shared/types/schema';

type Tasting = paths['/api/v2/tastings/{id}/'];
type State = paths['/api/v2/tastings/{id}/state/'];

export type DetailEnvelope =
  Tasting['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type CorrectionEnvelope =
  Tasting['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type SetStateEnvelope =
  State['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
