import ts from 'typescript';
import { resolve } from 'node:path';

// Compare resolved symbols so import aliases and re-exports still identify the real components.
export function missingStories(entries, barrel = resolve('src/design-system/index.ts')) {
  const files = [...new Set(entries.map((e) => resolve(e.importPath)))];
  const { options } = ts.getParsedCommandLineOfConfigFile(resolve('tsconfig.json'), {}, ts.sys);
  const program = ts.createProgram([...files, barrel], {
    ...options,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowJs: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const original = (s) => (s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
  const symbols = new Set();

  for (const path of files) {
    function visit(node) {
      if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
        symbols.add(original(checker.getSymbolAtLocation(node.tagName)));
      }

      if (ts.isPropertyAssignment(node) && node.name.getText() === 'component') {
        symbols.add(original(checker.getSymbolAtLocation(node.initializer)));
      }

      ts.forEachChild(node, visit);
    }

    visit(program.getSourceFile(path));
  }

  return checker
    .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(barrel)))
    .filter(
      (s) =>
        /^[A-Z]/.test(s.name) &&
        original(s).flags & ts.SymbolFlags.Value &&
        !symbols.has(original(s)),
    )
    .map((s) => s.name);
}
