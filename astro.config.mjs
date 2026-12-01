import { defineConfig } from 'astro/config';

// Astro ne sert pas le PHP en développement : les requêtes .php vont au php -S lancé par scripts/dev.mjs.
export const PORT_DU_PHP_EN_DEVELOPPEMENT = 8090;

export default defineConfig({
  site: 'https://var-dump.dev',
  output: 'static',
  vite: {
    server: {
      proxy: {
        '^/[\\w-]+\\.php$': `http://127.0.0.1:${PORT_DU_PHP_EN_DEVELOPPEMENT}`,
      },
    },
  },
});
