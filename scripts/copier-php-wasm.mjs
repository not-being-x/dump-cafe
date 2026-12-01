#!/usr/bin/env node
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const MODULES = [
  'PhpWeb.mjs',
  'PhpWebBase.mjs',
  'PhpBase.mjs',
  'OutputBuffer.mjs',
  '_Event.mjs',
  'fsOps.mjs',
  'resolveDependencies.mjs',
  'webTransactions.mjs',
  'php8.5-web.mjs',
];
const LICENCES_DU_PAQUET = ['LICENSE', 'NOTICE'];
const LICENCES_DU_DEPOT = new URL('../licences/php-wasm/', import.meta.url).pathname;
const DESTINATION = new URL('../public/php-wasm/', import.meta.url).pathname;

const source = dirname(createRequire(import.meta.url).resolve('php-wasm/package.json'));
const binaire = readFileSync(join(source, 'php8.5-web.mjs'), 'utf8').match(/[0-9a-f]{40}\.wasm/)?.[0];
if (!binaire) throw new Error('binaire PHP 8.5 introuvable dans php8.5-web.mjs');

rmSync(DESTINATION, { recursive: true, force: true });
mkdirSync(DESTINATION, { recursive: true });
for (const fichier of [...MODULES, binaire, ...LICENCES_DU_PAQUET]) copyFileSync(join(source, fichier), join(DESTINATION, fichier));
const licences = readdirSync(LICENCES_DU_DEPOT);
for (const fichier of licences) copyFileSync(join(LICENCES_DU_DEPOT, fichier), join(DESTINATION, fichier));
console.log(`✓ PHP 8.5 (php-wasm) copié dans public/php-wasm/ (${MODULES.length + 1} fichiers, ${LICENCES_DU_PAQUET.length + licences.length} textes de licence).`);
