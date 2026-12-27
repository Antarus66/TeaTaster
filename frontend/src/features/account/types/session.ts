import type { paths } from '@/shared/types/schema';

type SessionRead = paths['/api/v1/session/']['get'];
export type Session = SessionRead['responses'][200]['content']['application/json'];
type Current = paths['/api/v2/session/']['get'];
export type Discovery = Current['responses'][200]['content']['application/vnd.tea-taster+json'];

export type User = NonNullable<Session['user']>;
