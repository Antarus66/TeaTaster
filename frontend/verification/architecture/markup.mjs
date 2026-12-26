import postcss from 'postcss';
import ts from 'typescript';

import { limits } from '#verification/architecture/policy.mjs';

const globalAssets = new Set([
  'src/design-system/tokens/tokens.css',
  'src/design-system/tokens/fonts/fonts.css',
  'src/design-system/assets/paper/page.css',
]);

const documentDefaults = new Set([
  'html',
  'body',
  '*',
  'a',
  'button',
  'button:disabled',
  'button:hover:not(:disabled)',
  "[role='alert']",
  'legend',
]);

function checkStyles(file, text, report) {
  if (file.endsWith('.module.css') || globalAssets.has(file)) return;

  if (file !== 'src/styles/globals.css') {
    report('STYLE', file, 1, 'use a CSS Module for component styles');
    return;
  }

  postcss.parse(text).walkRules((rule) => {
    if (rule.selectors.some((selector) => !documentDefaults.has(selector))) {
      report('STYLE', file, rule.source.start.line, 'move view styles to the owning CSS Module');
    }
  });
}

function checkMarkup(file, ast, report) {
  function visit(node, inside) {
    const jsx = ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node);
    const callback =
      ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isMethodDeclaration(node);

    if (inside && callback) {
      const start = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
      report('CALLBACK', file, start, 'define the callback outside JSX and reference it by name');
    }

    if (jsx && !inside) {
      const start = ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1;
      const size = ast.getLineAndCharacterOfPosition(node.getEnd()).line + 2 - start;

      if (size > limits.markup) {
        report(
          'MARKUP',
          file,
          start,
          size + ' lines of JSX, review for focused subcomponents',
          true,
        );
      }
    }

    ts.forEachChild(node, (child) => visit(child, jsx || (inside && !callback)));
  }

  visit(ast, false);
}

export function markup(files, report) {
  for (const [file, { text, ast }] of files) {
    if (file.startsWith('src/') && file.endsWith('.css')) checkStyles(file, text, report);

    if (ast && ast.languageVariant === ts.LanguageVariant.JSX) checkMarkup(file, ast, report);
  }
}
