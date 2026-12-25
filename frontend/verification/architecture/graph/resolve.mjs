import ts from 'typescript';
import { dirname, relative, resolve } from 'node:path';
import { existsSync, realpathSync } from 'node:fs';
import postcss from 'postcss';

import { line } from '../components.mjs';

export function resolver(config = 'tsconfig.json') {
  const options = ts.getParsedCommandLineOfConfigFile(resolve(config), {}, ts.sys).options;

  return (file, specifier) => {
    const path = specifier.replace(/[?#].*$/, '');
    const local = /^(\.|@\/|\/)/.test(path);
    const resolved = ts.resolveModuleName(path, resolve(file), options, ts.sys).resolvedModule;
    if (!local && (!resolved || resolved.isExternalLibraryImport)) return undefined;
    const candidate =
      resolved?.resolvedFileName ??
      (path.startsWith('@/') ? resolve('src', path.slice(2)) : resolve(dirname(file), path));
    if (!existsSync(candidate)) return null;

    return relative('.', realpathSync(candidate));
  };
}

export function references({ ast, text }, add, effect) {
  if (!ast) {
    const css = postcss.parse(text);

    function resource(node, value) {
      const pattern =
        node.type === 'atrule'
          ? /^(?:url\(\s*)?['"]?([^'"\s)]+)/g
          : /(?:url\(\s*|from\s+)['"]?([^'"\s)]+)/g;
      for (const match of value.matchAll(pattern)) {
        const name = match[1];
        if (name.startsWith('.') || name.startsWith('@/')) {
          add(name, node.source.start.line);
        } else if (node.type === 'atrule' && !/^(?:\w+:|\/)/.test(name)) {
          add('./' + name, node.source.start.line);
        }
      }
    }

    css.walkAtRules('import', (node) => resource(node, node.params));
    css.walkDecls((node) => resource(node, node.value));
    return;
  }

  function walk(node) {
    let target;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) target = node.moduleSpecifier;
    if (ts.isImportTypeNode(node)) target = node.argument.literal;
    if (ts.isExternalModuleReference(node)) target = node.expression;
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        node.expression.getText(ast) === 'require')
    ) {
      target = node.arguments[0];
      if (!target || !ts.isStringLiteralLike(target)) add(null, line(ast, node));
    }
    if (target && ts.isStringLiteralLike(target)) add(target.text, line(ast, target));
    if (
      ts.isIdentifier(node) &&
      [
        'localStorage',
        'sessionStorage',
        'indexedDB',
        'fetch',
        'XMLHttpRequest',
        'navigator',
        'document',
        'window',
      ].includes(node.text)
    ) {
      effect(node.text, line(ast, node));
    }
    ts.forEachChild(node, walk);
  }

  walk(ast);
  for (const ref of ast.referencedFiles) {
    add(ref.fileName, ast.getLineAndCharacterOfPosition(ref.pos).line + 1);
  }
}
