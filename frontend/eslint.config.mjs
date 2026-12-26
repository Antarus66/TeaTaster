import next from 'eslint-config-next/core-web-vitals';

const separatedStatements = ['if', 'for', 'while', 'do'];

export default [
  ...next,
  { ignores: ['**/test-results/**'] },
  {
    rules: {
      curly: ['error', 'multi-line', 'consistent'],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: separatedStatements },
        { blankLine: 'always', prev: separatedStatements, next: '*' },
      ],
      'one-var': ['error', 'never'],
      'import/first': 'error',
      'import/newline-after-import': 'error',
      'import/no-duplicates': ['error', { 'prefer-inline': true }],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
    },
  },
  {
    files: ['src/shared/http/validation/validators.mjs'],
    rules: { 'padding-line-between-statements': 'off' },
  },
];
