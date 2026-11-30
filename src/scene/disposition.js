import { bandeEnDamier, ellipseEnRangees, trapezeEnRangees } from './formes.js';
import { couleur as valeurDeCouleur } from './palette.js';
import { rangeesTramees, regrouperLesRangees } from './tramage.js';

// Composition bureau, en pixels de la scène (320 × 180). Remplacée par les exports Aseprite au fil des sprites.
export const LARGEUR_SCENE = 320;
export const HAUTEUR_SCENE = 180;

export const FENETRE = { x: 40, y: 15, largeur: 160, hauteur: 85 };

export const EPAISSEUR_DU_CADRE = 2;

function cadreAutourDe({ x, y, largeur, hauteur }, epaisseur, couleur) {
  return [
    { x: x - epaisseur, y: y - epaisseur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y: y + hauteur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y, largeur: epaisseur, hauteur, couleur },
    { x: x + largeur, y, largeur: epaisseur, hauteur, couleur },
  ];
}

const CADRE_DU_TABLEAU = { x: 226, y: 58, largeur: 80, hauteur: 52 };


// Le mur de base est dans la pénombre : seules la lampe et la fenêtre l'éclaircissent (décision 0006).
export const COULEUR_DU_MUR = 'ardoise';
const Y_DU_PLATEAU = 138;

// Lampe de bureau posée sur la table, à droite de la tasse, sous l'étagère : rien devant la vitre.
export const LAMPE = { x: 205, abatJourY: 110, abatJourHauteur: 7, ampouleY: 117, socleY: 135 };
// Lumière sur le mur : un cône vers le bas sous l'abat-jour et une lueur diffuse autour.
// Les niveaux (0 à 1) passent par deux paliers, prune puis vieux-rose ; le bruit, par blocs, rend le bord irrégulier.
export const LUMIERE = {
  cone: { demiLargeurInitiale: 5, ouverture: 1.6, douceur: 0.6 },
  lueur: { rayon: 44, force: 0.55, ecrasementVertical: 1.4 },
  paliers: { prune: 0.25, vieuxRose: 0.6 },
  frange: 0.04,
  amplitudeDuBruit: 0.08,
  tailleDesCellulesDeBruit: 4,
};
export const FLAQUE = { demiLargeur: 28, retrecissementParRangee: 4 };

// Le mur en rangées : le plafond s'assombrit vers le haut (tramage en lignes), puis le mur uni jusqu'à la table.
export const MUR = regrouperLesRangees([
  ...rangeesTramees({ debut: 0, fin: 10, depuis: 'encre', vers: COULEUR_DU_MUR }),
  { y: 10, hauteur: Y_DU_PLATEAU - 10, couleur: COULEUR_DU_MUR },
]);

// La table traverse toute la scène ; sa face plonge dans l'ombre vers le bas de l'écran.
// TABLE[0] est le plateau.
export const TABLE = regrouperLesRangees([
  { y: Y_DU_PLATEAU, hauteur: 5, couleur: 'vieux-rose' },
  { y: 143, hauteur: 1, couleur: 'prune' },
  { y: 144, hauteur: 2, couleur: 'encre' },
  { y: 146, hauteur: 6, couleur: 'ardoise' },
  { y: 152, hauteur: 1, couleur: 'prune' },
  { y: 153, hauteur: 9, couleur: 'ardoise' },
  ...rangeesTramees({ debut: 162, fin: 176, depuis: 'ardoise', vers: 'encre' }),
  { y: 176, hauteur: HAUTEUR_SCENE - 176, couleur: 'encre' },
]);

const enBandesPleineLargeur = (rangees) =>
  rangees.map(({ y, hauteur, couleur }) => ({ x: 0, y, largeur: LARGEUR_SCENE, hauteur, couleur }));

// Feuillage en ellipses : mousse dans l'ombre, sauge du côté de la fenêtre (à droite), quelques touches d'herbe.
const PLANTE = [
  ...[
    { cx: 22, cy: 82, rx: 2, ry: 4 },
    { cx: 20, cy: 91, rx: 4, ry: 8 },
    { cx: 10, cy: 93, rx: 5, ry: 4 },
    { cx: 30, cy: 89, rx: 4, ry: 4 },
    { cx: 28, cy: 101, rx: 7, ry: 3 },
    { cx: 11, cy: 105, rx: 7, ry: 3 },
    { cx: 27, cy: 112, rx: 6, ry: 3 },
    { cx: 15, cy: 114, rx: 8, ry: 3 },
  ].flatMap((feuille) => ellipseEnRangees({ ...feuille, couleur: 'mousse' })),
  ...[
    { cx: 23, cy: 81, rx: 1, ry: 2 },
    { cx: 22, cy: 89, rx: 1, ry: 5 },
    { cx: 31, cy: 88, rx: 2, ry: 2 },
    { cx: 30, cy: 100, rx: 4, ry: 1 },
    { cx: 29, cy: 111, rx: 3, ry: 1 },
  ].flatMap((reflet) => ellipseEnRangees({ ...reflet, couleur: 'sauge' })),
  ...ellipseEnRangees({ cx: 32, cy: 87, rx: 1, ry: 1, couleur: 'herbe' }),
  ...ellipseEnRangees({ cx: 8, cy: 104, rx: 2, ry: 1, couleur: 'sauge' }),
  { x: 18, y: 116, largeur: 1, hauteur: 8, couleur: 'mousse' },
  { x: 22, y: 115, largeur: 1, hauteur: 9, couleur: 'mousse' },
  { x: 25, y: 116, largeur: 1, hauteur: 8, couleur: 'mousse' },
  ...trapezeEnRangees({ cx: 20, y: 124, hauteur: 14, demiLargeurHaut: 8, demiLargeurBas: 6, couleur: 'prune' }),
  ...trapezeEnRangees({ cx: 20, y: 124, hauteur: 2, demiLargeurHaut: 9, demiLargeurBas: 9, couleur: 'vieux-rose' }),
  { x: 15, y: 137, largeur: 11, hauteur: 1, couleur: 'encre' },
];

export const DECOR = [
  ...enBandesPleineLargeur(MUR.filter(({ couleur }) => couleur !== COULEUR_DU_MUR)),

  ...cadreAutourDe(FENETRE, EPAISSEUR_DU_CADRE, 'bois'),
  { x: 119, y: 15, largeur: 2, hauteur: 85, couleur: 'bois' },
  { x: 40, y: 56, largeur: 160, hauteur: 2, couleur: 'bois' },
  { x: 34, y: 102, largeur: 172, hauteur: 3, couleur: 'bois' },
  { x: 34, y: 105, largeur: 172, hauteur: 1, couleur: 'vieux-rose' },

  ...PLANTE,

  // Étagère et cadre du tableau dans l'ombre, bord gauche réchauffé par la lampe.
  { x: 222, y: 44, largeur: 88, hauteur: 4, couleur: 'vieux-rose' },
  { x: 222, y: 44, largeur: 10, hauteur: 4, couleur: 'bois' },
  { x: 228, y: 48, largeur: 3, hauteur: 5, couleur: 'bois' },
  { x: 301, y: 48, largeur: 3, hauteur: 5, couleur: 'vieux-rose' },

  ...cadreAutourDe(CADRE_DU_TABLEAU, 2, 'vieux-rose'),
  { x: CADRE_DU_TABLEAU.x - 2, y: CADRE_DU_TABLEAU.y - 2, largeur: 2, hauteur: CADRE_DU_TABLEAU.hauteur + 4, couleur: 'bois' },

  ...enBandesPleineLargeur(TABLE),
];

// Les formes d'un objet sont placées relativement au coin haut gauche de son cadre.
export const OBJETS = [
  {
    id: 'radio',
    libelle: 'Radio',
    x: 228, y: 30, largeur: 32, hauteur: 14,
    formes: [
      { x: 0, y: 0, largeur: 32, hauteur: 14, couleur: 'vieux-rose' },
      { x: 0, y: 0, largeur: 2, hauteur: 14, couleur: 'rouge' },
      { x: 3, y: 3, largeur: 14, hauteur: 8, couleur: 'prune' },
      { x: 21, y: 4, largeur: 4, hauteur: 4, couleur: 'bois' },
      { x: 27, y: 5, largeur: 2, hauteur: 2, couleur: 'ambre' },
    ],
    etat: 'travaux',
  },
  {
    id: 'horloge',
    libelle: 'Horloge',
    x: 276, y: 22, largeur: 20, hauteur: 22,
    formes: [
      { x: 0, y: 0, largeur: 20, hauteur: 22, couleur: 'prune' },
      { x: 0, y: 0, largeur: 1, hauteur: 22, couleur: 'orange' },
      { x: 2, y: 2, largeur: 16, hauteur: 16, couleur: 'bois' },
      { x: 2, y: 2, largeur: 1, hauteur: 16, couleur: 'ambre' },
      { x: 9, y: 5, largeur: 2, hauteur: 6, couleur: 'encre' },
      { x: 9, y: 9, largeur: 5, hauteur: 2, couleur: 'encre' },
    ],
    etat: 'travaux',
  },
  {
    id: 'tableau',
    libelle: 'Tableau noir',
    ...CADRE_DU_TABLEAU,
    formes: [
      // Côté lampe en mousse, côté opposé dans l'ombre, séparés d'une frange en damier.
      { x: 0, y: 0, largeur: CADRE_DU_TABLEAU.largeur, hauteur: CADRE_DU_TABLEAU.hauteur, couleur: 'mousse' },
      ...bandeEnDamier({ x: 50, y: 0, largeur: 4, hauteur: CADRE_DU_TABLEAU.hauteur, couleur: 'ardoise' }),
      { x: 54, y: 0, largeur: CADRE_DU_TABLEAU.largeur - 54, hauteur: CADRE_DU_TABLEAU.hauteur, couleur: 'ardoise' },
      { x: 6, y: 8, largeur: 30, hauteur: 1, couleur: 'sauge' },
      { x: 6, y: 14, largeur: 22, hauteur: 1, couleur: 'sauge' },
      { x: 6, y: 20, largeur: 26, hauteur: 1, couleur: 'sauge' },
    ],
    etat: 'travaux',
  },
  {
    id: 'laptop',
    libelle: 'Ordinateur portable',
    // Proportions d'un vrai portable : dalle proche du 16:10. Le capot dépasse devant l'appui de fenêtre, pas devant la vitre.
    x: 94, y: 101, largeur: 48, hauteur: 37,
    formes: [
      { x: 5, y: 0, largeur: 38, hauteur: 1, couleur: 'ardoise' },
      { x: 4, y: 1, largeur: 40, hauteur: 25, couleur: 'ardoise' },
      { x: 5, y: 26, largeur: 38, hauteur: 1, couleur: 'ardoise' },
      { x: 23, y: 1, largeur: 1, hauteur: 1, couleur: 'encre' },
      { x: 6, y: 2, largeur: 36, hauteur: 23, couleur: 'bleu-acier' },
      { x: 8, y: 4, largeur: 14, hauteur: 1, couleur: 'menthe' },
      { x: 10, y: 7, largeur: 20, hauteur: 1, couleur: 'sarcelle' },
      { x: 10, y: 10, largeur: 12, hauteur: 1, couleur: 'sarcelle' },
      { x: 12, y: 13, largeur: 18, hauteur: 1, couleur: 'menthe' },
      { x: 10, y: 16, largeur: 9, hauteur: 1, couleur: 'sarcelle' },
      { x: 8, y: 19, largeur: 6, hauteur: 1, couleur: 'menthe' },
      { x: 15, y: 18, largeur: 1, hauteur: 2, couleur: 'ambre' },
      { x: 43, y: 1, largeur: 1, hauteur: 25, couleur: 'orange' },
      { x: 5, y: 27, largeur: 38, hauteur: 1, couleur: 'encre' },
      // Clavier vu en légère perspective : il s'élargit vers l'avant.
      ...trapezeEnRangees({ cx: 23, y: 28, hauteur: 7, demiLargeurHaut: 20, demiLargeurBas: 23, couleur: 'ardoise' }),
      { x: 7, y: 29, largeur: 33, hauteur: 1, couleur: 'prune' },
      { x: 6, y: 31, largeur: 35, hauteur: 1, couleur: 'prune' },
      { x: 18, y: 33, largeur: 11, hauteur: 1, couleur: 'encre' },
      { x: 0, y: 35, largeur: 47, hauteur: 1, couleur: 'vieux-rose' },
      { x: 1, y: 36, largeur: 45, hauteur: 1, couleur: 'encre' },
    ],
    etat: 'travaux',
  },
  {
    id: 'tasse',
    libelle: 'Tasse de café',
    x: 172, y: 126, largeur: 14, hauteur: 12,
    formes: [
      { x: 1, y: 0, largeur: 9, hauteur: 11, couleur: 'creme' },
      { x: 9, y: 0, largeur: 1, hauteur: 10, couleur: 'ambre' },
      { x: 2, y: 1, largeur: 7, hauteur: 2, couleur: 'bois' },
      { x: 10, y: 3, largeur: 3, hauteur: 1, couleur: 'creme' },
      { x: 12, y: 4, largeur: 1, hauteur: 3, couleur: 'creme' },
      { x: 10, y: 7, largeur: 3, hauteur: 1, couleur: 'creme' },
      { x: 0, y: 11, largeur: 14, hauteur: 1, couleur: 'vieux-rose' },
    ],
    etat: 'travaux',
  },
];

// Le paysage et la pluie ne se voient qu'à travers la vitre.
export function insetDeLaVitre({ x, y, largeur, hauteur } = FENETRE) {
  return `inset(${y}px ${LARGEUR_SCENE - x - largeur}px ${HAUTEUR_SCENE - y - hauteur}px ${x}px)`;
}

// Bulle « fermé pour travaux » : texte de 103 px en Silkscreen 8 px, plus 2 px de marge de chaque côté.
export const BULLE = { largeur: 107, hauteur: 10, ecart: 2 };

// Collée au bord gauche de l'objet, ou au bord droit si elle sortirait de la scène : toujours en pixels entiers.
export function alignementDeLaBulle({ x }) {
  return x + BULLE.largeur <= LARGEUR_SCENE ? 'gauche' : 'droite';
}

export function rectangleDeLaBulle(objet) {
  const x = alignementDeLaBulle(objet) === 'gauche' ? objet.x : objet.x + objet.largeur - BULLE.largeur;
  return { x, y: objet.y - BULLE.ecart - BULLE.hauteur, largeur: BULLE.largeur, hauteur: BULLE.hauteur };
}

// Autour de la scène, l'écran continue le café : le mur (plafond compris), puis la table sur toute la largeur.
export const BANDES_DU_PROLONGEMENT = regrouperLesRangees([...MUR, ...TABLE]).map(({ y, couleur }) => ({ y, couleur }));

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
