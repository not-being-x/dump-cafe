import { DALLE_DU_LAPTOP_DANS_LA_SCENE, EPAISSEUR_DU_CADRE, FENETRE, FLAQUE, LAMPE, LARGEUR_SCENE, LUMIERE, TABLE } from './disposition.js';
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

// L'abat-jour renvoie la lumière vers le bas : un faisceau de l'ampoule jusqu'au plateau,
// plus clair près de l'ampoule et sur son axe, qui s'atténue vers la table et vers ses bords.
function niveauDuCone(x, y, lampe, reglages) {
  const debutY = lampe.ampouleY + 1;
  if (y < debutY) return 0;
  const descente = y - debutY;
  const demiLargeur = reglages.cone.demiLargeurInitiale + descente * reglages.cone.ouverture;
  const ecart = Math.abs(x - lampe.x) / demiLargeur;
  if (ecart >= 1) return 0;
  const attenuation = 1 - reglages.cone.attenuationVersLaTable * (descente / (Y_DU_PLATEAU - debutY));
  return (1 - ecart) ** reglages.cone.douceur * attenuation;
}

// Une aura chaude autour de l'abat-jour, qui décroît avec la distance.
function niveauDeLaLueur(x, y, lampe, reglages) {
  const distance = Math.hypot(x - lampe.x, (y - lampe.ampouleY) * reglages.lueur.ecrasementVertical);
  return Math.max(0, reglages.lueur.force * (1 - distance / reglages.lueur.rayon));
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

// Niveau de lumière d'un pixel du mur, de 0 (pénombre) à 1 (au pied de l'ampoule).
export function niveauDeLumiere(x, y, lampe = LAMPE, reglages = LUMIERE) {
  if (y >= Y_DU_PLATEAU || estDansLeCadreDeLaFenetre(x, y)) return 0;
  return Math.min(1, Math.max(niveauDuCone(x, y, lampe, reglages), niveauDeLaLueur(x, y, lampe, reglages)));
}

// Vieux-rose près de l'ampoule, prune (à peine plus chaud que le mur) dans le reste du faisceau,
// chaque passage fondu en damier : pas de contour net, pas d'aplat uniforme.
export function couleurDeLaLumiere(x, y, lampe = LAMPE, reglages = LUMIERE) {
  const niveau = niveauDeLumiere(x, y, lampe, reglages);
  if (niveau === 0) return null;
  const zones = [
    { jusqua: 1 - reglages.seuils.chaud, couleur: 'vieux-rose' },
    { jusqua: 1 - reglages.seuils.doux, couleur: 'prune' },
  ];
  return couleurEnZones(1 - niveau, zones, x, y, reglages.fondu);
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

// L'écran du laptop éclaire aussi la table juste devant lui : une lueur bleutée tramée qui s'estompe vers l'avant.
export function lueurDeLEcran(dalle = DALLE_DU_LAPTOP_DANS_LA_SCENE) {
  const centre = dalle.x + Math.floor(dalle.largeur / 2);
  const plateau = TABLE[0];
  return [
    { demiLargeur: 18, motif: 'damier' },
    { demiLargeur: 14, motif: 'quart' },
  ].map(({ demiLargeur, motif }, rang) => ({
    x: centre - demiLargeur, y: plateau.y + rang * 2, largeur: 2 * demiLargeur + 1, hauteur: 2, couleur: 'bleu-acier', motif,
  }));
}

export function decorDeLaLumiere(lampe = LAMPE) {
  return [...flaqueSurLePlateau(lampe), ...lueurDeLEcran(), ...formesDeLaLampe(lampe)];
}
