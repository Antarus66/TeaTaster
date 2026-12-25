import { useRouter } from 'next/router';

import { SharedResult } from '@/features/sharing/components/SharedResult/SharedResult';
import { LangControls } from '@/shell';

export default function Shared() {
  const { query } = useRouter();

  return typeof query.token === 'string' ? (
    <SharedResult language={<LangControls />} key={query.token} token={query.token} />
  ) : null;
}
