import type { paths } from '@/shared/types/schema';

type Account = paths['/api/v2/account/'];
type Export = paths['/api/v2/account/export/']['get'];
export type AccountResponse =
  Account['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type ExportResponse = Export['responses'][200]['content']['application/vnd.tea-taster+json'];
export type EraseBody = Account['delete']['requestBody']['content']['application/json'];
