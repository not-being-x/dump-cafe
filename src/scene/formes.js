export function ellipseEnRangees({ cx, cy, rx, ry, couleur }) {
  return Array.from({ length: 2 * ry + 1 }, (_, rang) => {
    const dy = rang - ry;
    const demiLargeur = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / (ry + 0.5)) ** 2)));
    return { x: cx - demiLargeur, y: cy + dy, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur };
  });
}

export function trapezeEnRangees({ cx, y, hauteur, demiLargeurHaut, demiLargeurBas, couleur }) {
  return Array.from({ length: hauteur }, (_, rang) => {
    const proportion = hauteur === 1 ? 0 : rang / (hauteur - 1);
    const demiLargeur = Math.round(demiLargeurHaut + (demiLargeurBas - demiLargeurHaut) * proportion);
    return { x: cx - demiLargeur, y: y + rang, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur };
  });
}

export const MOTIFS = {
  quart: [[0, 0]],
  damier: [[0, 0], [1, 1]],
  'trois-quarts': [[0, 0], [1, 0], [0, 1]],
};

const PALIERS_D_OMBRE = ['quart', 'damier', 'trois-quarts'];

// Coin haut-droit le plus sombre si xEnHaut < xEnBas ; la limite descend en escalier, par bandes de `pas` rangées.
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

// legende : caractère → couleur de la palette, ou { couleur, classe } ; « . » et tout caractère absent restent transparents.
export function dessinDepuisGrille(lignes, legende) {
  const largeur = lignes[0]?.length ?? 0;
  if (lignes.some((ligne) => ligne.length !== largeur)) throw new Error('lignes de longueurs différentes');
  return lignes.flatMap((ligne, y) =>
    [...ligne.matchAll(/(.)\1*/g)].flatMap((suite) => {
      const entree = legende[suite[1]];
      if (!entree) return [];
      const { couleur, classe } = typeof entree === 'string' ? { couleur: entree } : entree;
      return [{ x: suite.index ?? 0, y, largeur: suite[0].length, hauteur: 1, couleur, ...(classe ? { classe } : {}) }];
    }),
  );
}
