import type { paths } from '@/shared/types/schema';

type Tasting = paths['/api/v2/tastings/{id}/'];
type State = paths['/api/v2/tastings/{id}/state/'];

export type DetailId = Tasting['get']['parameters']['path']['id'];
export type DetailResponse = Tasting['get']['responses'][200]['content']['application/json'];

export type CorrectionId = Tasting['patch']['parameters']['path']['id'];
export type CorrectionTag = Tasting['patch']['parameters']['header']['If-Match'];
export type CorrectionBody = Tasting['patch']['requestBody']['content']['application/json'];
export type CorrectionResponse = Tasting['patch']['responses'][200]['content']['application/json'];

export type StateId = State['get']['parameters']['path']['id'];
export type StateResponse = State['get']['responses'][200]['content']['application/json'];

export type SetStateId = State['patch']['parameters']['path']['id'];
export type StateTag = State['patch']['parameters']['header']['If-Match'];
export type StateBody = State['patch']['requestBody']['content']['application/json'];
export type SetStateResponse = State['patch']['responses'][200]['content']['application/json'];
