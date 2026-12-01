#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { MODELES } from '../defis/modeles.mjs';
import { creerTirage, entierEntre } from '../src/scene/tirage.js';

const FICHIER = new URL('../src/data/defis.json', import.meta.url);
const PREMIER_JOUR = '2026-12-01';
const NOMBRE_DE_JOURS = 400;
const MARGE_MINIMALE_EN_JOURS = 60;
const LONGUEUR_MAXIMALE_DE_LA_SORTIE = 40;
const ESSAIS_PAR_JOUR = 20;
export const COLONNES_DE_L_ECRAN = 48;
export const LIGNES_DE_CODE_MAXIMALES = 11;

function graineDeLaDate(date) {
  let empreinte = 2166136261;
  for (const caractere of date) empreinte = Math.imul(empreinte ^ caractere.charCodeAt(0), 16777619);
  return empreinte >>> 0;
}

function jourSuivant(date, decalage) {
  const jour = new Date(`${date}T12:00:00Z`);
  jour.setUTCDate(jour.getUTCDate() + decalage);
  return jour.toISOString().slice(0, 10);
}

// Sans php.ini, sans URL dans les fichiers ni fonctions système, avec un délai maximal : seul le code des modèles du dépôt est exécuté.
function executer(code) {
  try {
    const sortie = execFileSync('php', [
      '-n',
      '-d', 'display_errors=stderr',
      '-d', 'error_reporting=-1',
      '-d', 'allow_url_fopen=0',
      '-d', 'disable_functions=exec,shell_exec,system,passthru,proc_open,popen,fsockopen,stream_socket_client',
      '-r', code,
    ], {
      encoding: 'utf8',
      timeout: 3000,
      env: { PATH: process.env.PATH ?? '' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return sortie.replace(/\s+$/, '');
  } catch {
    return null;
  }
}

function defiDuJour(date, numero, modelePrecedent) {
  const tirage = creerTirage(graineDeLaDate(date));
  for (let essai = 0; essai < ESSAIS_PAR_JOUR; essai++) {
    const modele = MODELES[entierEntre(tirage, 0, MODELES.length - 1)];
    if (modele.id === modelePrecedent) continue;
    const { code, explication } = modele.gabarit(tirage);
    const lignes = code.split('\n');
    if (lignes.length > LIGNES_DE_CODE_MAXIMALES || lignes.some((ligne) => ligne.length > COLONNES_DE_L_ECRAN)) continue;
    const sortie = executer(code);
    if (sortie === null || sortie === '' || sortie.includes('\n') || sortie.length > LONGUEUR_MAXIMALE_DE_LA_SORTIE) continue;
    return { numero, date, modele: modele.id, theme: modele.theme, code, sortie, explication };
  }
  throw new Error(`aucun défi valable pour le ${date}`);
}

function genererLesDefis() {
  const defis = [];
  for (let rang = 0; rang < NOMBRE_DE_JOURS; rang++) {
    defis.push(defiDuJour(jourSuivant(PREMIER_JOUR, rang), rang + 1, defis.at(-1)?.modele));
  }
  return `${JSON.stringify({ premierJour: PREMIER_JOUR, defis }, null, 2)}\n`;
}

const contenu = genererLesDefis();
if (process.argv.includes('--verifier')) {
  if (readFileSync(FICHIER, 'utf8') !== contenu) {
    console.error('✗ src/data/defis.json ne correspond plus aux modèles : lancer npm run defis.');
    process.exit(1);
  }
  const dernierJour = jourSuivant(PREMIER_JOUR, NOMBRE_DE_JOURS - 1);
  const limite = jourSuivant(new Date().toISOString().slice(0, 10), MARGE_MINIMALE_EN_JOURS);
  if (dernierJour < limite) {
    console.error(`✗ Les défis s’arrêtent le ${dernierJour} : augmenter NOMBRE_DE_JOURS dans scripts/defis.mjs.`);
    process.exit(1);
  }
  console.log(`✓ Défis à jour, jusqu’au ${dernierJour}.`);
} else {
  writeFileSync(FICHIER, contenu);
  console.log(`✓ ${NOMBRE_DE_JOURS} défis écrits dans src/data/defis.json.`);
}
