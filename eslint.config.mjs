import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'coverage/**',
      '.serena/**',
      '**/*.test.ts',
      '**/*.test.tsx'
    ]
  },
  ...new FlatCompat({ baseDirectory: __dirname }).extends(
    'next/core-web-vitals',
    'next/typescript'
  ),
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unused-vars': ['error', {
        'argsIgnorePattern': '^_',
        'varsIgnorePattern': '^_'
      }],
      'react/display-name': 'off',
      'prefer-const': 'error',
      'no-multiple-empty-lines': ['error', { 'max': 2 }]
    }
  }
];