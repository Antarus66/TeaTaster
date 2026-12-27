import { relative, resolve } from 'node:path';
import ts from 'typescript';

import { production, schema } from '#verification/architecture/policy.mjs';
import { line } from '#verification/architecture/components.mjs';

const fileOf = (node) => relative('.', node.getSourceFile().fileName);
const client = 'src/shared/http/client.ts';
const negotiated = 'application/vnd.tea-taster+json';

function declaration(checker, type) {
  if (!type || !ts.isTypeReferenceNode(type)) return;

  let symbol = checker.getSymbolAtLocation(type.typeName);

  if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);

  return symbol?.declarations?.[0];
}

function requestVersion(checker, call) {
  const options = call.arguments[3];

  if (!options) return 'v1';

  const version = checker.getTypeAtLocation(options).getProperty('version');

  return version ? checker.getTypeOfSymbolAtLocation(version, options).value : 'v1';
}

// Read the operation ID from paths[path][method]: operations['...'].
// Comparing the resolved types alone loses this identity for identical schemas.
function navigationContracts(program, checker) {
  const contracts = new Map();
  const paths = program
    .getSourceFile(schema)
    ?.statements.find((node) => ts.isInterfaceDeclaration(node) && node.name.text === 'paths');

  for (const route of paths?.members ?? []) {
    const path = route.name?.text;

    if (!path?.startsWith('/api/v2/')) continue;

    for (const member of route.type?.members ?? []) {
      const { type } = member;

      if (!type || !ts.isIndexedAccessTypeNode(type)) continue;

      const source = declaration(checker, type.objectType);
      const id = type.indexType.literal?.text;

      if (!id || !source || fileOf(source) !== schema || source.name.text !== 'operations') {
        continue;
      }

      const responses = checker.getTypeAtLocation(type).getProperty('responses');

      if (!responses) continue;

      const success = checker
        .getTypeOfSymbolAtLocation(responses, type)
        .getProperties()
        .map((status) => status.name)
        .filter((status) => /^2\d\d$/.test(status));
      const operation = { path, method: member.name.text, success };
      // A repeated ID can no longer identify a single target.
      contracts.set(id, contracts.has(id) ? undefined : operation);
    }
  }

  return contracts;
}

// Follow declared aliases rather than comparing assignability. The compiler
// erases distinct names for many structurally identical response shapes.
function responseAlias(checker, alias, folder, version, operation) {
  const selected = new Set();

  function trace(node, keys, seen) {
    if (ts.isParenthesizedTypeNode(node)) return trace(node.type, keys, seen);

    if (ts.isUnionTypeNode(node)) return node.types.every((part) => trace(part, keys, seen));

    if (ts.isIndexedAccessTypeNode(node)) {
      const index = node.indexType;
      const indexes = ts.isUnionTypeNode(index) ? index.types : [index];

      return indexes.every(
        (item) =>
          ts.isLiteralTypeNode(item) && trace(node.objectType, [item.literal.text, ...keys], seen),
      );
    }

    const target = declaration(checker, node);

    if (!target || seen.has(target)) return false;

    if (fileOf(target) === schema && target.name.text === 'paths') {
      const [path, method, responses, status, content, media] = keys;

      if (operation) {
        if (
          path !== operation.path ||
          method !== operation.method ||
          !operation.success.includes(status)
        ) {
          return false;
        }

        selected.add(status);
      }

      return (
        keys.length === 6 &&
        ['v1', 'v2'].includes(version) &&
        path?.startsWith('/api/' + version + '/') &&
        ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace'].includes(method) &&
        responses === 'responses' &&
        /^2\d\d$/.test(status) &&
        content === 'content' &&
        media === (operation ? negotiated : 'application/json')
      );
    }

    if (!ts.isTypeAliasDeclaration(target) || !fileOf(target).startsWith(folder)) return false;

    return trace(target.type, keys, new Set(seen).add(target));
  }

  return (
    alias &&
    ts.isTypeAliasDeclaration(alias) &&
    fileOf(alias).startsWith(folder) &&
    trace(alias.type, [], new Set([alias])) &&
    (!operation || selected.size === operation.success.length)
  );
}

function checkCall(checker, file, call, contracts, report) {
  const reader = checker.getResolvedSignature(call)?.getDeclaration();

  if (!reader || fileOf(reader) !== client) return;

  const name = reader.name?.text;

  if (!['api', 'sendRequest', 'navigate', 'command'].includes(name)) return;

  const feature = file.split('/').slice(0, 3).join('/');
  const types = feature + '/types/';
  const service = feature + '/services/';
  const fn = ts.findAncestor(call, ts.isFunctionLike);
  const annotation = fn?.type;
  const output =
    annotation &&
    ts.isTypeReferenceNode(annotation) &&
    annotation.typeName.getText() === 'Promise' &&
    annotation.typeArguments?.[0];
  const empty = name === 'sendRequest' || name === 'command';
  const expected = empty ? 'Promise<void>' : 'Promise<ResponseAlias>';
  const hint = 'request in ' + service + ' with an explicit ' + expected;
  const error = (why) => report('API', file, line(call.getSourceFile(), call), hint + why);

  const linked = name === 'navigate' || name === 'command';
  const id = call.arguments[0];
  const operation = linked && id && ts.isStringLiteralLike(id) && contracts.get(id.text);

  if (linked && !operation) return error(' and a literal operation ID from the generated v2 paths');

  if (empty) {
    if (linked && (operation.success.length !== 1 || operation.success[0] !== '204')) {
      return error(' for a registered 204 operation');
    }

    if (!file.startsWith(service) || output?.kind !== ts.SyntaxKind.VoidKeyword) error('');

    return;
  }

  const input = call.typeArguments?.[0];
  const alias = declaration(checker, input);
  const version = linked ? 'v2' : requestVersion(checker, call);

  if (
    !file.startsWith(service) ||
    !output ||
    declaration(checker, output) !== alias ||
    !responseAlias(checker, alias, types, version, operation)
  ) {
    error(
      ' and the same complete schema response alias from ' +
        types +
        ' for the selected operation, version and media',
    );
  }
}

export function checkServices(program, report) {
  const checker = program.getTypeChecker();
  const contracts = navigationContracts(program, checker);

  for (const ast of program.getSourceFiles()) {
    const file = fileOf(ast);

    if (!file.startsWith('src/features/') || !production(file)) continue;

    function walk(node) {
      if (ts.isCallExpression(node)) checkCall(checker, file, node, contracts, report);

      ts.forEachChild(node, walk);
    }

    walk(ast);
  }
}

export function services(files, report) {
  const { options } = ts.getParsedCommandLineOfConfigFile(resolve('tsconfig.json'), {}, ts.sys);
  const roots = [...files.keys()].filter((file) => production(file) && !file.endsWith('.css'));
  const program = ts.createProgram(roots, options);

  for (const file of [client, schema]) {
    if (!program.getSourceFile(file)) report('API', file, 1, 'restore the required API source');
  }

  checkServices(program, report);
}
