import { command, navigate } from '@/shared/http';
import { notice } from '@/shared/models/notices';
import type { Language } from '@/shared/i18n/format';
import { awaitingRegistration } from '@/features/account/services/session';
import type { Discovery } from '@/features/account/types/session';
import type {
  Acceptance,
  Dismissal,
  DocumentChoice,
  TermsAccepted,
  TermsReview,
} from '@/features/account/types/terms';

export async function reviewTerms(from: Discovery, signal?: AbortSignal): Promise<TermsReview> {
  const review = await navigate<TermsReview>('v2_terms', { from, relation: 'terms', signal });
  const { state, receipt } = review.data;

  if ((state === 'registration') !== awaitingRegistration(from)) throw Error('Session changed');

  if (state === 'current' && receipt?.version !== review.data.version) {
    throw Error('Missing current receipt');
  }

  return review;
}

export async function dismissNotice(from: TermsReview): Promise<void> {
  if (from.data.state !== 'notice' || !('dismiss-notice' in from._actions)) {
    throw Error('No informational update to dismiss');
  }

  const body: Dismissal = { version: from.data.version };
  return command('v2_dismiss_notice', { from, relation: 'dismiss-notice', body });
}

export function reviewedDocument(
  review: TermsReview,
  locale: Language,
): DocumentChoice | undefined {
  const { version, documents } = review.data;
  const entry = notice('terms', locale, version);

  if (!entry || !('accept-terms' in review._actions)) return undefined;

  return documents.find(
    (document) =>
      document.locale === locale &&
      document.kind === 'terms' &&
      document.version === version &&
      document.digest === entry.digest &&
      document.path === entry.path,
  );
}

export async function acceptTerms(from: TermsReview, locale: Language): Promise<TermsAccepted> {
  const document = reviewedDocument(from, locale);

  if (!document) throw Error('Terms unavailable');

  const { kind, digest, version } = document;
  const body: Acceptance = { kind, digest, locale, version, accepted: true };
  const saved = await navigate<TermsAccepted>('v2_accept_terms', {
    from,
    relation: 'accept-terms',
    body,
  });
  const { receipt, state } = saved.data;

  if (state !== 'current' || receipt?.version !== version || !receipt.accepted_at) {
    throw Error('Acceptance was not confirmed');
  }

  return saved;
}
