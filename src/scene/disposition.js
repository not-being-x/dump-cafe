import { COMPOSITIONS, EPAISSEUR_DU_CADRE, COULEUR_DU_MUR, FORMES_DE_L_ARDOISE, PAYSAGE } from './composition.js';
import { couleur as valeurDeCouleur } from './palette.js';

// Les noms en capitales désignent la composition paysage ; les fonctions prennent la composition en paramètre.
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

export const LUMIERE = {
  cone: { demiLargeurInitiale: 5, ouverture: 1.6, douceur: 0.7, attenuationVersLaTable: 0.55 },
  lueur: { rayon: 20, force: 0.6, ecrasementVertical: 1.4 },
  seuils: { chaud: 0.7, doux: 0.2 },
  fondu: 0.15,
};
export const FLAQUE = { demiLargeur: 28, retrecissementParRangee: 4 };

export function insetDeLaVitre(composition = PAYSAGE) {
  const { x, y, largeur, hauteur } = composition.fenetre;
  return `inset(${y}px ${composition.taille.largeur - x - largeur}px ${composition.taille.hauteur - y - hauteur}px ${x}px)`;
}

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

export const BULLE = { largeur: 107, hauteur: 10, ecart: 2 };

export function alignementDeLaBulle({ x }, composition = PAYSAGE) {
  return x + BULLE.largeur <= composition.taille.largeur ? 'gauche' : 'droite';
}

export function rectangleDeLaBulle(objet, composition = PAYSAGE) {
  const x = alignementDeLaBulle(objet, composition) === 'gauche' ? objet.x : objet.x + objet.largeur - BULLE.largeur;
  return { x, y: objet.y - BULLE.ecart - BULLE.hauteur, largeur: BULLE.largeur, hauteur: BULLE.hauteur };
}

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
