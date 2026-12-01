export const DELAI_DE_L_APPUI_LONG_EN_MS = 500;
export const TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS = 8;

export function aBouge(depart, point, tolerance = TOLERANCE_DE_L_APPUI_LONG_EN_PIXELS) {
  return Math.hypot(point.x - depart.x, point.y - depart.y) > tolerance;
}

export function agitSansAttendre(typeDePointeur) {
  return typeDePointeur === 'touch' || typeDePointeur === 'pen';
}
