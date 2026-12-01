import { ellipseEnRangees, motifEnRectangles, ombreEnDiagonale, trapezeEnRangees } from './formes.js';
import { couleur as valeurDeCouleur } from './palette.js';
import { rangeesTramees, regrouperLesRangees } from './tramage.js';

// Composition bureau, en pixels de la scène (320 × 180). Remplacée par les exports Aseprite au fil des sprites.
export const LARGEUR_SCENE = 320;
export const HAUTEUR_SCENE = 180;

export const FENETRE = { x: 40, y: 15, largeur: 160, hauteur: 85 };

export const EPAISSEUR_DU_CADRE = 2;
export const APPUI_DE_FENETRE = { x: 34, y: 102, largeur: 172, hauteur: 4 };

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
export const Y_DU_PLATEAU = 138;

// Lampe de bureau posée sur la table, à droite de la tasse, sous l'étagère : rien devant la vitre.
export const LAMPE = { x: 205, abatJourY: 110, abatJourHauteur: 7, ampouleY: 117, socleY: 135 };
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
  { ...APPUI_DE_FENETRE, hauteur: APPUI_DE_FENETRE.hauteur - 1, couleur: 'bois' },
  { ...APPUI_DE_FENETRE, y: APPUI_DE_FENETRE.y + APPUI_DE_FENETRE.hauteur - 1, hauteur: 1, couleur: 'vieux-rose' },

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

const CADRE_DU_LAPTOP = { x: 91, y: 96, largeur: 54, hauteur: 42 };
// La dalle, relative au cadre du laptop ; DALLE_DU_LAPTOP_DANS_LA_SCENE sert à la lueur de l'écran sur la table.
const DALLE_DU_LAPTOP = { x: 6, y: 2, largeur: 42, hauteur: 28 };
export const DALLE_DU_LAPTOP_DANS_LA_SCENE = {
  ...DALLE_DU_LAPTOP, x: CADRE_DU_LAPTOP.x + DALLE_DU_LAPTOP.x, y: CADRE_DU_LAPTOP.y + DALLE_DU_LAPTOP.y,
};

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
      { x: 27, y: 5, largeur: 2, hauteur: 2, couleur: 'prune', classe: 'radio__voyant' },
    ],
    etat: 'actif',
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
      // Axe des aiguilles ; l'aiguille du minuteur (AIGUILLES_DE_L_HORLOGE) est posée par-dessus.
      { x: 9, y: 9, largeur: 2, hauteur: 2, couleur: 'encre' },
    ],
    etat: 'actif',
  },
  {
    id: 'tableau',
    libelle: 'Tableau noir',
    ...CADRE_DU_TABLEAU,
    formes: [
      // La lampe est en bas à gauche du tableau : l'ombre part en diagonale, le coin haut-droit est le plus sombre.
      { x: 0, y: 0, largeur: CADRE_DU_TABLEAU.largeur, hauteur: CADRE_DU_TABLEAU.hauteur, couleur: 'mousse' },
      ...ombreEnDiagonale({
        largeur: CADRE_DU_TABLEAU.largeur, hauteur: CADRE_DU_TABLEAU.hauteur, xEnHaut: 40, xEnBas: 74, largeurDuPalier: 6, couleur: 'ardoise',
      }),
      { x: 6, y: 8, largeur: 30, hauteur: 1, couleur: 'sauge' },
      { x: 6, y: 14, largeur: 22, hauteur: 1, couleur: 'sauge' },
      { x: 6, y: 20, largeur: 26, hauteur: 1, couleur: 'sauge' },
    ],
    etat: 'travaux',
  },
  {
    id: 'laptop',
    libelle: 'Ordinateur portable',
    // Vu de face, à hauteur de table comme les autres objets : l'écran droit, la charnière, puis la base presque
    // par la tranche (on ne voit pas le clavier). L'écran passe franchement devant le bas de la fenêtre (4 px).
    ...CADRE_DU_LAPTOP,
    formes: [
      // Capot en encre : plus sombre que le mur ardoise, il s'en détache. Bordure du bas plus épaisse, comme un vrai écran.
      { x: 5, y: 0, largeur: 44, hauteur: 1, couleur: 'encre' },
      { x: 4, y: 1, largeur: 46, hauteur: 32, couleur: 'encre' },
      { x: 5, y: 33, largeur: 44, hauteur: 1, couleur: 'encre' },
      { x: 26, y: 1, largeur: 1, hauteur: 1, couleur: 'ardoise' },
      { ...DALLE_DU_LAPTOP, couleur: 'bleu-acier' },
      { x: 9, y: 5, largeur: 16, hauteur: 1, couleur: 'menthe' },
      { x: 11, y: 8, largeur: 24, hauteur: 1, couleur: 'sarcelle' },
      { x: 11, y: 11, largeur: 14, hauteur: 1, couleur: 'sarcelle' },
      { x: 13, y: 14, largeur: 22, hauteur: 1, couleur: 'menthe' },
      { x: 13, y: 17, largeur: 10, hauteur: 1, couleur: 'sarcelle' },
      { x: 11, y: 20, largeur: 18, hauteur: 1, couleur: 'sarcelle' },
      { x: 9, y: 23, largeur: 7, hauteur: 1, couleur: 'menthe' },
      { x: 17, y: 22, largeur: 1, hauteur: 2, couleur: 'ambre' },
      // Côté lampe (à droite), le bord du capot est éclairé.
      { x: 49, y: 1, largeur: 1, hauteur: 32, couleur: 'orange' },
      // Charnière dans l'ombre, puis le dessus de la base vu par la tranche, à peine éclairé par l'écran.
      { x: 10, y: 34, largeur: 34, hauteur: 1, couleur: 'ardoise' },
      { x: 1, y: 35, largeur: 52, hauteur: 1, couleur: 'prune' },
      { x: 12, y: 35, largeur: 30, hauteur: 1, couleur: 'bleu-acier', motif: 'damier' },
      // Face avant de la base, plus large que l'écran : elle est devant lui. Encoche d'ouverture au milieu.
      { x: 0, y: 36, largeur: 54, hauteur: 5, couleur: 'encre' },
      { x: 53, y: 36, largeur: 1, hauteur: 5, couleur: 'orange' },
      { x: 22, y: 36, largeur: 10, hauteur: 1, couleur: 'ardoise' },
      // Patins : la base repose sur le plateau sans le toucher sur toute sa largeur.
      { x: 3, y: 41, largeur: 6, hauteur: 1, couleur: 'encre' },
      { x: 45, y: 41, largeur: 6, hauteur: 1, couleur: 'encre' },
    ],
    etat: 'travaux',
  },
  {
    id: 'tasse',
    libelle: 'Tasse de café',
    x: 172, y: 126, largeur: 14, hauteur: 12,
    formes: [
      { x: 1, y: 0, largeur: 9, hauteur: 11, couleur: 'creme' },
      // Côté lampe (à droite) : orange, seul ton chaud qui se voit sur le crème.
      { x: 9, y: 1, largeur: 1, hauteur: 9, couleur: 'orange' },
      { x: 2, y: 1, largeur: 7, hauteur: 2, couleur: 'bois' },
      { x: 10, y: 3, largeur: 3, hauteur: 1, couleur: 'creme' },
      { x: 12, y: 4, largeur: 1, hauteur: 3, couleur: 'creme' },
      { x: 12, y: 5, largeur: 1, hauteur: 1, couleur: 'orange' },
      { x: 10, y: 7, largeur: 3, hauteur: 1, couleur: 'creme' },
      { x: 0, y: 11, largeur: 14, hauteur: 1, couleur: 'vieux-rose' },
      { x: 11, y: 11, largeur: 3, hauteur: 1, couleur: 'bois' },
      // Café qui monte jusqu'au bord quand on en sert un (classe affichée un instant par tasse.js).
      { x: 2, y: 0, largeur: 7, hauteur: 1, couleur: 'bois', classe: 'tasse__cafe-servi' },
    ],
    etat: 'actif',
  },
];

// Le paysage et la pluie ne se voient qu'à travers la vitre.
export function insetDeLaVitre({ x, y, largeur, hauteur } = FENETRE) {
  return `inset(${y}px ${LARGEUR_SCENE - x - largeur}px ${HAUTEUR_SCENE - y - hauteur}px ${x}px)`;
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

// Minuteur en interface fine, au-dessus de l'horloge, ancré à gauche (le texte change, la position reste entière) ;
// il part 15 px avant l'horloge pour que « 25:00 · pause longue » (106 px d'interface plus les marges) tienne dans la scène.
const HORLOGE = OBJETS.find((objet) => objet.id === 'horloge');
if (!HORLOGE) throw new Error('l’horloge manque dans OBJETS');
const X_DU_MINUTEUR = HORLOGE.x - 15;
export const MINUTEUR_DE_L_HORLOGE = { x: X_DU_MINUTEUR, y: 12, largeurMaximaleInterface: 2 * (LARGEUR_SCENE - 2 - X_DU_MINUTEUR) };

// Zone de la vapeur (effet WebGL, décision 0010) : centrée sur le corps de la tasse (9 px depuis x + 1), jusqu'à son bord.
function zoneDeLaVapeur({ x, y }, largeur = 25, hauteur = 34) {
  const centreDuCorps = x + 1 + 4.5;
  return { x: centreDuCorps - largeur / 2, y: y - hauteur, largeur, hauteur };
}
const TASSE = OBJETS.find((objet) => objet.id === 'tasse');
if (!TASSE) throw new Error('la tasse manque dans OBJETS');
export const VAPEUR = zoneDeLaVapeur(TASSE);


// Interface fine de la radio (pixels deux fois plus fins que la scène), en coordonnées de la scène :
// l'indicateur de volume entre la radio et l'horloge, le départ des notes au-dessus de la radio,
// et le coin haut droit de la mention d'attribution de la pluie (ancrée à droite, sous l'étagère).
export const INDICATEUR_DE_VOLUME = { x: 263, y: 33, largeur: 8, hauteur: 6 };
export const NOTES_DE_LA_RADIO = { x: 238, y: 22 };
// Crédits de la radio : ancrés à gauche (le texte change avec le morceau), sous l'étagère.
// largeurMaximaleInterface : place disponible jusqu'au bord de la scène quand l'interface est deux fois plus fine.
export const CREDITS_DE_LA_RADIO = { x: 178, y: 49, largeurMaximaleInterface: 2 * (LARGEUR_SCENE - 2 - 178) };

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

// Logo GitHub (étape 7, choix de Romain) : l'Octocat en pixel art dans un petit cadre, en haut à gauche du mur.
// C'est un lien vers son profil (rel="me"), pas un objet. Le chat est en creux : on voit le mur sombre du cadre à travers.
export const LIEN_GITHUB = 'https://github.com/not-being-x';
const OCTOCAT = [
  '......####......',
  '...##########...',
  '..############..',
  '.###.######.###.',
  '.###..####..###.',
  '###..........###',
  '###..........###',
  '###..........###',
  '###..........###',
  '####........####',
  '.####......####.',
  '.#..##....#####.',
  '..#.......####..',
  '...###....###...',
  '.....#....##....',
  '......#...#.....',
];
export const LOGO_GITHUB = {
  x: 12,
  y: 22,
  largeur: 20,
  hauteur: 20,
  formes: [
    { x: 0, y: 0, largeur: 20, hauteur: 20, couleur: 'bois' },
    { x: 1, y: 1, largeur: 18, hauteur: 18, couleur: 'encre' },
    // Le bord droit du cadre, côté fenêtre, accroche la lumière froide de la vitre.
    { x: 19, y: 1, largeur: 1, hauteur: 18, couleur: 'ambre' },
    ...motifEnRectangles(OCTOCAT, 'menthe', { x: 2, y: 2 }),
  ],
};
// Bulle « github » sous le logo (au-dessus, elle mordrait sur le plafond) : « github » en Silkscreen 8 px (32) plus les marges.
export const BULLE_DU_LOGO_GITHUB = { x: LOGO_GITHUB.x, y: LOGO_GITHUB.y + LOGO_GITHUB.hauteur + BULLE.ecart, largeur: 36, hauteur: BULLE.hauteur };

// Ardoise du comptoir, posée sur la table à gauche de la tasse : elle affiche toujours le total des cafés servis.
// Le texte est en interface fine (craie), placé sur l'aplat de l'ardoise.
const LARGEUR_DE_L_ARDOISE = 20;
const HAUTEUR_DE_L_ARDOISE = 14;
export const ARDOISE_DU_COMPTOIR = {
  x: TASSE.x - 4 - LARGEUR_DE_L_ARDOISE,
  y: Y_DU_PLATEAU - HAUTEUR_DE_L_ARDOISE,
  largeur: LARGEUR_DE_L_ARDOISE,
  hauteur: HAUTEUR_DE_L_ARDOISE,
  formes: [
    { x: 0, y: 0, largeur: LARGEUR_DE_L_ARDOISE, hauteur: HAUTEUR_DE_L_ARDOISE - 1, couleur: 'bois' },
    { x: 1, y: 1, largeur: LARGEUR_DE_L_ARDOISE - 2, hauteur: HAUTEUR_DE_L_ARDOISE - 3, couleur: 'encre' },
    // Pieds du chevalet, et bord droit réchauffé côté lampe.
    { x: 2, y: HAUTEUR_DE_L_ARDOISE - 1, largeur: 2, hauteur: 1, couleur: 'bois' },
    { x: LARGEUR_DE_L_ARDOISE - 4, y: HAUTEUR_DE_L_ARDOISE - 1, largeur: 2, hauteur: 1, couleur: 'bois' },
    { x: LARGEUR_DE_L_ARDOISE - 1, y: 1, largeur: 1, hauteur: HAUTEUR_DE_L_ARDOISE - 3, couleur: 'orange' },
  ],
};
// Zone d'écriture (intérieur de l'ardoise), en coordonnées de la scène : deux lignes de craie en interface fine.
export const CRAIE_DE_L_ARDOISE = {
  x: ARDOISE_DU_COMPTOIR.x + 1,
  y: ARDOISE_DU_COMPTOIR.y + 1,
  largeurInterface: 2 * (LARGEUR_DE_L_ARDOISE - 2),
  hauteurInterface: 2 * (HAUTEUR_DE_L_ARDOISE - 3),
};
