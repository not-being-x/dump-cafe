import { COMPOSITIONS, EPAISSEUR_DU_CADRE, COULEUR_DU_MUR, FORMES_DE_L_ARDOISE, PAYSAGE } from './composition.js';
import { couleur as valeurDeCouleur } from './palette.js';

// Les positions viennent des compositions (src/scene/composition.js) : bureau (paysage) et téléphone tenu droit
// (portrait). Les noms ci-dessous désignent la composition paysage, la référence ; les fonctions prennent la composition.
export { COMPOSITIONS, COULEUR_DU_MUR, EPAISSEUR_DU_CADRE };

export const LARGEUR_SCENE = PAYSAGE.taille.largeur;
export const HAUTEUR_SCENE = PAYSAGE.taille.hauteur;
export const FENETRE = PAYSAGE.fenetre;
export const APPUI_DE_FENETRE = PAYSAGE.appui;
export const Y_DU_PLATEAU = PAYSAGE.yDuPlateau;
export const LAMPE = PAYSAGE.lampe;
export const MUR = PAYSAGE.mur;
export const TABLE = PAYSAGE.table;
export const DECOR = PAYSAGE.decor;
export const OBJETS = PAYSAGE.objets;
export const DALLE_DU_LAPTOP_DANS_LA_SCENE = PAYSAGE.dalleDuLaptop;
export const MINUTEUR_DE_L_HORLOGE = PAYSAGE.minuteur;
export const VAPEUR = PAYSAGE.vapeur;
export const INDICATEUR_DE_VOLUME = PAYSAGE.indicateurDeVolume;
export const NOTES_DE_LA_RADIO = PAYSAGE.notesDeLaRadio;
export const CREDITS_DE_LA_RADIO = PAYSAGE.creditsDeLaRadio;
export const ARDOISE_DU_COMPTOIR = { ...PAYSAGE.ardoise, formes: FORMES_DE_L_ARDOISE };
export const CRAIE_DE_L_ARDOISE = PAYSAGE.craie;
export const BANDES_DU_PROLONGEMENT = PAYSAGE.bandesDuProlongement;
export { FORMES_DE_L_ARDOISE };

// Lumière sur le mur : un faisceau vers le bas sous l'abat-jour, plus clair près de l'ampoule, et une aura discrète.
// Niveau (0 à 1) → couleur : vieux-rose au-dessus du seuil chaud (près de l'ampoule), prune au-dessus du seuil doux,
// chaque passage (vieux-rose → prune → mur) fondu en damier sur la largeur du fondu.
export const LUMIERE = {
  cone: { demiLargeurInitiale: 5, ouverture: 1.6, douceur: 0.7, attenuationVersLaTable: 0.55 },
  lueur: { rayon: 20, force: 0.6, ecrasementVertical: 1.4 },
  seuils: { chaud: 0.7, doux: 0.2 },
  fondu: 0.15,
};
export const FLAQUE = { demiLargeur: 28, retrecissementParRangee: 4 };

// Le paysage et la pluie ne se voient qu'à travers la vitre.
export function insetDeLaVitre(composition = PAYSAGE) {
  const { x, y, largeur, hauteur } = composition.fenetre;
  return `inset(${y}px ${composition.taille.largeur - x - largeur}px ${composition.taille.hauteur - y - hauteur}px ${x}px)`;
}

// Aiguille du minuteur Pomodoro, relative au cadre de l'horloge : 8 positions depuis midi, dans le sens horaire,
// autour de l'axe (9, 9, 2 × 2). Droites de 2 px d'épaisseur, diagonales en marches de 2 × 2.
export const AIGUILLES_DE_L_HORLOGE = [
  [{ x: 9, y: 4, largeur: 2, hauteur: 5 }],
  [{ x: 11, y: 7, largeur: 2, hauteur: 2 }, { x: 13, y: 5, largeur: 2, hauteur: 2 }],
  [{ x: 11, y: 9, largeur: 5, hauteur: 2 }],
  [{ x: 11, y: 11, largeur: 2, hauteur: 2 }, { x: 13, y: 13, largeur: 2, hauteur: 2 }],
  [{ x: 9, y: 11, largeur: 2, hauteur: 5 }],
  [{ x: 7, y: 11, largeur: 2, hauteur: 2 }, { x: 5, y: 13, largeur: 2, hauteur: 2 }],
  [{ x: 4, y: 9, largeur: 5, hauteur: 2 }],
  [{ x: 7, y: 7, largeur: 2, hauteur: 2 }, { x: 5, y: 5, largeur: 2, hauteur: 2 }],
];

// Bulle « fermé pour travaux » : texte de 103 px en Silkscreen 8 px, plus 2 px de marge de chaque côté.
export const BULLE = { largeur: 107, hauteur: 10, ecart: 2 };

// Collée au bord gauche de l'objet, ou au bord droit si elle sortirait de la scène : toujours en pixels entiers.
export function alignementDeLaBulle({ x }, composition = PAYSAGE) {
  return x + BULLE.largeur <= composition.taille.largeur ? 'gauche' : 'droite';
}

export function rectangleDeLaBulle(objet, composition = PAYSAGE) {
  const x = alignementDeLaBulle(objet, composition) === 'gauche' ? objet.x : objet.x + objet.largeur - BULLE.largeur;
  return { x, y: objet.y - BULLE.ecart - BULLE.hauteur, largeur: BULLE.largeur, hauteur: BULLE.hauteur };
}

// Dégradé à arrêts nets, aligné sur la scène par --decalage-y et --echelle (posés par cadrerLaScene).
export function degradeDuProlongement(bandes = BANDES_DU_PROLONGEMENT) {
  const position = (y) => `calc(var(--decalage-y) + var(--echelle) * ${y}px)`;
  const arrets = bandes.flatMap(({ couleur }, rang) => {
    const suivante = bandes[rang + 1];
    const debut = rang === 0 ? '0%' : position(bandes[rang].y);
    const fin = suivante ? position(suivante.y) : '100%';
    return [`${valeurDeCouleur(couleur)} ${debut}`, `${valeurDeCouleur(couleur)} ${fin}`];
  });
  return `linear-gradient(to bottom, ${arrets.join(', ')})`;
}
