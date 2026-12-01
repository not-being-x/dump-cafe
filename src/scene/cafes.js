// Cafés servis à tous (étape 7) : formatage du compteur et anti-répétition côté navigateur.
// Même délai que le comptoir (public/cafes.php) : un café refusé par le serveur ne s'annonce pas comme servi.
export const DELAI_ENTRE_DEUX_CAFES_EN_MS = 20_000;
// Événement de page émis par la tasse : la vapeur (effet WebGL) se ravive, sans que la tasse touche à son calque.
export const EVENEMENT_CAFE_SERVI = 'cafe-servi';

// Espace insécable entre les milliers : le compteur ne se coupe jamais en deux lignes.
const ESPACE_INSECABLE = ' ';

export function formaterLeCompteur(nombre) {
  if (!Number.isInteger(nombre) || nombre < 0) return 'un café servi';
  const enChiffres = String(nombre).replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_INSECABLE);
  return nombre <= 1 ? `${enChiffres} café servi` : `${enChiffres} cafés servis`;
}

// L'ardoise est étroite : jusqu'à 9 999 en entier, puis en milliers (« 12 k ») et en millions (« 3 M »).
export function totalPourLArdoise(nombre) {
  if (!Number.isInteger(nombre) || nombre < 0) return '-';
  if (nombre < 10_000) return formaterLeCompteur(nombre).split(' ')[0];
  if (nombre < 1_000_000) return `${Math.floor(nombre / 1000)}${ESPACE_INSECABLE}k`;
  return `${Math.floor(nombre / 1_000_000)}${ESPACE_INSECABLE}M`;
}

export function peutServir(dernierServiceEnMs, maintenantEnMs, delaiEnMs = DELAI_ENTRE_DEUX_CAFES_EN_MS) {
  return dernierServiceEnMs === null || maintenantEnMs - dernierServiceEnMs >= delaiEnMs;
}
