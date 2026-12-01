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

const PALIERS_D_OMBRE = ['quart', 'damier', 'trois-quarts'];

// Ombre en diagonale dans un cadre largeur × hauteur : elle commence à xEnHaut sur la première rangée et à xEnBas sur
// la dernière (coin haut-droit le plus sombre si xEnHaut < xEnBas). Trois paliers tramés puis un aplat, par bandes
// de `pas` rangées : la limite descend en escalier au lieu de colonnes verticales qui feraient une grille.
export function ombreEnDiagonale({ largeur, hauteur, xEnHaut, xEnBas, largeurDuPalier, couleur, pas = 2 }) {
  const rectangles = [];
  for (let y = 0; y < hauteur; y += pas) {
    const hauteurDeBande = Math.min(pas, hauteur - y);
    const debut = Math.round(xEnHaut + (xEnBas - xEnHaut) * (y / Math.max(1, hauteur - pas)));
    const morceaux = [
      ...PALIERS_D_OMBRE.map((motif, rang) => ({ de: debut + rang * largeurDuPalier, a: debut + (rang + 1) * largeurDuPalier, motif })),
      { de: debut + PALIERS_D_OMBRE.length * largeurDuPalier, a: largeur, motif: undefined },
    ];
    for (const { de, a, motif } of morceaux) {
      const gauche = Math.max(0, de);
      const droite = Math.min(largeur, a);
      if (droite <= gauche) continue;
      const rectangle = { x: gauche, y, largeur: droite - gauche, hauteur: hauteurDeBande, couleur };
      rectangles.push(motif ? { ...rectangle, motif } : rectangle);
    }
  }
  return rectangles;
}

// Un petit dessin en lignes de texte (« # » plein, autre caractère vide) devient des rectangles, un par suite de « # ».
export function motifEnRectangles(lignes, couleur, { x = 0, y = 0 } = {}) {
  return lignes.flatMap((ligne, rangee) =>
    [...ligne.matchAll(/#+/g)].map((suite) => ({ x: x + (suite.index ?? 0), y: y + rangee, largeur: suite[0].length, hauteur: 1, couleur })),
  );
}
