import { EPAISSEUR_DU_CADRE, FENETRE, FLAQUE, HAUTEUR_SCENE, LAMPE, LARGEUR_SCENE, RAYON_DU_HALO, TABLE } from './disposition.js';
import { couleurTramee } from './tramage.js';

export { LAMPE, RAYON_DU_HALO };

const Y_DU_PLATEAU = TABLE[0].y;

export function formesDeLaLampe({ x, rosaceY, abatJourY, abatJourHauteur, ampouleY } = LAMPE) {
  const marches = Array.from({ length: abatJourHauteur }, (_, rang) => {
    const demiLargeur = 3 + rang;
    return { x: x - demiLargeur, y: abatJourY + rang, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur: 'bois' };
  });
  const demiBase = 2 + abatJourHauteur;
  return [
    { x: x - 2, y: rosaceY, largeur: 5, hauteur: 2, couleur: 'encre' },
    { x, y: rosaceY + 2, largeur: 1, hauteur: abatJourY - 1 - (rosaceY + 2), couleur: 'encre' },
    { x: x - 1, y: abatJourY - 1, largeur: 3, hauteur: 1, couleur: 'encre' },
    ...marches,
    { x: x - demiBase, y: abatJourY + abatJourHauteur - 1, largeur: 2 * demiBase + 1, hauteur: 1, couleur: 'orange' },
    { x: x - 2, y: ampouleY, largeur: 5, hauteur: 1, couleur: 'ambre' },
    { x: x - 1, y: ampouleY, largeur: 3, hauteur: 2, couleur: 'creme' },
  ];
}

const CADRE_DE_LA_FENETRE = {
  x: FENETRE.x - EPAISSEUR_DU_CADRE,
  y: FENETRE.y - EPAISSEUR_DU_CADRE,
  largeur: FENETRE.largeur + 2 * EPAISSEUR_DU_CADRE,
  hauteur: FENETRE.hauteur + 2 * EPAISSEUR_DU_CADRE,
};

function estDansLeCadreDeLaFenetre(x, y) {
  const c = CADRE_DE_LA_FENETRE;
  return x >= c.x && x < c.x + c.largeur && y >= c.y && y < c.y + c.hauteur;
}

// Le halo éclaire le mur (prune → vieux-rose) ; null : le mur reste tel quel.
export function couleurDuHalo(x, y, lampe = LAMPE) {
  if (y >= Y_DU_PLATEAU || estDansLeCadreDeLaFenetre(x, y)) return null;
  const distance = Math.hypot(x - lampe.x, (y - lampe.ampouleY) * 1.2);
  if (distance >= RAYON_DU_HALO) return null;
  const niveau = (1 - distance / RAYON_DU_HALO) ** 1.4 * 1.3;
  const couleur = couleurTramee(niveau, ['prune', 'vieux-rose'], x, y);
  return couleur === 'prune' ? null : couleur;
}

export function pixelsDuHalo(lampe = LAMPE) {
  const pixels = [];
  for (let y = Math.max(0, lampe.ampouleY - RAYON_DU_HALO); y < Math.min(HAUTEUR_SCENE, lampe.ampouleY + RAYON_DU_HALO); y += 1) {
    for (let x = Math.max(0, lampe.x - RAYON_DU_HALO); x <= Math.min(LARGEUR_SCENE - 1, lampe.x + RAYON_DU_HALO); x += 1) {
      const couleur = couleurDuHalo(x, y, lampe);
      if (couleur) pixels.push({ x, y, couleur });
    }
  }
  return pixels;
}

// Flaque de lumière sur le plateau, sous la lampe : bois → orange, plus étroite vers le bord avant.
export function flaqueSurLePlateau(lampe = LAMPE) {
  const plateau = TABLE[0];
  const rectangles = [];
  for (let rang = 0; rang < plateau.hauteur; rang += 1) {
    const y = plateau.y + rang;
    const demiLargeur = FLAQUE.demiLargeur - rang * FLAQUE.retrecissementParRangee;
    for (let x = lampe.x - demiLargeur; x <= lampe.x + demiLargeur; x += 1) {
      const niveau = (1 - Math.abs(x - lampe.x) / demiLargeur) * 1.2;
      const couleur = couleurTramee(niveau, ['bois', 'orange', 'ambre'], x, y);
      if (couleur !== 'bois') rectangles.push({ x, y, largeur: 1, hauteur: 1, couleur });
    }
  }
  return rectangles;
}

export function decorDeLaLumiere(lampe = LAMPE) {
  return [...flaqueSurLePlateau(lampe), ...formesDeLaLampe(lampe)];
}
