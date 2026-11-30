import { EPAISSEUR_DU_CADRE, FENETRE, FLAQUE, LAMPE, LARGEUR_SCENE, LUMIERE, TABLE } from './disposition.js';
import { bruitDeCellule } from './tirage.js';
import { couleurEnZones } from './tramage.js';

export { LAMPE, LUMIERE };

const Y_DU_PLATEAU = TABLE[0].y;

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

// L'abat-jour renvoie la lumière vers le bas : un cône de l'ampoule jusqu'au plateau.
function niveauDuCone(x, y, lampe, reglages) {
  const debutY = lampe.ampouleY + 1;
  if (y < debutY) return 0;
  const descente = y - debutY;
  const demiLargeur = reglages.cone.demiLargeurInitiale + descente * reglages.cone.ouverture;
  const ecart = Math.abs(x - lampe.x) / demiLargeur;
  if (ecart >= 1) return 0;
  return (1 - ecart) ** reglages.cone.douceur;
}

// Une lueur faible tout autour, plafonnée sous le palier vieux-rose même après le bruit : seul le cône y monte.
function niveauDeLaLueur(x, y, lampe, reglages) {
  const distance = Math.hypot(x - lampe.x, (y - lampe.ampouleY) * reglages.lueur.ecrasementVertical);
  const plafond = reglages.paliers.vieuxRose - reglages.amplitudeDuBruit - reglages.frange;
  return Math.min(plafond, Math.max(0, reglages.lueur.force * (1 - distance / reglages.lueur.rayon)));
}

// Rectangle hors duquel la lampe n'éclaire rien : la lueur, et le cône à hauteur du plateau.
function porteeDeLaLampe(lampe, reglages) {
  const demiLargeurDuCone = reglages.cone.demiLargeurInitiale + (Y_DU_PLATEAU - lampe.ampouleY) * reglages.cone.ouverture;
  const demiLargeur = Math.ceil(Math.max(reglages.lueur.rayon, demiLargeurDuCone));
  const demiHauteur = Math.ceil(reglages.lueur.rayon / reglages.lueur.ecrasementVertical);
  return {
    xMin: Math.max(0, lampe.x - demiLargeur),
    xMax: Math.min(LARGEUR_SCENE - 1, lampe.x + demiLargeur),
    yMin: Math.max(0, lampe.ampouleY - demiHauteur),
  };
}

// Niveau de lumière d'un pixel du mur, de 0 (pénombre) à 1 (au pied de l'ampoule), bord rendu irrégulier par le bruit.
export function niveauDeLumiere(x, y, lampe = LAMPE, reglages = LUMIERE) {
  if (y >= Y_DU_PLATEAU || estDansLeCadreDeLaFenetre(x, y)) return 0;
  const niveau = Math.max(niveauDuCone(x, y, lampe, reglages), niveauDeLaLueur(x, y, lampe, reglages));
  if (niveau === 0) return 0;
  const taille = reglages.tailleDesCellulesDeBruit;
  const bruit = (bruitDeCellule(Math.floor(x / taille), Math.floor(y / taille)) - 0.5) * 2 * reglages.amplitudeDuBruit;
  return Math.min(1, Math.max(0, niveau + bruit));
}

// Mur éclairé : ardoise (rien) → prune → vieux-rose, paliers pleins séparés d'une frange en damier.
export function couleurDeLaLumiere(x, y, lampe = LAMPE, reglages = LUMIERE) {
  const niveau = niveauDeLumiere(x, y, lampe, reglages);
  if (niveau === 0) return null;
  const zones = [
    { jusqua: 1 - reglages.paliers.vieuxRose, couleur: 'vieux-rose' },
    { jusqua: 1 - reglages.paliers.prune, couleur: 'prune' },
  ];
  return couleurEnZones(1 - niveau, zones, x, y, reglages.frange);
}

export function pixelsDeLaLumiere(lampe = LAMPE, reglages = LUMIERE) {
  const { xMin, xMax, yMin } = porteeDeLaLampe(lampe, reglages);
  const pixels = [];
  for (let y = yMin; y < Y_DU_PLATEAU; y += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const couleur = couleurDeLaLumiere(x, y, lampe, reglages);
      if (couleur) pixels.push({ x, y, couleur });
    }
  }
  return pixels;
}

// Flaque sur le plateau, dans le prolongement du cône : ambre, orange, puis bois sur le plateau dans l'ombre.
export function flaqueSurLePlateau(lampe = LAMPE) {
  const plateau = TABLE[0];
  const rectangles = [];
  for (let rang = 0; rang < plateau.hauteur; rang += 1) {
    const y = plateau.y + rang;
    const demiLargeur = FLAQUE.demiLargeur - rang * FLAQUE.retrecissementParRangee;
    const zones = [
      { jusqua: Math.round(demiLargeur * 0.3), couleur: 'ambre' },
      { jusqua: Math.round(demiLargeur * 0.65), couleur: 'orange' },
      { jusqua: demiLargeur, couleur: 'bois' },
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
