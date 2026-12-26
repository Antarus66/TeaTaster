import type { paths } from '@/shared/types/schema';

type SessionRead = paths['/api/v1/session/']['get'];
export type Session = SessionRead['responses'][200]['content']['application/json'];
export type User = NonNullable<Session['user']>;
