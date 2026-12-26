import type { paths } from '@/shared/types/schema';

type SessionRead = paths['/api/v2/session/']['get'];
export type SessionResponseV2 = SessionRead['responses'][200]['content']['application/json'];
