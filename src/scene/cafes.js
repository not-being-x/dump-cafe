// Même délai que public/cafes.php : un café refusé par le serveur ne doit pas s'annoncer comme servi.
export const DELAI_ENTRE_DEUX_CAFES_EN_MS = 20_000;
export const EVENEMENT_CAFE_SERVI = 'cafe-servi';

const ESPACE_INSECABLE = ' ';

export function formaterLeCompteur(nombre) {
  if (!Number.isInteger(nombre) || nombre < 0) return 'un café servi';
  const enChiffres = String(nombre).replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_INSECABLE);
  return nombre <= 1 ? `${enChiffres} café servi` : `${enChiffres} cafés servis`;
}

export function totalPourLArdoise(nombre) {
  if (!Number.isInteger(nombre) || nombre < 0) return '-';
  if (nombre < 10_000) return formaterLeCompteur(nombre).split(' ')[0];
  if (nombre < 1_000_000) return `${Math.floor(nombre / 1000)}${ESPACE_INSECABLE}k`;
  return `${Math.floor(nombre / 1_000_000)}${ESPACE_INSECABLE}M`;
}

export function peutServir(dernierServiceEnMs, maintenantEnMs, delaiEnMs = DELAI_ENTRE_DEUX_CAFES_EN_MS) {
  return dernierServiceEnMs === null || maintenantEnMs - dernierServiceEnMs >= delaiEnMs;
}
