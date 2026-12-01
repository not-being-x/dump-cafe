import { LIEN_GITHUB } from './liens.js';

// Le tableau noir, page de démarrage (V2, décision 0015) : favoris, heure et date, progression AniList.
export const FAVORIS_PAR_DEFAUT = [{ texte: 'github', adresse: LIEN_GITHUB }];
export const NOMBRE_MAXIMAL_DE_FAVORIS = 12;
const LONGUEUR_MAXIMALE_DU_TEXTE = 20;
const LONGUEUR_MAXIMALE_DE_L_ADRESSE = 200;

// Un favori sûr ou null : texte de 1 à 20 caractères, adresse http(s) seulement (jamais javascript: ni data:).
export function normaliserFavori(texte, adresse) {
  if (typeof texte !== 'string' || typeof adresse !== 'string') return null;
  const texteNettoye = texte.trim().replace(/\s+/g, ' ');
  const adresseNettoyee = adresse.trim();
  if (texteNettoye.length === 0 || texteNettoye.length > LONGUEUR_MAXIMALE_DU_TEXTE) return null;
  if (adresseNettoyee.length === 0 || adresseNettoyee.length > LONGUEUR_MAXIMALE_DE_L_ADRESSE) return null;
  let url;
  try {
    url = new URL(adresseNettoyee);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  return { texte: texteNettoye, adresse: url.href };
}

export function ajouterFavori(favoris, texte, adresse) {
  const favori = normaliserFavori(texte, adresse);
  if (!favori || favoris.length >= NOMBRE_MAXIMAL_DE_FAVORIS) return favoris;
  return [...favoris, favori];
}

export function retirerFavori(favoris, rang) {
  return favoris.filter((_, i) => i !== rang);
}

// sens : -1 pour monter, +1 pour descendre ; rien ne bouge aux extrémités.
export function deplacerFavori(favoris, rang, sens) {
  const cible = rang + sens;
  if (rang < 0 || rang >= favoris.length || cible < 0 || cible >= favoris.length) return favoris;
  const copie = [...favoris];
  [copie[rang], copie[cible]] = [copie[cible], copie[rang]];
  return copie;
}

// Ce qui vient du stockage du navigateur est relu et filtré ; une liste absente ou abîmée redonne la liste par défaut.
export function lireFavoris(brut) {
  if (!Array.isArray(brut)) return FAVORIS_PAR_DEFAUT;
  return brut
    .map((favori) => (favori && typeof favori === 'object' ? normaliserFavori(favori.texte, favori.adresse) : null))
    .filter((favori) => favori !== null)
    .slice(0, NOMBRE_MAXIMAL_DE_FAVORIS);
}

export function formaterLHeure(date) {
  return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(date);
}

export function formaterLaDate(date) {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}

export function ligneDeProgression({ episode, total }) {
  if (!Number.isInteger(episode) || episode < 0) return '';
  return Number.isInteger(total) && total > 0 ? `épisode ${episode} / ${total}` : `épisode ${episode}`;
}
