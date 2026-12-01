import { PAYSAGE } from './composition.js';
import { EPAISSEUR_DU_CADRE, FLAQUE, LAMPE, LUMIERE } from './disposition.js';
import { couleurEnZones } from './tramage.js';

export { LAMPE, LUMIERE };

const DEMI_LARGEURS_DE_L_ABAT_JOUR = [3, 5, 6, 7, 8, 8, 9];
const DECALAGES_DE_LA_TIGE = [0, 0, -1, -1, -2, -2, -3, -4, -3, -3, -2, -2, -1, -1, 0, 0];

export function formesDeLaLampe(composition = PAYSAGE) {
  const { x, abatJourY, abatJourHauteur, ampouleY, socleY } = composition.lampe;
  const abatJour = DEMI_LARGEURS_DE_L_ABAT_JOUR.slice(0, abatJourHauteur).flatMap((demiLargeur, rang) => {
    const y = abatJourY + rang;
    const rangee = [
      { x: x - demiLargeur, y, largeur: 2 * demiLargeur + 1, hauteur: 1, couleur: 'bois' },
      { x: x + demiLargeur, y, largeur: 1, hauteur: 1, couleur: 'vieux-rose' },
    ];
    if (rang >= 1 && rang <= 3) rangee.push({ x: x - demiLargeur, y, largeur: 1, hauteur: 1, couleur: 'ambre' });
    return rangee;
  });
  const demiBase = 2 + abatJourHauteur;
  const debutDeLaTige = ampouleY + 2;
  const tige = DECALAGES_DE_LA_TIGE.slice(0, socleY - debutDeLaTige).map((decalage, rang) => ({
    x: x + decalage,
    y: debutDeLaTige + rang,
    largeur: 1,
    hauteur: 1,
    couleur: 'encre',
  }));
  const coude = DECALAGES_DE_LA_TIGE.indexOf(Math.min(...DECALAGES_DE_LA_TIGE));
  return [
    { x: x - 1, y: abatJourY - 1, largeur: 3, hauteur: 1, couleur: 'bois' },
    ...abatJour,
    { x: x - demiBase, y: abatJourY + abatJourHauteur - 1, largeur: 2 * demiBase + 1, hauteur: 1, couleur: 'orange' },
    ...tige,
    { x: x - 4, y: debutDeLaTige + coude - 1, largeur: 2, hauteur: 2, couleur: 'bois' },
    { x: x - 2, y: ampouleY, largeur: 5, hauteur: 1, couleur: 'ambre' },
    { x: x - 1, y: ampouleY, largeur: 3, hauteur: 2, couleur: 'creme' },
    { x: x - 6, y: socleY, largeur: 13, hauteur: composition.yDuPlateau - socleY, couleur: 'encre' },
    { x: x - 6, y: socleY, largeur: 13, hauteur: 1, couleur: 'ardoise' },
    { x: x - 6, y: socleY, largeur: 2, hauteur: 1, couleur: 'orange' },
    { x: x + 3, y: socleY - 1, largeur: 2, hauteur: 1, couleur: 'rouge' },
  ];
}

function estDansLeCadreDeLaFenetre(x, y, { fenetre }) {
  const e = EPAISSEUR_DU_CADRE;
  return x >= fenetre.x - e && x < fenetre.x + fenetre.largeur + e && y >= fenetre.y - e && y < fenetre.y + fenetre.hauteur + e;
}

function niveauDuCone(x, y, { lampe, yDuPlateau }, reglages) {
  const debutY = lampe.ampouleY + 1;
  if (y < debutY) return 0;
  const descente = y - debutY;
  const demiLargeur = reglages.cone.demiLargeurInitiale + descente * reglages.cone.ouverture;
  const ecart = Math.abs(x - lampe.x) / demiLargeur;
  if (ecart >= 1) return 0;
  const attenuation = 1 - reglages.cone.attenuationVersLaTable * (descente / (yDuPlateau - debutY));
  return (1 - ecart) ** reglages.cone.douceur * attenuation;
}

function niveauDeLaLueur(x, y, { lampe }, reglages) {
  const distance = Math.hypot(x - lampe.x, (y - lampe.ampouleY) * reglages.lueur.ecrasementVertical);
  return Math.max(0, reglages.lueur.force * (1 - distance / reglages.lueur.rayon));
}

function porteeDeLaLampe({ lampe, yDuPlateau, taille }, reglages) {
  const demiLargeurDuCone = reglages.cone.demiLargeurInitiale + (yDuPlateau - lampe.ampouleY) * reglages.cone.ouverture;
  const demiLargeur = Math.ceil(Math.max(reglages.lueur.rayon, demiLargeurDuCone));
  const demiHauteur = Math.ceil(reglages.lueur.rayon / reglages.lueur.ecrasementVertical);
  return {
    xMin: Math.max(0, lampe.x - demiLargeur),
    xMax: Math.min(taille.largeur - 1, lampe.x + demiLargeur),
    yMin: Math.max(0, lampe.ampouleY - demiHauteur),
  };
}

export function niveauDeLumiere(x, y, composition = PAYSAGE, reglages = LUMIERE) {
  if (y >= composition.yDuPlateau || estDansLeCadreDeLaFenetre(x, y, composition)) return 0;
  return Math.min(1, Math.max(niveauDuCone(x, y, composition, reglages), niveauDeLaLueur(x, y, composition, reglages)));
}

export function couleurDeLaLumiere(x, y, composition = PAYSAGE, reglages = LUMIERE) {
  const niveau = niveauDeLumiere(x, y, composition, reglages);
  if (niveau === 0) return null;
  const zones = [
    { jusqua: 1 - reglages.seuils.chaud, couleur: 'vieux-rose' },
    { jusqua: 1 - reglages.seuils.doux, couleur: 'prune' },
  ];
  return couleurEnZones(1 - niveau, zones, x, y, reglages.fondu);
}

export function pixelsDeLaLumiere(composition = PAYSAGE, reglages = LUMIERE) {
  const { xMin, xMax, yMin } = porteeDeLaLampe(composition, reglages);
  const pixels = [];
  for (let y = yMin; y < composition.yDuPlateau; y += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const couleur = couleurDeLaLumiere(x, y, composition, reglages);
      if (couleur) pixels.push({ x, y, couleur });
    }
  }
  return pixels;
}

export function flaqueSurLePlateau(composition = PAYSAGE) {
  const { lampe } = composition;
  const plateau = composition.table[0];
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

export function lueurDeLEcran(composition = PAYSAGE) {
  const dalle = composition.dalleDuLaptop;
  const centre = dalle.x + Math.floor(dalle.largeur / 2);
  const plateau = composition.table[0];
  return [
    { demiLargeur: 18, motif: 'damier' },
    { demiLargeur: 14, motif: 'quart' },
  ].map(({ demiLargeur, motif }, rang) => ({
    x: centre - demiLargeur, y: plateau.y + rang * 2, largeur: 2 * demiLargeur + 1, hauteur: 2, couleur: 'bleu-acier', motif,
  }));
}

export function decorDeLaLumiere(composition = PAYSAGE) {
  return [...flaqueSurLePlateau(composition), ...lueurDeLEcran(composition), ...formesDeLaLampe(composition)];
}
