import { couleur as valeurDeCouleur } from './palette.js';

// Composition bureau, en pixels de la scène (320 × 180). Remplacée par les exports Aseprite au fil des sprites.
export const LARGEUR_SCENE = 320;
export const HAUTEUR_SCENE = 180;

export const FENETRE = { x: 40, y: 15, largeur: 160, hauteur: 85 };

const EPAISSEUR_DU_CADRE = 2;

function cadreAutourDe({ x, y, largeur, hauteur }, epaisseur, couleur) {
  return [
    { x: x - epaisseur, y: y - epaisseur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y: y + hauteur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y, largeur: epaisseur, hauteur, couleur },
    { x: x + largeur, y, largeur: epaisseur, hauteur, couleur },
  ];
}

const CADRE_DU_TABLEAU = { x: 226, y: 58, largeur: 80, hauteur: 52 };

export const COULEUR_DU_MUR = 'prune';

// La table traverse toute la scène : plateau, liseré, face.
export const TABLE = [
  { y: 138, hauteur: 5, couleur: 'bois' },
  { y: 143, hauteur: 1, couleur: 'vieux-rose' },
  { y: 144, hauteur: 36, couleur: 'ardoise' },
];

export const DECOR = [
  ...cadreAutourDe(FENETRE, EPAISSEUR_DU_CADRE, 'bois'),
  { x: 119, y: 15, largeur: 2, hauteur: 85, couleur: 'bois' },
  { x: 40, y: 56, largeur: 160, hauteur: 2, couleur: 'bois' },
  { x: 34, y: 102, largeur: 172, hauteur: 3, couleur: 'bois' },
  { x: 34, y: 105, largeur: 172, hauteur: 1, couleur: 'vieux-rose' },

  { x: 6, y: 84, largeur: 28, hauteur: 40, couleur: 'sauge' },
  { x: 10, y: 94, largeur: 8, hauteur: 26, couleur: 'mousse' },
  { x: 22, y: 86, largeur: 8, hauteur: 10, couleur: 'herbe' },
  { x: 12, y: 124, largeur: 16, hauteur: 14, couleur: 'vieux-rose' },

  { x: 222, y: 44, largeur: 88, hauteur: 4, couleur: 'bois' },
  { x: 228, y: 48, largeur: 3, hauteur: 5, couleur: 'bois' },
  { x: 301, y: 48, largeur: 3, hauteur: 5, couleur: 'bois' },

  ...cadreAutourDe(CADRE_DU_TABLEAU, 2, 'bois'),

  ...TABLE.map(({ y, hauteur, couleur }) => ({ x: 0, y, largeur: LARGEUR_SCENE, hauteur, couleur })),
];

// Les formes d'un objet sont placées relativement au coin haut gauche de son cadre.
export const OBJETS = [
  {
    id: 'radio',
    libelle: 'Radio',
    x: 228, y: 30, largeur: 32, hauteur: 14,
    formes: [
      { x: 0, y: 0, largeur: 32, hauteur: 14, couleur: 'rouge' },
      { x: 3, y: 3, largeur: 14, hauteur: 8, couleur: 'vieux-rose' },
      { x: 21, y: 4, largeur: 4, hauteur: 4, couleur: 'creme' },
      { x: 27, y: 4, largeur: 3, hauteur: 3, couleur: 'ambre' },
    ],
    etat: 'travaux',
  },
  {
    id: 'horloge',
    libelle: 'Horloge',
    x: 276, y: 22, largeur: 20, hauteur: 22,
    formes: [
      { x: 0, y: 0, largeur: 20, hauteur: 22, couleur: 'bois' },
      { x: 2, y: 2, largeur: 16, hauteur: 16, couleur: 'creme' },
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
      { x: 0, y: 0, largeur: CADRE_DU_TABLEAU.largeur, hauteur: CADRE_DU_TABLEAU.hauteur, couleur: 'mousse' },
      { x: 6, y: 8, largeur: 30, hauteur: 1, couleur: 'menthe' },
      { x: 6, y: 14, largeur: 22, hauteur: 1, couleur: 'menthe' },
      { x: 6, y: 20, largeur: 26, hauteur: 1, couleur: 'menthe' },
    ],
    etat: 'travaux',
  },
  {
    id: 'laptop',
    libelle: 'Ordinateur portable',
    x: 96, y: 112, largeur: 52, hauteur: 26,
    formes: [
      { x: 2, y: 0, largeur: 48, hauteur: 23, couleur: 'ardoise' },
      { x: 4, y: 2, largeur: 44, hauteur: 19, couleur: 'bleu-acier' },
      { x: 0, y: 23, largeur: 52, hauteur: 3, couleur: 'vieux-rose' },
    ],
    etat: 'travaux',
  },
  {
    id: 'tasse',
    libelle: 'Tasse de café',
    x: 172, y: 126, largeur: 14, hauteur: 12,
    formes: [
      { x: 0, y: 0, largeur: 10, hauteur: 12, couleur: 'creme' },
      { x: 1, y: 1, largeur: 8, hauteur: 2, couleur: 'bois' },
      { x: 10, y: 3, largeur: 4, hauteur: 1, couleur: 'creme' },
      { x: 13, y: 4, largeur: 1, hauteur: 3, couleur: 'creme' },
      { x: 10, y: 7, largeur: 4, hauteur: 1, couleur: 'creme' },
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

// Autour de la scène, l'écran continue le café : le mur, puis la table sur toute la largeur.
export const BANDES_DU_PROLONGEMENT = [{ y: 0, couleur: COULEUR_DU_MUR }, ...TABLE.map(({ y, couleur }) => ({ y, couleur }))];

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
