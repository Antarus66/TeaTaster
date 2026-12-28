import ts from 'typescript';
import { dirname, relative, resolve } from 'node:path';
import { existsSync, realpathSync } from 'node:fs';
import postcss from 'postcss';

import { aliases } from '#verification/aliases.mjs';
import { line } from '#verification/architecture/components.mjs';

export function resolver(config = 'tsconfig.json') {
  const options = ts.getParsedCommandLineOfConfigFile(resolve(config), {}, ts.sys).options;

  return (file, specifier) => {
    const path = specifier.replace(/(?!^)[?#].*$/, '');
    const [prefix, ...segments] = path.split('/');
    const alias = Object.hasOwn(aliases, prefix) ? aliases[prefix] : undefined;
    const resolved = ts.resolveModuleName(path, resolve(file), options, ts.sys).resolvedModule;

    if (!alias && !/^[.#/]/.test(path) && (!resolved || resolved.isExternalLibraryImport)) {
      return undefined;
    }

    // TypeScript does not resolve static files such as CSS, SVG and fonts.
    const candidate =
      resolved?.resolvedFileName ??
      (alias ? resolve(alias, ...segments) : resolve(dirname(file), path));

    if (!existsSync(candidate)) return null;

    return relative('.', realpathSync(candidate));
  };
}

export function references({ ast, text }, add, effect) {
  if (!ast) {
    const css = postcss.parse(text);

    function resource(node, value) {
      let pattern = /url\(\s*['"]?([^'"\s)]+)/g;

      if (node.type === 'atrule') {
        pattern = /^(?:url\(\s*)?['"]?([^'"\s)]+)/g;
      } else if (node.prop === 'composes' || node.prop === 'compose-with') {
        pattern = /(?:url\(\s*|\bfrom\s+)['"]?([^'"\s)]+)/g;
      }

      for (const match of value.matchAll(pattern)) {
        const name = match[1];

        if (/^(?:\w+:|\/|#)/.test(name)) continue;

        // A bare CSS filename also resolves relative to the importing stylesheet.
        add(/^(?:\.|~?@)/.test(name) ? name : './' + name, node.source.start.line);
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

    if (target && ts.isStringLiteralLike(target)) add(target.text, line(ast, target), node);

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
