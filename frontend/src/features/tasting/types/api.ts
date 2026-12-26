import type { paths } from '@/shared/types/schema';

type CurrentWheel = paths['/api/v1/wheels/current/']['get'];
type PinnedWheel = paths['/api/v1/wheels/{id}/']['get'];
export type CurrentWheelResponse = CurrentWheel['responses'][200]['content']['application/json'];
export type PinnedWheelResponse = PinnedWheel['responses'][200]['content']['application/json'];
export type PinnedWheelId = PinnedWheel['parameters']['path']['id'];

type CurrentWheelV2 = paths['/api/v2/wheels/current/']['get'];
type PinnedWheelV2 = paths['/api/v2/wheels/{id}/']['get'];
export type CurrentWheelV2Response =
  CurrentWheelV2['responses'][200]['content']['application/json'];
export type PinnedWheelV2Response = PinnedWheelV2['responses'][200]['content']['application/json'];
export type PinnedWheelV2Id = PinnedWheelV2['parameters']['path']['id'];

type Teas = paths['/api/v1/teas/']['get'];
type TeaTypes = paths['/api/v1/tea-types/']['get'];
export type TeaPageResponse = Teas['responses'][200]['content']['application/json'];
export type TeaOption = TeaPageResponse['results'][number];
export type TeaTypesResponse = TeaTypes['responses'][200]['content']['application/json'];

type Session = paths['/api/v1/session/']['get'];
type Save = paths['/api/v1/tastings/']['post'];
export type SessionResponse = Session['responses'][200]['content']['application/json'];
export type SaveBody = Save['requestBody']['content']['application/json'];
export type ReceiptResponse = Save['responses'][200 | 201]['content']['application/json'];
