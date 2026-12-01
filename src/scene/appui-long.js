// Appui long (étape 8) : au toucher, un doigt posé 500 ms sans bouger ouvre les commandes secondaires d'un objet.
export const DELAI_DE_L_APPUI_LONG_EN_MS = 500;
export const TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS = 8;

// Au-delà de la tolérance, le doigt glisse : ce n'est plus un appui long.
export function aBouge(depart, point, tolerance = TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS) {
  return Math.hypot(point.x - depart.x, point.y - depart.y) > tolerance;
}

// Au toucher ou au stylet, pas de double-clic à attendre : le tap agit tout de suite.
export function agitSansAttendre(typeDePointeur) {
  return typeDePointeur === 'touch' || typeDePointeur === 'pen';
}
