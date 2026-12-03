#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { MODELES_BUG, MODELES_FONCTION } from '../defis/modeles.mjs';
import { niveauDuJour } from '../src/scene/daily-php.js';
import { lireLesResultats, programmeDeTest, resultatsBruts } from '../src/scene/tests-php.js';
import { creerTirage, entierEntre } from '../src/scene/tirage.js';

const FICHIER = new URL('../src/data/defis.json', import.meta.url);
const PREMIER_JOUR = '2026-12-01';
const NOMBRE_DE_JOURS = 400;
const MARGE_MINIMALE_EN_JOURS = 60;
const ESSAIS_PAR_JOUR = 20;
const FAMILLES_EN_ALTERNANCE = ['fonction', 'bug'];
const MODELES_PAR_FAMILLE = { fonction: MODELES_FONCTION, bug: MODELES_BUG };
export const COLONNES_DE_L_ECRAN = 80;
export const LIGNES_DE_CODE_MAXIMALES = 40;
// Jours déjà publiés : recopiés tels quels, pour ne jamais changer un défi qu'un visiteur a pu jouer. À avancer à chaque release qui change le tirage.
const DERNIER_JOUR_FIGE = '2026-12-03';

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
      '-d', 'disable_functions=exec,shell_exec,system,passthru,proc_open,popen,pcntl_exec,fsockopen,stream_socket_client,dl,mail,putenv',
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

function tientSurLEcran(texte) {
  const lignes = texte.split('\n');
  return lignes.length <= LIGNES_DE_CODE_MAXIMALES && lignes.every((ligne) => ligne.length <= COLONNES_DE_L_ECRAN);
}

function defiInteractif(modele, tirage, famille) {
  const entrees = modele.entrees(tirage);
  const sansAttendus = { fonction: modele.fonction, tests: entrees.map((entree) => ({ entree, attendu: '' })) };
  const sortie = executer(programmeDeTest(modele.solution, sansAttendus));
  const resultats = sortie === null ? null : resultatsBruts(sortie);
  if (!resultats) throw new Error(`la solution de ${modele.id} ne s’exécute pas`);
  if (resultats.some((resultat) => !resultat.ok)) throw new Error(`la solution de ${modele.id} lève une erreur`);
  const tests = entrees.map((entree, rang) => ({ entree, attendu: resultats[rang].valeur }));
  const defi = { enonce: modele.enonce, fonction: modele.fonction, depart: modele.depart, solution: modele.solution, tests };
  const departReussi = lireLesResultats(executer(programmeDeTest(modele.depart, defi)) ?? '', defi).reussis === tests.length;
  if (departReussi) throw new Error(`le code de départ de ${modele.id} passe déjà tous les tests (${famille})`);
  if (!tientSurLEcran(modele.enonce) || !tientSurLEcran(modele.depart)) throw new Error(`${modele.id} ne tient pas sur l’écran`);
  return defi;
}

function defiDuJour(date, numero, modelePrecedent) {
  const tirage = creerTirage(graineDeLaDate(date));
  const famille = FAMILLES_EN_ALTERNANCE[(numero - 1) % FAMILLES_EN_ALTERNANCE.length];
  const niveau = niveauDuJour(date);
  const modeles = MODELES_PAR_FAMILLE[famille].filter((modele) => modele.niveau === niveau);
  for (let essai = 0; essai < ESSAIS_PAR_JOUR; essai++) {
    const modele = modeles[entierEntre(tirage, 0, modeles.length - 1)];
    if (modele.id === modelePrecedent) continue;
    const consigne = modele.consigne ? { consigne: modele.consigne } : {};
    return { numero, date, famille, niveau, modele: modele.id, ...consigne, ...defiInteractif(modele, tirage, famille) };
  }
  throw new Error(`aucun défi valable pour le ${date}`);
}

function defisFiges() {
  try {
    const { defis } = JSON.parse(readFileSync(FICHIER, 'utf8'));
    const niveauDuModele = new Map([...MODELES_FONCTION, ...MODELES_BUG].map((modele) => [modele.id, modele.niveau]));
    return new Map(
      defis
        .filter((defi) => defi.date <= DERNIER_JOUR_FIGE)
        .map((defi) => [defi.date, { ...defi, niveau: defi.niveau ?? niveauDuModele.get(defi.modele) }]),
    );
  } catch {
    return new Map();
  }
}

function genererLesDefis() {
  const figes = defisFiges();
  const defis = [];
  for (let rang = 0; rang < NOMBRE_DE_JOURS; rang++) {
    const date = jourSuivant(PREMIER_JOUR, rang);
    defis.push(figes.get(date) ?? defiDuJour(date, rang + 1, defis.at(-1)?.modele));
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
