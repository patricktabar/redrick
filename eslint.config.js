import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/**
 * One flat config for the whole workspace. Type-aware linting is deliberately off: `tsc -b` already
 * runs over every package in `pnpm check`, and a second program-wide pass doubles the time on this
 * mount without catching anything the compiler misses for library code.
 */
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/storybook-static/**',
      // The site's own build output and its generated types: Docusaurus writes `build/`, `.docusaurus/` and
      // copies the mounted apps into `static/`. Linting those is linting someone else's compiled JavaScript —
      // 13,536 errors from files no one edits.
      'apps/site/build/**',
      'apps/site/.docusaurus/**',
      'apps/site/static/**',
      '**/.turbo/**',
      '.cache/**',
      '.cache.*/**',
      '**/node_modules.*/**',
      '.hermes/**',
      'font-lab/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      eqeqeq: ['error', 'smart'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'test/**/*.{ts,tsx}', 'tools/**/*.ts', '**/*.config.{ts,mjs,js}'],
    rules: {
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ['**/*.mjs', '**/*.js'],
    rules: { 'no-undef': 'off' },
  },
);
