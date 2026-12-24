import ts from 'typescript';
import { basename, dirname } from 'node:path';
import { production, limits, exceptions } from './policy.mjs';

export const line = (ast, node) => ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
function visualNames(ast) {
  const names = [];
  for (const node of ast.statements) {
    if (ts.isExportAssignment(node)) {
      const target = ts.isCallExpression(node.expression)
        ? node.expression.arguments[0]
        : node.expression;
      names.push(target?.name?.text ?? target?.text ?? '<anonymous>');
    }
    if (!node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node))
      names.push(node.name?.text ?? '<anonymous>');
    if (ts.isVariableStatement(node))
      for (const d of node.declarationList.declarations) {
        if (
          d.initializer &&
          (ts.isFunctionLike(d.initializer) || ts.isCallExpression(d.initializer))
        )
          names.push(d.name.text);
      }
  }
  return [...new Set(names.filter((name) => /^(?:[A-Z]|<)/.test(name)))];
}

export function measure(file, size, report, allowed = exceptions) {
  const bound = allowed[file];
  if (
    bound &&
    (!bound.reason || !bound.review || !Number.isInteger(bound.max) || size <= limits.max)
  )
    report('COMPONENT', file, 1, 'remove stale or incomplete size exception');
  if (size > limits.component)
    report(
      'COMPONENT',
      file,
      1,
      size + ' lines, extract a responsibility',
      size <= (bound?.max ?? limits.max),
    );
}

export function components(files, report) {
  const primary = new Map();
  for (const [file, { text, ast }] of files) {
    if (!ast || !production(file)) continue;
    function visit(node) {
      if (ts.isFunctionLike(node) && node.body) {
        const start = line(ast, node);
        const size = ast.getLineAndCharacterOfPosition(node.getEnd()).line + 2 - start;
        if (size > limits.fn)
          report('FUNCTION', file, start, size + ' lines > 50, review responsibilities', true);
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    if (
      !/\.[jt]sx?$/.test(file) ||
      !/\/(?:components|elements|molecules|organisms|templates)\//.test(file)
    )
      continue;
    for (const name of visualNames(ast)) {
      const dir = dirname(file);
      if (
        basename(dir) !== name ||
        file.split('/').pop().split('.')[0] !== name ||
        primary.has(dir)
      )
        report(
          'LOCATION',
          file,
          1,
          'give ' + name + ' its own ' + name + '/' + name + '.tsx folder',
        );
      if (basename(dir) === name) primary.set(dir, name);
      measure(file, text.replace(/\n$/, '').split('\n').length, report);
    }
  }
  for (const file of files.keys()) {
    const companion = basename(file).match(/^([A-Z]\w*)\.(?:test|stories|module|types)\./);
    if (!companion || !file.startsWith('src/')) continue;
    if (primary.get(dirname(file)) !== companion[1])
      report(
        'LOCATION',
        file,
        1,
        'colocate with ' + companion[1] + ' or use grouped coverage outside src',
      );
  }
  for (const key of Object.keys(exceptions))
    if (!files.has(key)) report('COMPONENT', key, 1, 'remove stale exception');
}
