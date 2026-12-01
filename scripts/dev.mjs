// `npm run dev` : le serveur de développement d'Astro, plus un serveur PHP sur public/ pour le compteur de cafés
// (Astro y relaie les requêtes .php). Sans PHP installé, Astro démarre seul : la tasse sert alors le café sans total.
import { spawn, spawnSync } from 'node:child_process';
import { PORT_DU_PHP_EN_DEVELOPPEMENT } from '../astro.config.mjs';

const phpEstInstalle = spawnSync('php', ['--version'], { stdio: 'ignore' }).status === 0;
const php = phpEstInstalle
  ? spawn('php', ['-S', `127.0.0.1:${PORT_DU_PHP_EN_DEVELOPPEMENT}`, '-t', 'public'], { stdio: ['ignore', 'ignore', 'inherit'] })
  : null;
if (!php) console.warn('PHP introuvable : le compteur de cafés ne répondra pas en développement.');

const astro = spawn('npx', ['astro', 'dev', ...process.argv.slice(2)], { stdio: 'inherit' });

const toutArreter = () => {
  php?.kill();
  astro.kill();
};
process.on('SIGINT', toutArreter);
process.on('SIGTERM', toutArreter);
astro.on('exit', (code) => {
  php?.kill();
  process.exit(code ?? 0);
});
