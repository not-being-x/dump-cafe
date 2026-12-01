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

export function nouvellePartie(date) {
  return { date, essais: [], reussi: false };
}

export function partieEstFinie(partie) {
  return partie.reussi || partie.essais.length >= ESSAIS_PAR_DEFI;
}

export function essaisRestants(partie) {
  return partie.reussi ? 0 : ESSAIS_PAR_DEFI - partie.essais.length;
}

export function jouer(partie, proposition, defi) {
  const texte = String(proposition).slice(0, LONGUEUR_MAXIMALE_D_UNE_PROPOSITION);
  if (partieEstFinie(partie) || normaliser(texte) === '') return partie;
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
    historique[date] = { date, essais, reussi: partie.reussi === true };
  }
  return historique;
}
