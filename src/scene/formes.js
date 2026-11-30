// Ellipse pleine en rangées d'1 px : feuilles, pierres, toute forme ronde dessinée en rectangles.
export function ellipseEnRangees({ cx, cy, rx, ry, couleur }) {
  return Array.from({ length: 2 * ry + 1 }, (_, rang) => {
    const dy = rang - ry;
    const demiLargeur = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + 0.5)) ** 2)));
    return { x: cx - demiLargeur, y: cy + dy, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur };
  });
}

// Trapèze en rangées d'1 px, du haut (demiLargeurHaut) vers le bas (demiLargeurBas) : pot, abat-jour.
export function trapezeEnRangees({ cx, y, hauteur, demiLargeurHaut, demiLargeurBas, couleur }) {
  return Array.from({ length: hauteur }, (_, rang) => {
    const proportion = hauteur === 1 ? 0 : rang / (hauteur - 1);
    const demiLargeur = Math.round(demiLargeurHaut + (demiLargeurBas - demiLargeurHaut) * proportion);
    return { x: cx - demiLargeur, y: y + rang, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur };
  });
}

// Motifs de tramage sur une tuile de 2 × 2 : les pixels allumés de la couleur, le reste laisse voir ce qui est dessous.
// Rendus par un <pattern> SVG : un seul rectangle par palier, quelle que soit sa surface.
export const MOTIFS = {
  quart: [[0, 0]],
  damier: [[0, 0], [1, 1]],
  'trois-quarts': [[0, 0], [1, 0], [0, 1]],
};

// Ombre qui arrive progressivement : trois paliers tramés (25 %, 50 %, 75 %) côte à côte, de gauche à droite.
export function ombreEnPaliers({ x, y, largeurDuPalier, hauteur, couleur }) {
  return ['quart', 'damier', 'trois-quarts'].map((motif, rang) => ({
    x: x + rang * largeurDuPalier, y, largeur: largeurDuPalier, hauteur, couleur, motif,
  }));
}
