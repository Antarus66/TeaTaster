import type { paths } from '@/shared/types/schema';

export type CurrentWheelResponse = CurrentWheelEnvelope['data'];
type CurrentWheelV2 = paths['/api/v2/wheels/current/']['get'];
export type CurrentWheelEnvelope =
  CurrentWheelV2['responses'][200]['content']['application/vnd.tea-taster+json'];
export type CurrentWheelV2Response =
  CurrentWheelV2['responses'][200]['content']['application/json'];
