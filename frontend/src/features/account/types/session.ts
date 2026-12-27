import type { paths } from '@/shared/types/schema';

export type Session = Discovery['data'];
export type FeatureFlag = keyof NonNullable<Session['feature_flags']>;
type Current = paths['/api/v2/session/']['get'];
export type Discovery = Current['responses'][200]['content']['application/vnd.tea-taster+json'];

export type User = NonNullable<Session['user']>;
