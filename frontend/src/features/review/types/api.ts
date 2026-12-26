import type { paths } from '@/shared/types/schema';

type Tasting = paths['/api/v1/tastings/{id}/'];
type Trash = paths['/api/v1/tastings/{id}/trash/']['post'];

export type DetailId = Tasting['get']['parameters']['path']['id'];
export type DetailResponse = Tasting['get']['responses'][200]['content']['application/json'];

export type CorrectionId = Tasting['patch']['parameters']['path']['id'];
export type CorrectionBody = NonNullable<
  Tasting['patch']['requestBody']
>['content']['application/json'];
export type CorrectionResponse = Tasting['patch']['responses'][200]['content']['application/json'];

export type TrashId = Trash['parameters']['path']['id'];
