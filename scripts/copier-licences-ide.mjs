#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const PAQUETS = [
  '@codemirror/state',
  '@codemirror/view',
  '@codemirror/commands',
  '@codemirror/language',
  '@codemirror/autocomplete',
  '@codemirror/search',
  '@codemirror/streamparser',
  '@lezer/php',
  '@lezer/common',
  '@lezer/lr',
  '@lezer/highlight',
  'style-mod',
  'w3c-keyname',
  'crelt',
  '@marijn/find-cluster-break',
];
const DESTINATION = new URL('../public/licences-ide.txt', import.meta.url).pathname;
const exiger = createRequire(import.meta.url);

function dossierDuPaquet(nom) {
  try {
    return dirname(exiger.resolve(`${nom}/package.json`));
  } catch {
    const point = dirname(exiger.resolve(nom));
    return point.slice(0, point.lastIndexOf(nom.split('/').pop()) + nom.split('/').pop().length);
  }
}

const sections = PAQUETS.map((nom) => {
  const dossier = dossierDuPaquet(nom);
  const { version, license } = JSON.parse(readFileSync(join(dossier, 'package.json'), 'utf8'));
  if (license !== 'MIT') throw new Error(`${nom} n’est plus sous MIT (${license}) : revoir docs/credits.md`);
  return `${nom} ${version} (${license})\n\n${readFileSync(join(dossier, 'LICENSE'), 'utf8').trim()}`;
});
writeFileSync(DESTINATION, `Avis de licence du morceau JS de l’IDE de var-dump.dev (CodeMirror 6 et Lezer).\n\n${sections.join('\n\n----\n\n')}\n`);
console.log(`✓ Avis de licence de l’IDE écrits dans public/licences-ide.txt (${PAQUETS.length} paquets).`);
