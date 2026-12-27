import manifest from '@/shared/models/notices/manifest.json';

export const noticeKinds = ['terms', 'privacy', 'cookies', 'legal'] as const;
export type NoticeKind = (typeof noticeKinds)[number];
export type Notice = Readonly<(typeof manifest.documents)[number]>;
export const preview = manifest.preview;

export function notice(
  kind: NoticeKind,
  locale: string,
  version = manifest.current,
): Notice | undefined {
  return manifest.documents.find(
    (entry) => entry.kind === kind && entry.locale === locale && entry.version === version,
  );
}

export function isNoticeRoute(path: string) {
  return noticeKinds.some((kind) => path === '/' + kind);
}
