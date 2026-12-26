import ts from 'typescript';

import { dispatcher, schema } from '#verification/architecture/policy.mjs';

// A named import followed by a local export can expose the whole module just
// as easily as "export * from". Only allow indexed access to paths/components.
function forwards(binding, types) {
  const names = new Set([binding.name.text]);
  function visit(node) {
    if (ts.isIdentifier(node) && names.has(node.text)) {
      const parent = node.parent;

      if (ts.isImportSpecifier(parent)) return;

      if (types) {
        return !(
          ts.isTypeReferenceNode(parent) &&
          ts.isIndexedAccessTypeNode(parent.parent) &&
          parent.parent.objectType === parent
        );
      }

      if (ts.isVariableDeclaration(parent) && parent.initializer === node) {
        names.add(parent.name.text);
        return parent.parent.parent.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      }

      if (ts.isExportSpecifier(parent) || ts.isExportAssignment(parent)) return true;
    }

    return ts.forEachChild(node, visit);
  }

  return visit(binding.getSourceFile());
}

export function generatedImport(file, target, node) {
  const types = target === schema;
  const clause = node && ts.isImportDeclaration(node) && node.importClause;
  const bindings = clause?.namedBindings;
  const spec = types ? '@/shared/types/schema' : '@/shared/http/validation/validators.mjs';
  const error = types
    ? 'define a named alias using import type { paths, components } in src/features/<feature>/types/'
    : 'only ' + dispatcher + ' may import the private operations table. Never re-export it.';

  if (types ? !/^src\/features\/[^/]+\/types\//.test(file) : file !== dispatcher) return error;

  if (
    node?.moduleSpecifier?.text !== spec ||
    clause?.name ||
    !bindings ||
    !ts.isNamedImports(bindings) ||
    !bindings.elements.length
  ) {
    return error;
  }

  for (const binding of bindings.elements) {
    const name = (binding.propertyName ?? binding.name).text;
    const typeOnly = clause.isTypeOnly || binding.isTypeOnly;

    if (
      types !== typeOnly ||
      !(types ? ['paths', 'components'] : ['operations']).includes(name) ||
      forwards(binding, types)
    ) {
      return error;
    }
  }
}
