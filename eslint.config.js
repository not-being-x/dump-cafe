import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

export default [
  { ignores: ['dist/', '.astro/', 'node_modules/', 'public/php-wasm/'] },
  js.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['src/**/*.js', 'src/**/*.astro'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.js', '*.config.{js,mjs}'],
    languageOptions: { globals: globals.node },
  },
];
