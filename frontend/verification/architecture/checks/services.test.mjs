import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import ts from 'typescript';

import { schema } from '#verification/architecture/policy.mjs';
import { checkServices } from '#verification/architecture/graph/services.mjs';

const root = 'src/features/history/';
const service = root + 'services/load.ts';

function compile(sources) {
  const { options } = ts.getParsedCommandLineOfConfigFile(resolve('tsconfig.json'), {}, ts.sys);
  options.types = [];
  const host = ts.createCompilerHost(options);
  const files = new Map(Object.entries(sources).map(([file, text]) => [resolve(file), text]));
  const exists = host.fileExists;
  const read = host.readFile;
  host.fileExists = (file) => files.has(resolve(file)) || exists(file);
  host.readFile = (file) => files.get(resolve(file)) ?? read(file);
  return ts.createProgram([...files.keys()], options, host);
}

const aliases = `
import type {paths} from '@/shared/types/schema';
type Read = paths['/api/v1/tastings/']['get'];
export type HistoryResponse = Read['responses'][200]['content']['application/json'];
export type Duplicate = HistoryResponse;
export type Save = paths['/api/v1/tastings/']['post']['responses'][200 | 201]['content']['application/json'];
export type Copy = {id:number; draft_id:string};
export type Grant = paths['/api/v1/tastings/{id}/share/']['delete']['responses'][200]['content']['application/json'];
export type Page = paths['/api/v1/teas/']['get']['responses'][200]['content']['application/json'];
export type Wrong = paths['/api/v1/teas/']['get']['responses'][400]['content']['application/json'];
`;
const imports = `
import { api as load, sendRequest } from '@/shared/http';
import type {HistoryResponse,Duplicate,Save,Copy,Grant,Page,Wrong} from '@/features/history/types/api';
`;

function inspect(code, extra = {}) {
  const program = compile({
    'src/shared/http/client.ts': `
      export declare function api<T>(url:string, body?:unknown, method?:string, options?:{version:'v1'|'v2'}):Promise<T>;
      export declare function sendRequest(url:string, body?:unknown):Promise<void>;
    `,
    'src/shared/http/index.ts': "export * from '@/shared/http/client';",
    [root + 'types/api.ts']: aliases,
    [service]: imports + code,
    ...extra,
  });
  const errors = program.getSemanticDiagnostics().map((issue) => issue.messageText);
  expect(errors).toEqual([]);
  const issues = [];
  checkServices(program, (...args) => issues.push(args));
  return issues;
}

test('direct, renamed and injected readers, returned functions, workflows and page callbacks', () => {
  const valid = `
    function get():Promise<HistoryResponse> {return load<HistoryResponse>('tastings/')}
    const grant = () => ():Promise<Grant> => load<Grant>('share/');
    function send(request:typeof load):Promise<Save> {return request<Save>('tastings/', {})}
    function page(path:string):Promise<Page>{return load<Page>(path)}
    async function combine(){return Promise.all([get(), send(load)])}
    function logout():Promise<void>{return sendRequest('logout/',{})}
    declare function unrelated<T>(x:T):T;
    const mock = <T>(x:T) => unrelated<T>(x);
    const obj = mock<{id: number}>({id: 1});
  `;
  expect(inspect(valid)).toEqual([]);
});

test('wheel aliases must match the selected version, successful JSON media and reader declaration', () => {
  // Compile against a hypothetical inventory so the rule runs before enabling v2.
  // Unsupported paths and problem media on 200 are deliberately invalid controls.
  const contracts = `
    type Wheel = {id:number};
    type Read = {get:{responses:{
      200:{content:{'application/json':Wheel; 'application/problem+json':Wheel}};
      404:{content:{'application/problem+json':Wheel}};
    }}};
    export interface paths {
      '/api/v1/wheels/current/': Read;
      '/api/v2/wheels/current/': Read;
      '/api/v2/wheels/{id}/': Read;
      '/api/v20/wheels/current/': Read;
    }
  `;
  const types = `
    import type {paths} from '@/shared/types/schema';
    type Current = paths['/api/v2/wheels/current/']['get']['responses'];
    export type First = paths['/api/v1/wheels/current/']['get']['responses'][200]['content']['application/json'];
    export type Second = Current[200]['content']['application/json'];
    export type Pinned = paths['/api/v2/wheels/{id}/']['get']['responses'][200]['content']['application/json'];
    export type Unknown = paths['/api/v20/wheels/current/']['get']['responses'][200]['content']['application/json'];
    export type WrongMedia = Current[200]['content']['application/problem+json'];
    export type Problem = Current[404]['content']['application/problem+json'];
    export type Copy = {id:number};
  `;
  const valid = `
    import { api, api as load } from '@/shared/http';
    import type {First,Second,Pinned,Unknown,WrongMedia,Problem,Copy} from '@/features/history/types/api';
    function current():Promise<First>{return api<First>('wheels/current/')}
    function explicit():Promise<First>{return load<First>('wheels/current/',undefined,'GET',{version:'v1'})}
    const read = () => ():Promise<Second> => load<Second>('wheels/current/',undefined,'GET',{version:'v2'});
    function pinned(request:typeof api):Promise<Pinned>{return request<Pinned>('wheels/1/',undefined,'GET',{version:'v2'})}
    function page(path:string):Promise<Pinned>{return api<Pinned>(path,undefined,'GET',{version:'v2'})}
  `;
  const invalid = [
    "function unknown():Promise<Unknown>{return api<Unknown>('wheels/current/',undefined,'GET',{version:'v2'})}",
    "function copy():Promise<Copy>{return load<Copy>('wheels/current/',undefined,'GET',{version:'v2'})}",
    "function mismatch(request:typeof api):Promise<Pinned>{return request<Second>('wheels/1/',undefined,'GET',{version:'v2'})}",
    "function media():Promise<WrongMedia>{return api<WrongMedia>('wheels/current/',undefined,'GET',{version:'v2'})}",
    "function error():Promise<Problem>{return api<Problem>('wheels/current/',undefined,'GET',{version:'v2'})}",
    "function omitted():Promise<Second>{return api<Second>('wheels/current/')}",
    "function crossed():Promise<First>{return api<First>('wheels/current/',undefined,'GET',{version:'v2'})}",
  ];
  const issues = inspect('', {
    [schema]: contracts,
    [root + 'types/api.ts']: types,
    [service]: valid + invalid.join('\n'),
  });
  expect(issues.map(([, , line]) => line)).toEqual(
    invalid.map((_, index) => valid.split('\n').length + index),
  );
});

test('rejects inline types, explicit any, inferred output and structurally identical copies', () => {
  const bad = [
    "function direct(){return load<HistoryResponse>('tastings/')}",
    "function mismatch():Promise<Duplicate>{return load<HistoryResponse>('tastings/')}",
    "function copy():Promise<Copy>{return load<Copy>('tastings/')}",
    "function erased():Promise<Save>{return load<any>('tastings/')}",
    "function inline():Promise<Save>{return load<{id:number;draft_id:string}>('tastings/')}",
    "function status():Promise<Wrong>{return load<Wrong>('teas/')}",
    "function logout(){return sendRequest('logout/',{})}",
    "function inferred():Promise<Save>{return load('tastings/')}",
    "function session({request}:{request:typeof load}){return request<{user:{id:string}|null}>('session/')}",
    "function save(request:typeof load){return request<{draft_id:string;id:number}>('tastings/',{})}",
    "function injected(request:typeof load){return request<any>('tastings/')}",
  ];
  const issues = inspect(bad.join('\n'));
  expect(issues).toHaveLength(bad.length);

  for (const [index, [rule, file, line, message]] of issues.entries()) {
    expect([rule, file, line]).toEqual(['API', service, index + imports.split('\n').length]);
    expect(message).toContain(index === 6 ? 'Promise<void>' : root + 'types/');
  }
});

test('an annotation in a hook or component does not move the request to a service', () => {
  const code =
    imports + "function read():Promise<HistoryResponse>{return load<HistoryResponse>('tastings/')}";
  const issues = inspect('', {
    [root + 'hooks/useHistory.ts']: code,
    [root + 'components/View.tsx']: code,
    [root + 'services/api.test.ts']: code,
  });
  expect(issues).toHaveLength(2);
  expect(issues.every((issue) => issue[3].includes(root + 'services/'))).toBe(true);
});

test('compile the local skill examples and independently check each invalid use of the pair', () => {
  const skill = readFileSync('../.agents/skills/tea-taster-api-types/SKILL.md', 'utf8');
  const blocks = Array.from(skill.matchAll(/```ts\n([\s\S]+?)\n```/g), (match) => match[1]);
  expect(blocks).toHaveLength(3);
  const positive = `
    import type {paths, components} from '@/shared/types/schema';
    import type {GrantManager} from '@/features/sharing/types/api';
    declare const grant: GrantManager;
    grant('POST', '"current"');
    grant('PATCH', '"current"', false);
    type Read = paths['/api/v1/tastings/']['get'];
    type Share = paths['/api/v1/tastings/{id}/share/']['patch'];
    type Body = Share['requestBody']['content']['application/json'];
    type Headers = Pick<Required<Share['parameters']['header']>, 'If-Match'>;
    type Page = paths['/api/v1/teas/']['get']['responses'][200]['content']['application/json'];
    type Teas = paths['/api/v1/tea-types/']['get']['responses'][200]['content']['application/json'];
    const query: Read['parameters']['query'] = {page: 1};
    const headers: Headers = {'If-Match':'"synthetic"'};
    const body: Body = {include_notes:false};
    const session: components['schemas']['Session'] = {user:null,csrf:'test'};
    const page: Page = {next:null,results:[]};
    const list: Teas = [];
  `;
  const negative = [
    "type Missing = paths['/api/v1/absent/'];",
    "type WrongMethod = paths['/api/v1/session/']['post']['responses'];",
    "const consent: Body = {include_notes:'no'};",
    "const bad: Read['parameters']['query'] = {rating:'1'};",
    'const missingHeader: Headers = {};',
    'const missingConsent: Body = {};',
    "grant('POST');",
    "grant('DELETE');",
    "grant('PATCH', 'tag');",
    "grant('PATCH', 'tag', 'false');",
    "type Status = Read['responses'][201];",
    'const rows: Teas = page;',
    "type Empty = paths['/api/v1/logout/']['post']['responses'][204]['content']['application/json'];",
    "const guest: components['schemas']['Session'] = {csrf:'test'};",
  ];
  const input = positive + negative.join('\n');
  const program = compile({
    [root + 'types/history.types.ts']: blocks[0],
    [service]: blocks[1],
    [root + 'types/save.ts']: blocks[2],
    'src/shared/http/index.ts': 'export declare function api<T>(path:string):Promise<T>;',
    'contracts.ts': input,
  });
  expect(program.getSourceFile(schema)).toBeDefined();
  const lines = program.getSemanticDiagnostics().map(({ file, start }) => {
    expect(file.fileName).toBe(resolve('contracts.ts'));
    return file.getLineAndCharacterOfPosition(start).line;
  });
  expect(lines).toEqual(negative.map((_, index) => positive.split('\n').length - 1 + index));
});
