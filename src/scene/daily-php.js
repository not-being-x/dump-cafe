export const ESSAIS_PAR_DEFI = 3;
const LONGUEUR_MAXIMALE_D_UNE_PROPOSITION = 200;
const JOURS_GARDES_DANS_L_HISTORIQUE = 400;

export function dateLocale(maintenant) {
  const deuxChiffres = (n) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deuxChiffres(maintenant.getMonth() + 1)}-${deuxChiffres(maintenant.getDate())}`;
}

export function defiDuJour(defis, date) {
  return defis.find((defi) => defi.date === date) ?? null;
}

function normaliser(texte) {
  return String(texte).replace(/\r\n?/g, '\n').replace(/\s+$/, '');
}

export function sortieEstJuste(proposition, sortie) {
  return normaliser(proposition) === normaliser(sortie);
}

export const LONGUEUR_MAXIMALE_DU_BROUILLON = 4000;
const EXECUTIONS_MAXIMALES_RETENUES = 9999;

export function estInteractif(famille) {
  return famille === 'fonction' || famille === 'bug';
}

export function nouvellePartie(date, famille = 'affiche') {
  return { date, famille, essais: [], executions: 0, reussi: false, abandon: false };
}

export function partieEstFinie(partie) {
  if (partie.reussi || partie.abandon) return true;
  return !estInteractif(partie.famille) && partie.essais.length >= ESSAIS_PAR_DEFI;
}

export function enregistrerExecution(partie, { reussis, total }) {
  if (partieEstFinie(partie) || !estInteractif(partie.famille)) return partie;
  return { ...partie, executions: Math.min(EXECUTIONS_MAXIMALES_RETENUES, partie.executions + 1), reussi: total > 0 && reussis === total };
}

export function abandonner(partie) {
  return partieEstFinie(partie) ? partie : { ...partie, abandon: true };
}

export function valeurLisible(json) {
  try {
    return JSON.stringify(JSON.parse(json));
  } catch {
    return String(json);
  }
}

export function essaisRestants(partie) {
  return partie.reussi ? 0 : ESSAIS_PAR_DEFI - partie.essais.length;
}

export function jouer(partie, proposition, defi) {
  const texte = String(proposition).slice(0, LONGUEUR_MAXIMALE_D_UNE_PROPOSITION);
  if (estInteractif(partie.famille) || partieEstFinie(partie) || normaliser(texte) === '') return partie;
  return { ...partie, essais: [...partie.essais, texte], reussi: sortieEstJuste(texte, defi.sortie) };
}

function veille(date) {
  const jour = new Date(`${date}T12:00:00Z`);
  jour.setUTCDate(jour.getUTCDate() - 1);
  return jour.toISOString().slice(0, 10);
}

// Une série continue tant que chaque jour est réussi ; aujourd'hui, pas encore joué, ne la casse pas.
export function serieEnCours(historique, aujourdHui) {
  let jour = historique[aujourdHui]?.reussi ? aujourdHui : veille(aujourdHui);
  let serie = 0;
  while (historique[jour]?.reussi) {
    serie += 1;
    jour = veille(jour);
  }
  return serie;
}

export function texteDePartage(defi, partie, serie) {
  if (estInteractif(partie.famille)) {
    const nom = partie.famille === 'bug' ? 'bug' : 'fonction';
    const score = partie.reussi ? `${partie.executions} exécution${partie.executions > 1 ? 's' : ''} ☕` : 'solution vue';
    return `Daily PHP #${defi.numero} · ${nom} · ${score} · série ${serie}\nhttps://var-dump.dev`;
  }
  const score = partie.reussi ? `${partie.essais.length}/${ESSAIS_PAR_DEFI}` : `X/${ESSAIS_PAR_DEFI}`;
  const cases = partie.essais.map((essai) => (sortieEstJuste(essai, defi.sortie) ? '☕' : '·')).join('');
  return `Daily PHP #${defi.numero} · ${score} ${cases} · série ${serie}\nhttps://var-dump.dev`;
}

export function lireHistorique(valeur) {
  if (!valeur || typeof valeur !== 'object' || Array.isArray(valeur)) return {};
  const historique = {};
  const recentes = Object.entries(valeur).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, JOURS_GARDES_DANS_L_HISTORIQUE);
  for (const [date, partie] of recentes) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !partie || typeof partie !== 'object') continue;
    const essais = Array.isArray(partie.essais) ? partie.essais.filter((e) => typeof e === 'string').slice(0, ESSAIS_PAR_DEFI).map((e) => e.slice(0, LONGUEUR_MAXIMALE_D_UNE_PROPOSITION)) : [];
    const famille = ['affiche', 'fonction', 'bug'].includes(partie.famille) ? partie.famille : 'affiche';
    const executions = Number.isInteger(partie.executions) ? Math.max(0, Math.min(EXECUTIONS_MAXIMALES_RETENUES, partie.executions)) : 0;
    historique[date] = { date, famille, essais, executions, reussi: partie.reussi === true, abandon: partie.abandon === true };
  }
  return historique;
}

export function redresserLesGuillemets(code) {
  return String(code).replace(/[‘’‚‛]/g, "'").replace(/[“”„‟]/g, '"');
}

export function lireBrouillon(valeur, date) {
  if (!valeur || typeof valeur !== 'object' || valeur.date !== date || typeof valeur.code !== 'string') return null;
  return valeur.code.slice(0, LONGUEUR_MAXIMALE_DU_BROUILLON);
}
