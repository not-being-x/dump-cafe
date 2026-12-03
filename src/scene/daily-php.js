export const LONGUEUR_MAXIMALE_DU_BROUILLON = 4000;
const EXECUTIONS_MAXIMALES_RETENUES = 9999;
const JOURS_GARDES_DANS_L_HISTORIQUE = 400;
// « affiche » n'existe plus (décision 0019) mais reste lisible dans l'historique : une partie réussie compte toujours dans la série.
const FAMILLES_CONNUES = ['fonction', 'bug', 'affiche'];

export function dateLocale(maintenant) {
  const deuxChiffres = (n) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deuxChiffres(maintenant.getMonth() + 1)}-${deuxChiffres(maintenant.getDate())}`;
}

export function defiDuJour(defis, date) {
  return defis.find((defi) => defi.date === date) ?? null;
}

export const NIVEAUX = ['facile', 'moyen', 'difficile'];
// Index = jour de la semaine (0 dimanche) : facile lundi et mardi, moyen du mercredi au vendredi, difficile le week-end.
const NIVEAU_PAR_JOUR = ['difficile', 'facile', 'facile', 'moyen', 'moyen', 'moyen', 'difficile'];

export function niveauDuJour(date) {
  return NIVEAU_PAR_JOUR[new Date(`${date}T12:00:00Z`).getUTCDay()];
}

export function niveauDuDefi(defi) {
  return defi.niveau ?? niveauDuJour(defi.date);
}

export function nouvellePartie(date, famille, modele) {
  return { date, famille, modele, executions: 0, reussi: false, abandon: false };
}

// Une réussite d'une ancienne famille, le même jour, reste acquise pour la série, sans clore le nouveau défi.
export function partiePourLeDefi(historique, defi, date) {
  const enregistree = historique[date];
  const memeDefi = enregistree?.famille === defi.famille && (enregistree.modele === undefined || enregistree.modele === defi.modele);
  if (memeDefi) return enregistree;
  const acquis = enregistree?.reussi === true || enregistree?.acquis === true;
  const neuve = nouvellePartie(date, defi.famille, defi.modele);
  return acquis ? { ...neuve, acquis: true } : neuve;
}

const jourCompte = (partie) => partie?.reussi === true || partie?.acquis === true;

export function partieEstFinie(partie) {
  return partie.reussi || partie.abandon;
}

export function enregistrerExecution(partie, { reussis, total }) {
  if (partieEstFinie(partie)) return partie;
  return { ...partie, executions: Math.min(EXECUTIONS_MAXIMALES_RETENUES, partie.executions + 1), reussi: total > 0 && reussis === total };
}

export function abandonner(partie) {
  return partieEstFinie(partie) ? partie : { ...partie, abandon: true };
}

// Sans JSON.parse : il réordonnerait les clés numériques, et deux valeurs différentes sembleraient identiques.
export function valeurLisible(json) {
  return String(json)
    .replace(/\\u([0-9a-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replaceAll('\\/', '/');
}

function veille(date) {
  const jour = new Date(`${date}T12:00:00Z`);
  jour.setUTCDate(jour.getUTCDate() - 1);
  return jour.toISOString().slice(0, 10);
}

// Une série continue tant que chaque jour est réussi ; aujourd'hui, pas encore joué, ne la casse pas.
export function serieEnCours(historique, aujourdHui) {
  let jour = jourCompte(historique[aujourdHui]) ? aujourdHui : veille(aujourdHui);
  let serie = 0;
  while (jourCompte(historique[jour])) {
    serie += 1;
    jour = veille(jour);
  }
  return serie;
}

export function texteDePartage(defi, partie, serie) {
  const score = partie.reussi ? `${partie.executions} exécution${partie.executions > 1 ? 's' : ''} ☕` : 'solution vue';
  return `Daily PHP #${defi.numero} · ${defi.famille} · ${niveauDuDefi(defi)} · ${score} · série ${serie}\nhttps://var-dump.dev`;
}

export function lireHistorique(valeur) {
  if (!valeur || typeof valeur !== 'object' || Array.isArray(valeur)) return {};
  const historique = {};
  const recentes = Object.entries(valeur).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, JOURS_GARDES_DANS_L_HISTORIQUE);
  for (const [date, partie] of recentes) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !partie || typeof partie !== 'object') continue;
    const famille = FAMILLES_CONNUES.includes(partie.famille) ? partie.famille : 'affiche';
    const executions = Number.isInteger(partie.executions) ? Math.max(0, Math.min(EXECUTIONS_MAXIMALES_RETENUES, partie.executions)) : 0;
    historique[date] = { date, famille, executions, reussi: partie.reussi === true, abandon: partie.abandon === true };
    if (partie.acquis === true) historique[date].acquis = true;
    if (typeof partie.modele === 'string' && /^[a-z0-9-]{1,40}$/.test(partie.modele)) historique[date].modele = partie.modele;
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
