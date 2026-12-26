import ts from 'typescript';
import postcss from 'postcss';
import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const colors =
  /(?:#[a-f\d]{3,8}\b|\b(?:rgb|hsl|lab|lch|oklch|oklab|color)\w*\(|\b(?:red|green|blue|white|black|gray|grey|purple|orange|pink|gold|teal|navy|brown|yellow)\b)/i;
const font = /(?:serif|arial|georgia|system-ui|roboto|monospace|helvetica)/i;

export function violations(file, source) {
  file = file.replace(/^src\//, '');

  if (/^design-system\/tokens\//.test(file)) return [];

  const library = file.startsWith('design-system/');
  const errors = [];
  const fail = (line, message) => errors.push(file + ':' + line + ' ' + message);

  function inspect(prop, value, line) {
    const key = prop.replaceAll('-', '').toLowerCase();
    const stripped = value.replace(/var\(--tt-[\w-]+\)/g, '');

    if (
      (/^(?:fontfamily|font)$/.test(key) &&
        !value.includes('var(--tt-font-') &&
        !/^(inherit|initial)$/.test(value)) ||
      font.test(stripped)
    ) {
      fail(line, 'Use a --tt-font role');
    }

    if (colors.test(stripped) && !key.includes('content')) {
      fail(line, 'Use a semantic --tt-color token');
    }
  }

  if (file.endsWith('.css')) {
    postcss
      .parse(source)
      .walkDecls((decl) => inspect(decl.prop, decl.value, decl.source.start.line));
  } else {
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

    function walk(node) {
      const line = () => ast.getLineAndCharacterOfPosition(node.getStart()).line + 1;

      if (
        !library &&
        ts.isImportDeclaration(node) &&
        node.moduleSpecifier.text.startsWith('@mui/')
      ) {
        fail(line(), 'Use the design-system adapter');
      }

      if (
        !library &&
        (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) &&
        /^(button|input|textarea|select)$/.test(node.tagName.getText())
      ) {
        fail(line(), 'Use the matching design-system atom');
      }

      if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && node.initializer) {
        const v = ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer;
        const prop = node.name.getText();

        if (
          v &&
          ts.isStringLiteralLike(v) &&
          /color|background|border|fill|stroke|^font|shadow|outline/i.test(prop)
        ) {
          inspect(prop, v.text, line());
        }
      }

      ts.forEachChild(node, walk);
    }

    walk(ast);
  }

  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = ['src'].flatMap((dir) =>
    readdirSync(dir, { recursive: true })
      .filter(
        (p) =>
          /\.(css|tsx?|jsx?)$/.test(p) &&
          !/\.(?:stories|test|spec)\./.test(p) &&
          !p.includes('/fixtures/'),
      )
      .flatMap((p) => violations(dir + '/' + p, readFileSync(dir + '/' + p, 'utf8'))),
  );

  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}
