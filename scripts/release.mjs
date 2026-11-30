#!/usr/bin/env node
// Usage : node scripts/release.mjs patch|minor|major [--dry-run]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { genererSection } from './changelog.mjs';

const BRANCHE_DE_RELEASE = 'prod';
const ENTETE_CHANGELOG = '# Changelog\n';

const [niveau, option] = process.argv.slice(2);
const simulation = option === '--dry-run';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function arreter(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function versionSuivante(version, niveauDeRelease) {
  const [majeure, mineure, correctif] = version.split('.').map(Number);
  if (niveauDeRelease === 'major') return `${majeure + 1}.0.0`;
  if (niveauDeRelease === 'minor') return `${majeure}.${mineure + 1}.0`;
  return `${majeure}.${mineure}.${correctif + 1}`;
}

function verifierPrerequis() {
  if (!['patch', 'minor', 'major'].includes(niveau)) {
    arreter('Niveau attendu : patch, minor ou major.');
  }
  if (simulation) return;
  const branche = git('branch', '--show-current');
  if (branche !== BRANCHE_DE_RELEASE) {
    arreter(`Une release se lance sur ${BRANCHE_DE_RELEASE} (branche actuelle : ${branche}).`);
  }
  if (git('status', '--porcelain') !== '') {
    arreter('Des modifications ne sont pas commitées.');
  }
  git('fetch', 'origin', BRANCHE_DE_RELEASE);
  if (git('rev-parse', 'HEAD') !== git('rev-parse', `origin/${BRANCHE_DE_RELEASE}`)) {
    arreter(`${BRANCHE_DE_RELEASE} n'est pas identique à origin/${BRANCHE_DE_RELEASE} : pull ou push d'abord.`);
  }
  try {
    execFileSync('npm', ['run', 'validate'], { stdio: 'inherit' });
  } catch {
    arreter('npm run validate a échoué.');
  }
}

function mettreAJourVersion(nouvelleVersion) {
  const paquet = JSON.parse(readFileSync('package.json', 'utf8'));
  paquet.version = nouvelleVersion;
  writeFileSync('package.json', `${JSON.stringify(paquet, null, 2)}\n`);
  execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts'], { stdio: 'inherit' });
}

function ajouterAuChangelog(section) {
  const actuel = existsSync('CHANGELOG.md') ? readFileSync('CHANGELOG.md', 'utf8') : `${ENTETE_CHANGELOG}\n`;
  const debutDerniereVersion = actuel.search(/^## \[/m);
  const nouveau = debutDerniereVersion === -1
    ? `${actuel.trimEnd()}\n\n${section}`
    : `${actuel.slice(0, debutDerniereVersion)}${section}\n${actuel.slice(debutDerniereVersion)}`;
  writeFileSync('CHANGELOG.md', nouveau);
}

verifierPrerequis();

const versionActuelle = JSON.parse(readFileSync('package.json', 'utf8')).version;
const nouvelleVersion = versionSuivante(versionActuelle, niveau);
const tag = `v${nouvelleVersion}`;
const section = genererSection(nouvelleVersion);

if (simulation) {
  console.log(`${versionActuelle} → ${nouvelleVersion} (simulation, rien n'est vérifié ni modifié)\n\n${section}`);
  process.exit(0);
}

mettreAJourVersion(nouvelleVersion);
ajouterAuChangelog(section);
git('add', 'CHANGELOG.md', 'package.json', 'package-lock.json');
git('commit', '-m', `chore(release): ${tag}`);
git('tag', '-a', tag, '-m', tag);
execFileSync('git', ['push', '--atomic', 'origin', BRANCHE_DE_RELEASE, tag], { stdio: 'inherit' });

console.log(`✓ ${tag} publiée : le workflow GitHub prend le relais (Actions > CI/CD).`);
