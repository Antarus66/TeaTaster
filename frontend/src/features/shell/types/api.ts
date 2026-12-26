import type { paths } from '@/shared/types/schema';

type CurrentWheel = paths['/api/v1/wheels/current/']['get'];
export type CurrentWheelResponse = CurrentWheel['responses'][200]['content']['application/json'];
