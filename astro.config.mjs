import { defineConfig } from 'astro/config';

// En développement, Astro sert public/ tel quel et n'exécute pas le PHP : les requêtes PHP sont relayées vers
// le serveur PHP que lance `npm run dev` (scripts/dev.mjs).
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
