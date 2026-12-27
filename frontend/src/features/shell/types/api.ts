import type { paths } from '@/shared/types/schema';

type CurrentWheel = paths['/api/v1/wheels/current/']['get'];
export type CurrentWheelResponse = CurrentWheel['responses'][200]['content']['application/json'];

type CurrentWheelV2 = paths['/api/v2/wheels/current/']['get'];
export type CurrentWheelEnvelope =
  CurrentWheelV2['responses'][200]['content']['application/vnd.tea-taster+json'];
export type CurrentWheelV2Response =
  CurrentWheelV2['responses'][200]['content']['application/json'];
