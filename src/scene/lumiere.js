import { EPAISSEUR_DU_CADRE, FENETRE, FLAQUE, HALO, HAUTEUR_SCENE, LAMPE, LARGEUR_SCENE, TABLE } from './disposition.js';
import { couleurEnZones } from './tramage.js';

export { LAMPE, HALO };

const Y_DU_PLATEAU = TABLE[0].y;
// Le halo est un peu écrasé verticalement : la lumière de l'abat-jour s'étale sur le mur.
const ECRASEMENT_VERTICAL = 1.2;

export function rayonDuHalo(halo = HALO) {
  return halo.rayonPlein;
}

// Socle, pied fin, abat-jour en escalier (bord bas orange), ampoule sous l'abat-jour.
export function formesDeLaLampe({ x, abatJourY, abatJourHauteur, ampouleY, socleY } = LAMPE) {
  const marches = Array.from({ length: abatJourHauteur }, (_, rang) => {
    const demiLargeur = 3 + rang;
    return { x: x - demiLargeur, y: abatJourY + rang, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur: 'bois' };
  });
  const demiBase = 2 + abatJourHauteur;
  return [
    { x: x - 1, y: abatJourY - 1, largeur: 3, hauteur: 1, couleur: 'bois' },
    ...marches,
    { x: x - demiBase, y: abatJourY + abatJourHauteur - 1, largeur: 2 * demiBase + 1, hauteur: 1, couleur: 'orange' },
    { x, y: ampouleY + 2, largeur: 1, hauteur: socleY - (ampouleY + 2), couleur: 'encre' },
    { x: x - 2, y: ampouleY, largeur: 5, hauteur: 1, couleur: 'ambre' },
    { x: x - 1, y: ampouleY, largeur: 3, hauteur: 2, couleur: 'creme' },
    { x: x - 6, y: socleY, largeur: 13, hauteur: Y_DU_PLATEAU - socleY, couleur: 'encre' },
    { x: x - 6, y: socleY, largeur: 13, hauteur: 1, couleur: 'ardoise' },
    { x: x - 6, y: socleY, largeur: 2, hauteur: 1, couleur: 'orange' },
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

function distanceALAmpoule(x, y, lampe) {
  return Math.hypot(x - lampe.x, (y - lampe.ampouleY) * ECRASEMENT_VERTICAL);
}

// Le halo éclaire le mur (prune → vieux-rose) ; null : le mur reste tel quel.
export function couleurDuHalo(x, y, lampe = LAMPE, halo = HALO) {
  if (y >= Y_DU_PLATEAU || estDansLeCadreDeLaFenetre(x, y)) return null;
  return couleurEnZones(distanceALAmpoule(x, y, lampe), [{ jusqua: halo.rayonPlein, couleur: 'vieux-rose' }], x, y, halo.largeurDeFrange);
}

export function pixelsDuHalo(lampe = LAMPE, halo = HALO) {
  const rayon = rayonDuHalo(halo);
  const pixels = [];
  for (let y = Math.max(0, lampe.ampouleY - rayon); y < Math.min(HAUTEUR_SCENE, lampe.ampouleY + rayon); y += 1) {
    for (let x = Math.max(0, lampe.x - rayon); x <= Math.min(LARGEUR_SCENE - 1, lampe.x + rayon); x += 1) {
      const couleur = couleurDuHalo(x, y, lampe, halo);
      if (couleur) pixels.push({ x, y, couleur });
    }
  }
  return pixels;
}

// Flaque de lumière sur le plateau autour du socle : ambre au centre, puis orange, frange en damier vers le bois.
export function flaqueSurLePlateau(lampe = LAMPE) {
  const plateau = TABLE[0];
  const rectangles = [];
  for (let rang = 0; rang < plateau.hauteur; rang += 1) {
    const y = plateau.y + rang;
    const demiLargeur = FLAQUE.demiLargeur - rang * FLAQUE.retrecissementParRangee;
    const zones = [
      { jusqua: Math.round(demiLargeur * 0.35), couleur: 'ambre' },
      { jusqua: demiLargeur, couleur: 'orange' },
    ];
    for (let x = lampe.x - demiLargeur; x <= lampe.x + demiLargeur; x += 1) {
      const couleur = couleurEnZones(Math.abs(x - lampe.x), zones, x, y);
      if (couleur) rectangles.push({ x, y, largeur: 1, hauteur: 1, couleur });
    }
  }
  return rectangles;
}

export function decorDeLaLumiere(lampe = LAMPE) {
  return [...flaqueSurLePlateau(lampe), ...formesDeLaLampe(lampe)];
}
