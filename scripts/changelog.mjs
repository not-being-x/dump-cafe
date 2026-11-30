#!/usr/bin/env node
// Usage : node scripts/changelog.mjs [version]  — affiche la section du CHANGELOG depuis le dernier tag.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MOTIF_CONVENTIONNEL = /^(?<type>\w+)(?:\((?<portee>[^)]+)\))?(?<cassant>!)?: (?<description>.+)$/;

const RUBRIQUES = [
  { titre: 'Changements majeurs', retenir: (commit) => commit.cassant },
  { titre: 'Nouveautés', retenir: (commit) => commit.type === 'feat' },
  { titre: 'Corrections', retenir: (commit) => commit.type === 'fix' },
  { titre: 'Performances', retenir: (commit) => commit.type === 'perf' },
  { titre: 'Refactorisation', retenir: (commit) => commit.type === 'refactor' },
  { titre: 'Documentation', retenir: (commit) => commit.type === 'docs' },
  { titre: 'Maintenance', retenir: () => true },
];

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function dernierTag() {
  try {
    return execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*.*.*'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function lireCommits(depuis) {
  const plage = depuis ? [`${depuis}..HEAD`] : ['HEAD'];
  const sortie = git('log', '--no-merges', '--format=%h%x1f%s%x1f%b%x1e', ...plage);
  return sortie
    .split('\x1e')
    .map((bloc) => bloc.trim())
    .filter(Boolean)
    .map((bloc) => {
      const [hash, sujet, corps = ''] = bloc.split('\x1f');
      const analyse = sujet.match(MOTIF_CONVENTIONNEL);
      if (!analyse) return null;
      const { type, portee, cassant, description } = analyse.groups;
      return {
        hash,
        type,
        portee,
        description,
        cassant: Boolean(cassant) || /^BREAKING CHANGE:/m.test(corps),
      };
    })
    .filter((commit) => commit && !(commit.type === 'chore' && commit.portee === 'release'));
}

function formaterCommit(commit) {
  const portee = commit.portee ? `**${commit.portee}** : ` : '';
  return `- ${portee}${commit.description} (${commit.hash})`;
}

export function genererSection(version, date = new Date()) {
  const commits = lireCommits(dernierTag());
  const jour = date.toISOString().slice(0, 10);
  const lignes = [`## [${version}] - ${jour}`, ''];
  const dejaClasses = new Set();

  for (const rubrique of RUBRIQUES) {
    const retenus = commits.filter((commit) => !dejaClasses.has(commit) && rubrique.retenir(commit));
    if (retenus.length === 0) continue;
    retenus.forEach((commit) => dejaClasses.add(commit));
    lignes.push(`### ${rubrique.titre}`, '', ...retenus.map(formaterCommit), '');
  }

  if (dejaClasses.size === 0) lignes.push('Aucun changement notable.', '');
  return lignes.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(genererSection(process.argv[2] ?? 'Non publié'));
}
