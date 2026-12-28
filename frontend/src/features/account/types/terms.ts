import type { paths } from '@/shared/types/schema';

type Dismiss = paths['/api/v2/account/terms/dismissals/']['post'];
export type Dismissal = Dismiss['requestBody']['content']['application/json'];

type Terms = paths['/api/v2/account/terms/'];
type Review = Terms['get']['responses'][200]['content'];
type Saved = Terms['post']['responses'][200]['content'];

export type TermsReview = Review['application/vnd.tea-taster+json'];
export type ReviewState = TermsReview['data']['state'] | 'waiting' | 'unavailable';
export type TermsAccepted = Saved['application/vnd.tea-taster+json'];
export type Acceptance = Terms['post']['requestBody']['content']['application/json'];
export type DocumentChoice = TermsReview['data']['documents'][number];
