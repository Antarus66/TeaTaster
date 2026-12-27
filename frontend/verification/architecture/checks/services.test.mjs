import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import ts from 'typescript';

import { schema, validators } from '#verification/architecture/policy.mjs';
import { generatedImport } from '#verification/architecture/graph/generated.mjs';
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
type Read = paths['/api/v2/tastings/']['get'];
export type HistoryResponse = Read['responses'][200]['content']['application/json'];
export type Duplicate = HistoryResponse;
export type Save = paths['/api/v2/tastings/']['post']['responses'][200 | 201]['content']['application/json'];
export type Copy = {id:number; draft_id:string};
export type Grant = paths['/api/v2/tastings/{id}/sharing/']['patch']['responses'][200]['content']['application/json'];
export type Page = paths['/api/v2/teas/']['get']['responses'][200]['content']['application/json'];
export type Wrong = paths['/api/v2/teas/']['get']['responses'][400]['content']['application/problem+json'];
`;
const imports = `
import { api as load, sendRequest } from '@/shared/http';
import type {HistoryResponse,Duplicate,Save,Copy,Grant,Page,Wrong} from '@/features/history/types/api';
`;

function inspect(code, extra = {}) {
  const program = compile({
    'src/shared/http/client.ts': `
      export declare function api<T>(url:string, body?:unknown, method?:string, options?:{version:'v1'|'v2'}):Promise<T>;
      export declare function sendRequest(url:string, body?:unknown,method?:string):Promise<void>;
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
    const grant = () => ():Promise<Grant> => load<Grant>('tastings/1/sharing/',{enabled:true},'PATCH');
    function send(request:typeof load):Promise<Save> {return request<Save>('tastings/', {})}
    function page(path:string):Promise<Page>{return load<Page>(path)}
    async function combine(){return Promise.all([get(), send(load)])}
    function logout():Promise<void>{return sendRequest('session/',undefined,'DELETE')}
    declare function unrelated<T>(x:T):T;
    const mock = <T>(x:T) => unrelated<T>(x);
    const obj = mock<{id: number}>({id: 1});
  `;
  expect(inspect(valid)).toEqual([]);
});

test('wheel aliases must match the selected version, successful JSON media and reader declaration', () => {
  // A stale alias cannot use the retained readiness prefix to revive a product route.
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
    function current():Promise<Second>{return api<Second>('wheels/current/')}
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
    "function retired():Promise<First>{return api<First>('wheels/current/',undefined,'GET',{version:'v1'})}",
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
    "function logout(){return sendRequest('session/',undefined,'DELETE')}",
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
    type Read = paths['/api/v2/tastings/']['get'];
    type Share = paths['/api/v2/tastings/{id}/sharing/']['patch'];
    type Body = Share['requestBody']['content']['application/json'];
    type Headers = Pick<Required<Share['parameters']['header']>, 'If-Match'>;
    type Page = paths['/api/v2/teas/']['get']['responses'][200]['content']['application/json'];
    type Teas = paths['/api/v2/tea-types/']['get']['responses'][200]['content']['application/json'];
    const query: Read['parameters']['query'] = {page: 1};
    const headers: Headers = {'If-Match':'"synthetic"'};
    const body: Body = {include_notes:false};
    const enable: Body = {enabled: true};
    type State = paths['/api/v2/tastings/{id}/state/']['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
    const moved: State['data'] = {state:'trashed'};
    const restored: State['data'] = {state:'active'};
    const session: components['schemas']['Session'] = {user:null,csrf:'test'};
    const page: Page = {next:null,results:[]};
    const list: Teas = [];
  `;
  const negative = [
    "type Missing = paths['/api/v2/absent/'];",
    "type Retired = paths['/api/v1/tastings/']['get'];",
    "type WrongMethod = paths['/api/v2/session/']['post']['responses'];",
    "const consent: Body = {include_notes:'no'};",
    "const bad: Read['parameters']['query'] = {rating:'1'};",
    'const missingHeader: Headers = {};',
    'const missingConsent: Body = {};',
    "const absent: Headers = {'X-Share-Revision':'legacy'};",
    "const mixed: Headers = {'If-Match':'tag','X-Share-Revision':'legacy'};",
    'const wrong: Body = {enabled:1};',
    "const target: State['data'] = {state:'deleted'};",
    "type Status = Read['responses'][201];",
    'const rows: Teas = page;',
    "type Empty = paths['/api/v2/session/']['delete']['responses'][204]['content']['application/json'];",
    "const guest: components['schemas']['Session'] = {csrf:'test'};",
  ];
  const input = positive + negative.join('\n');
  const program = compile({
    [root + 'types/history.types.ts']: blocks[0],
    [service]: blocks[1],
    [root + 'types/save.ts']: blocks[2],
    'src/shared/http/index.ts':
      'export declare function navigate<T>(operation:string,visit:{relation:string,query:object}):Promise<T>;',
    'contracts.ts': input,
  });
  expect(program.getSourceFile(schema)).toBeDefined();
  const lines = program.getSemanticDiagnostics().map(({ file, start }) => {
    expect(file.fileName).toBe(resolve('contracts.ts'));
    return file.getLineAndCharacterOfPosition(start).line;
  });
  expect(lines).toEqual(negative.map((_, index) => positive.split('\n').length - 1 + index));
});

// Mirror generated paths and operation references before enabling negotiation.
// Several operations deliberately return indistinguishable envelopes.
const negotiatedSchema = `
  type Link = {href:string};
  type Action = Link & {
    method:'PATCH'; input:'restore'; type:'application/json';
    values:{state:'active'}; requires:['csrf','if-match']; validator:'self';
  };
  type State = {state:'active'|'trashed'};
  type Envelope = {data:State; _links:{self:Link}; _actions:{restore:Action}};
  type Representation = {content:{
    'application/json':State;
    'application/vnd.tea-taster+json':Envelope;
    'application/other+json':Envelope;
    'application/problem+json':Envelope;
  }};
  type Result = {responses:{200:Representation; 404:Representation}};
  type Empty = {responses:{204:{content?:never}; 403:Representation}};
  export interface paths {
    '/api/v2/tastings/{id}/state/': {get:operations['v2_state']; patch:operations['v2_set_state']};
    '/api/v2/tastings/{id}/': {get:operations['v2_tasting_detail']};
    '/api/v2/tastings/': {post:operations['v2_save_tasting']};
    '/api/v2/session/': {delete:operations['v2_delete_session']};
    '/api/v2/trash/purges/': {post:operations['v2_purge']};
  }
  export interface operations {
    v2_state:Result;
    v2_set_state:Result & {requestBody:{content:{'application/json':State}}};
    v2_tasting_detail:Result;
    v2_save_tasting:{responses:{200:Representation;201:Representation;409:Representation}};
    v2_delete_session:Empty;
    v2_purge:Empty;
  }
`;
const negotiatedTypes = `
  import type {paths} from '@/shared/types/schema';
  type State = paths['/api/v2/tastings/{id}/state/'];
  type Content = State['get']['responses'][200]['content'];
  type Detail = paths['/api/v2/tastings/{id}/']['get'];
  type Save = paths['/api/v2/tastings/']['post']['responses'];
  export type Read = Content['application/vnd.tea-taster+json'];
  export type Duplicate = Read;
  export type Updated = State['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
  export type Other = Detail['responses'][200]['content']['application/vnd.tea-taster+json'];
  export type Receipt = Save[200 | 201]['content']['application/vnd.tea-taster+json'];
  export type Created = Save[201]['content']['application/vnd.tea-taster+json'];
  export type Replay = Save[200]['content']['application/vnd.tea-taster+json'];
  export type Inner = Read['data'];
  export type Plain = Content['application/json'];
  export type Problem = Content['application/problem+json'];
  export type Unsupported = Content['application/other+json'];
  export type ErrorBody = State['get']['responses'][404]['content']['application/vnd.tea-taster+json'];
  export type Input = State['patch']['requestBody']['content']['application/json'];
`;
const negotiatedClient = `
  export declare function api<T>(url:string, body?:unknown, method?:string, options?:{version:'v1'|'v2'}):Promise<T>;
  export declare function navigate<T>(operation:string, control:unknown, body?:unknown):Promise<T>;
  export declare function command(operation:string, control:unknown, body?:unknown):Promise<void>;
`;

test('negotiated readers bind the complete alias to the exact generated operation and statuses', () => {
  const valid = `
    import { api, navigate as follow, command } from '@/shared/http';
    import type {Read,Duplicate,Updated,Other,Receipt,Created,Replay,Inner,Plain,Problem,Unsupported,ErrorBody,Input} from '@/features/history/types/api';
    declare const record:Read;
    const link = record._links.self;
    const restore = record._actions.restore;
    const data:Input = {state:'active'};
    const read = () => ():Promise<Read> => follow<Read>('v2_state',link);
    function write(request:typeof follow):Promise<Updated>{return request<Updated>('v2_set_state',restore,data)}
    function save():Promise<Receipt>{return follow<Receipt>('v2_save_tasting',link)}
    function remove(send:typeof command):Promise<void>{return send('v2_purge',link)}
    const signOut = ():Promise<void> => command('v2_delete_session',link);
    function load():Promise<Plain>{return api<Plain>('tastings/1/state/',undefined,'GET',{version:'v2'})}
    const request = follow;
    const bound = ():Promise<Read> => request<Read>('v2_state',link);
    declare const dynamic:string;
  `;
  const invalid = [
    "function inferred(){return follow<Read>('v2_state',link)}",
    "function untyped():Promise<Read>{return follow('v2_state',link)}",
    "function duplicate():Promise<Duplicate>{return follow<Read>('v2_state',link)}",
    "const returned = () => ():Promise<Inner> => follow<Inner>('v2_state',link);",
    "function injected(request:typeof follow):Promise<Updated>{return request<Updated>('v2_state',link)}",
    "function template():Promise<Other>{return follow<Other>('v2_state',link)}",
    "function ordinary():Promise<Plain>{return follow<Plain>('v2_state',link)}",
    "function plain():Promise<Read>{return api<Read>('tastings/1/state/',undefined,'GET',{version:'v2'})}",
    "function unrelated():Promise<Unsupported>{return follow<Unsupported>('v2_state',link)}",
    "function problem():Promise<Problem>{return follow<Problem>('v2_state',link)}",
    "function error():Promise<ErrorBody>{return request<ErrorBody>('v2_state',link)}",
    "function missingReplay():Promise<Created>{return follow<Created>('v2_save_tasting',link)}",
    "function missingCreated():Promise<Replay>{return follow<Replay>('v2_save_tasting',link)}",
    "function unknown():Promise<Read>{return follow<Read>('v2_missing',link)}",
    'function variable():Promise<Read>{return follow<Read>(dynamic,link)}',
    "function empty():Promise<Read>{return follow<Read>('v2_purge',link)}",
    "function ignored():Promise<void>{return command('v2_state',link)}",
    "function omitted(send:typeof command){return send('v2_delete_session',link)}",
    "function unresolved():Promise<void>{return command('v2_missing',link)}",
  ];
  const issues = inspect('', {
    [schema]: negotiatedSchema,
    'src/shared/http/client.ts': negotiatedClient,
    [root + 'types/api.ts']: negotiatedTypes,
    [service]: valid + invalid.join('\n'),
  });
  expect(issues.map(([, , line]) => line)).toEqual(
    invalid.map((_, index) => valid.split('\n').length + index),
  );
});

test('negotiated compile controls reject missing controls, wrong actions and ordinary data', () => {
  const valid = `
    import type {Read, Input} from '@/features/history/types/api';
    type Restore = Read['_actions']['restore'];
    const link = {href:'/api/v2/tastings/1/state/'};
    const restore:Restore = {...link,method:'PATCH',input:'restore',type:'application/json',values:{state:'active'},requires:['csrf','if-match'],validator:'self'};
    const data:Input = restore.values;
    const value:Read = {data,_links:{self:link},_actions:{restore}};
  `;
  const invalid = [
    'const noLinks:Read = {data,_actions:{restore}};',
    'const noActions:Read = {data,_links:{self:link}};',
    'const noRestore:Read = {...value,_actions:{}};',
    "const wrongMethod:Restore = {...restore,method:'GET'};",
    "const wrongInput:Restore = {...restore,input:'archive'};",
    "const wrongMedia:Restore = {...restore,type:'text/plain'};",
    "const wrongState:Input = {state:'restored'};",
    "const noProof:Restore = {...restore,requires:['csrf']};",
    'const inner:Read = value.data;',
  ];
  const program = compile({
    [schema]: negotiatedSchema,
    [root + 'types/api.ts']: negotiatedTypes,
    [service]: valid + invalid.join('\n'),
  });
  const errors = program.getSemanticDiagnostics().map(({ file, start }) => {
    expect(file.fileName).toBe(resolve(service));
    return file.getLineAndCharacterOfPosition(start).line + 1;
  });
  expect(errors).toEqual(invalid.map((_, index) => valid.split('\n').length + index));
});

test('only services can follow controls and only shared dispatch can import validators', () => {
  const code = `
    import {navigate,command} from '@/shared/http';
    import type {Read} from '@/features/history/types/api';
    declare const control:unknown;
    function read():Promise<Read>{return navigate<Read>('v2_state',control)}
    function purge():Promise<void>{return command('v2_purge',control)}
  `;
  const hook = root + 'hooks/useHistory.ts';
  const issues = inspect('', {
    [schema]: negotiatedSchema,
    'src/shared/http/client.ts': negotiatedClient,
    [root + 'types/api.ts']: negotiatedTypes,
    [service]: code,
    [hook]: code,
  });
  expect(issues.map(([, file]) => file)).toEqual([hook, hook]);
  const direct = "import {operations as routes} from '@/shared/http/validation/validators.mjs';";
  const file = ts.createSourceFile(service, direct, ts.ScriptTarget.Latest, true);
  expect(generatedImport(service, validators, file.statements[0])).toContain('private');
});
