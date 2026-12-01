import { ellipseEnRangees, ombreEnDiagonale, trapezeEnRangees } from './formes.js';
import { rangeesTramees, regrouperLesRangees } from './tramage.js';

// Une composition place les mêmes sprites dans une scène d'une taille donnée : le bureau (320 × 180, paysage)
// et le téléphone tenu droit (180 × 320, portrait, décision 0014). Tout est déduit de quelques ancrages :
// la fenêtre, le plateau de la table, l'étagère, le tableau et les objets posés sur la table.

export const EPAISSEUR_DU_CADRE = 2;
// Le mur de base est dans la pénombre : seules la lampe et la fenêtre l'éclaircissent (décision 0006).
export const COULEUR_DU_MUR = 'ardoise';

const TAILLE_DU_TABLEAU = { largeur: 80, hauteur: 52 };
const TAILLE_DU_LAPTOP = { largeur: 54, hauteur: 42 };
// La dalle, relative au cadre du laptop ; dans la scène, elle sert à la lueur de l'écran sur la table.
const DALLE_DU_LAPTOP = { x: 6, y: 2, largeur: 42, hauteur: 28 };
const LARGEUR_DE_L_ETAGERE = 88;
const LARGEUR_DE_L_ARDOISE = 20;
const HAUTEUR_DE_L_ARDOISE = 14;

function cadreAutourDe({ x, y, largeur, hauteur }, epaisseur, couleur) {
  return [
    { x: x - epaisseur, y: y - epaisseur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y: y + hauteur, largeur: largeur + 2 * epaisseur, hauteur: epaisseur, couleur },
    { x: x - epaisseur, y, largeur: epaisseur, hauteur, couleur },
    { x: x + largeur, y, largeur: epaisseur, hauteur, couleur },
  ];
}

const decaler = (rectangles, dx, dy) => rectangles.map((r) => ({ ...r, x: r.x + dx, y: r.y + dy }));

// Feuillage en ellipses : mousse dans l'ombre, sauge du côté de la fenêtre (à droite), quelques touches d'herbe.
// Dessinée pour un pot centré en x 20, posé sur un plateau en y 138 ; déplacée ensuite selon la composition.
const PLANTE_DE_REFERENCE = [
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
const PLATEAU_DE_REFERENCE_DE_LA_PLANTE = 138;
const X_DE_REFERENCE_DE_LA_PLANTE = 20;

// Les sprites des objets : formes relatives au coin haut gauche de leur cadre, identiques dans toutes les compositions.
const SPRITES = {
  radio: {
    libelle: 'Radio',
    largeur: 32, hauteur: 14,
    formes: [
      { x: 0, y: 0, largeur: 32, hauteur: 14, couleur: 'vieux-rose' },
      { x: 0, y: 0, largeur: 2, hauteur: 14, couleur: 'rouge' },
      { x: 3, y: 3, largeur: 14, hauteur: 8, couleur: 'prune' },
      { x: 21, y: 4, largeur: 4, hauteur: 4, couleur: 'bois' },
      { x: 27, y: 5, largeur: 2, hauteur: 2, couleur: 'prune', classe: 'radio__voyant' },
    ],
    etat: 'actif',
  },
  horloge: {
    libelle: 'Horloge',
    largeur: 20, hauteur: 22,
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
  tableau: {
    libelle: 'Tableau noir',
    ...TAILLE_DU_TABLEAU,
    formes: [
      // La lampe est en bas à gauche du tableau : l'ombre part en diagonale, le coin haut-droit est le plus sombre.
      { x: 0, y: 0, ...TAILLE_DU_TABLEAU, couleur: 'mousse' },
      ...ombreEnDiagonale({ ...TAILLE_DU_TABLEAU, xEnHaut: 40, xEnBas: 74, largeurDuPalier: 6, couleur: 'ardoise' }),
      // Traits de craie décoratifs, effacés quand le tableau s'ouvre (la vraie craie prend leur place).
      { x: 6, y: 8, largeur: 30, hauteur: 1, couleur: 'sauge', classe: 'tableau__griffonnage' },
      { x: 6, y: 14, largeur: 22, hauteur: 1, couleur: 'sauge', classe: 'tableau__griffonnage' },
      { x: 6, y: 20, largeur: 26, hauteur: 1, couleur: 'sauge', classe: 'tableau__griffonnage' },
    ],
    etat: 'actif',
  },
  laptop: {
    libelle: 'Ordinateur portable',
    // Vu de face, à hauteur de table comme les autres objets : l'écran droit, la charnière, puis la base presque
    // par la tranche (on ne voit pas le clavier).
    ...TAILLE_DU_LAPTOP,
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
  tasse: {
    libelle: 'Tasse de café',
    largeur: 14, hauteur: 12,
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
};
const ORDRE_DES_OBJETS = ['radio', 'horloge', 'tableau', 'laptop', 'tasse'];

// La table traverse toute la scène ; sa face plonge dans l'ombre vers le bas de l'écran. Le premier rang est le plateau.
function rangeesDeLaTable(yDuPlateau, hauteur) {
  return regrouperLesRangees([
    { y: yDuPlateau, hauteur: 5, couleur: 'vieux-rose' },
    { y: yDuPlateau + 5, hauteur: 1, couleur: 'prune' },
    { y: yDuPlateau + 6, hauteur: 2, couleur: 'encre' },
    { y: yDuPlateau + 8, hauteur: 6, couleur: 'ardoise' },
    { y: yDuPlateau + 14, hauteur: 1, couleur: 'prune' },
    { y: yDuPlateau + 15, hauteur: 9, couleur: 'ardoise' },
    ...rangeesTramees({ debut: yDuPlateau + 24, fin: yDuPlateau + 38, depuis: 'ardoise', vers: 'encre' }),
    { y: yDuPlateau + 38, hauteur: hauteur - (yDuPlateau + 38), couleur: 'encre' },
  ]);
}

// Le mur en rangées : le plafond s'assombrit vers le haut (tramage en lignes), puis le mur uni jusqu'à la table.
function rangeesDuMur(yDuPlateau) {
  return regrouperLesRangees([
    ...rangeesTramees({ debut: 0, fin: 10, depuis: 'encre', vers: COULEUR_DU_MUR }),
    { y: 10, hauteur: yDuPlateau - 10, couleur: COULEUR_DU_MUR },
  ]);
}

// Zone de la vapeur (effet WebGL, décision 0010) : centrée sur le corps de la tasse (9 px depuis x + 1), jusqu'à son bord.
function zoneDeLaVapeur({ x, y }, largeur = 25, hauteur = 34) {
  const centreDuCorps = x + 1 + 4.5;
  return { x: centreDuCorps - largeur / 2, y: y - hauteur, largeur, hauteur };
}

// parametres : { nom, largeur, hauteur, fenetre, yDuPlateau, xDeLaPlante, etagere: { x, y }, tableau: { x, y },
//   laptopX, tasseX, lampeX, decalageDesCreditsDeLaRadio, minuteurADroite }
export function composer(parametres) {
  const { nom, largeur, hauteur, fenetre, yDuPlateau, xDeLaPlante, etagere, tableau, laptopX, tasseX, lampeX } = parametres;
  const taille = { largeur, hauteur };

  const appui = { x: fenetre.x - 6, y: fenetre.y + fenetre.hauteur + EPAISSEUR_DU_CADRE, largeur: fenetre.largeur + 12, hauteur: 4 };
  const mur = rangeesDuMur(yDuPlateau);
  const table = rangeesDeLaTable(yDuPlateau, hauteur);
  const enBandesPleineLargeur = (rangees) => rangees.map(({ y, hauteur: h, couleur }) => ({ x: 0, y, largeur, hauteur: h, couleur }));

  // Lampe de bureau posée sur la table, à droite de la tasse : rien devant la vitre.
  const lampe = { x: lampeX, abatJourY: yDuPlateau - 28, abatJourHauteur: 7, ampouleY: yDuPlateau - 21, socleY: yDuPlateau - 3 };

  const positions = {
    radio: { x: etagere.x + 6, y: etagere.y - SPRITES.radio.hauteur },
    horloge: { x: etagere.x + 54, y: etagere.y - SPRITES.horloge.hauteur },
    tableau,
    laptop: { x: laptopX, y: yDuPlateau - TAILLE_DU_LAPTOP.hauteur },
    tasse: { x: tasseX, y: yDuPlateau - SPRITES.tasse.hauteur },
  };
  const objets = ORDRE_DES_OBJETS.map((id) => ({ id, ...SPRITES[id], ...positions[id] }));
  const objet = (id) => objets.find((o) => o.id === id);
  const radio = objet('radio');
  const horloge = objet('horloge');
  const tasse = objet('tasse');
  const laptop = objet('laptop');
  const cadreDuTableau = objet('tableau');

  const decor = [
    ...enBandesPleineLargeur(mur.filter(({ couleur }) => couleur !== COULEUR_DU_MUR)),

    ...cadreAutourDe(fenetre, EPAISSEUR_DU_CADRE, 'bois'),
    // Montant et traverse, au milieu de la vitre.
    { x: fenetre.x + fenetre.largeur / 2 - 1, y: fenetre.y, largeur: 2, hauteur: fenetre.hauteur, couleur: 'bois' },
    { x: fenetre.x, y: fenetre.y + Math.floor(fenetre.hauteur / 2) - 1, largeur: fenetre.largeur, hauteur: 2, couleur: 'bois' },
    { ...appui, hauteur: appui.hauteur - 1, couleur: 'bois' },
    { ...appui, y: appui.y + appui.hauteur - 1, hauteur: 1, couleur: 'vieux-rose' },

    ...decaler(PLANTE_DE_REFERENCE, xDeLaPlante - X_DE_REFERENCE_DE_LA_PLANTE, yDuPlateau - PLATEAU_DE_REFERENCE_DE_LA_PLANTE),

    // Étagère et cadre du tableau dans l'ombre, bord gauche réchauffé par la lampe.
    { x: etagere.x, y: etagere.y, largeur: LARGEUR_DE_L_ETAGERE, hauteur: 4, couleur: 'vieux-rose' },
    { x: etagere.x, y: etagere.y, largeur: 10, hauteur: 4, couleur: 'bois' },
    { x: etagere.x + 6, y: etagere.y + 4, largeur: 3, hauteur: 5, couleur: 'bois' },
    { x: etagere.x + 79, y: etagere.y + 4, largeur: 3, hauteur: 5, couleur: 'vieux-rose' },

    ...cadreAutourDe(cadreDuTableau, 2, 'vieux-rose'),
    { x: cadreDuTableau.x - 2, y: cadreDuTableau.y - 2, largeur: 2, hauteur: cadreDuTableau.hauteur + 4, couleur: 'bois' },

    ...enBandesPleineLargeur(table),
  ];

  // Le minuteur se met au-dessus de l'horloge, ou à sa droite quand le dessus est pris (appui de la fenêtre en portrait).
  const minuteur = parametres.minuteurADroite
    ? { x: horloge.x + horloge.largeur + 2, y: horloge.y + 6 }
    : { x: horloge.x - 15, y: horloge.y - 10 };
  const xDesCreditsDeLaRadio = radio.x + parametres.decalageDesCreditsDeLaRadio;
  const ardoise = { x: tasse.x - 4 - LARGEUR_DE_L_ARDOISE, y: yDuPlateau - HAUTEUR_DE_L_ARDOISE, largeur: LARGEUR_DE_L_ARDOISE, hauteur: HAUTEUR_DE_L_ARDOISE };

  return {
    nom,
    taille,
    fenetre,
    appui,
    yDuPlateau,
    mur,
    table,
    decor,
    lampe,
    objets,
    dalleDuLaptop: { ...DALLE_DU_LAPTOP, x: laptop.x + DALLE_DU_LAPTOP.x, y: laptop.y + DALLE_DU_LAPTOP.y },
    vapeur: zoneDeLaVapeur(tasse),
    // Interface fine (pixels deux fois plus fins), placée depuis son objet ; largeurMaximaleInterface : la place
    // disponible jusqu'au bord de la scène, en pixels d'interface.
    minuteur: { ...minuteur, largeurMaximaleInterface: 2 * (largeur - 2 - minuteur.x) },
    indicateurDeVolume: { x: radio.x + 35, y: radio.y + 3, largeur: 8, hauteur: 6 },
    notesDeLaRadio: { x: radio.x + 10, y: radio.y - 8 },
    creditsDeLaRadio: { x: xDesCreditsDeLaRadio, y: etagere.y + 5, largeurMaximaleInterface: 2 * (largeur - 2 - xDesCreditsDeLaRadio) },
    // Commandes secondaires au toucher (appui long, étape 8) : au-dessus de la radio ; à la place du minuteur pour
    // l'horloge (elles le couvrent le temps d'un réglage, sans chevaucher les crédits de la radio).
    commandesDeLaRadio: { x: radio.x, y: radio.y - 8, largeurMaximaleInterface: 2 * (largeur - 2 - radio.x) },
    commandesDeLHorloge: { ...minuteur, largeurMaximaleInterface: 2 * (largeur - 2 - minuteur.x) },
    // Surface d'écriture du tableau ouvert (V2) : l'intérieur du tableau, 2 px de marge, en pixels de craie
    // (un quart de pixel de la scène) : 304 × 192 pour le tableau de 80 × 52.
    craieDuTableau: {
      x: cadreDuTableau.x + 2,
      y: cadreDuTableau.y + 2,
      largeurCraie: (cadreDuTableau.largeur - 4) * 4,
      hauteurCraie: (cadreDuTableau.hauteur - 4) * 4,
    },
    ardoise,
    // Zone d'écriture (intérieur de l'ardoise) : deux lignes de craie en interface fine.
    craie: { x: ardoise.x + 1, y: ardoise.y + 1, largeurInterface: 2 * (LARGEUR_DE_L_ARDOISE - 2), hauteurInterface: 2 * (HAUTEUR_DE_L_ARDOISE - 3) },
    // Autour de la scène, l'écran continue le café : le mur (plafond compris), puis la table sur toute la largeur.
    bandesDuProlongement: regrouperLesRangees([...mur, ...table]).map(({ y, couleur }) => ({ y, couleur })),
  };
}

// Formes de l'ardoise du comptoir, relatives à son cadre : bois, aplat d'encre, pieds du chevalet, bord droit réchauffé.
export const FORMES_DE_L_ARDOISE = [
  { x: 0, y: 0, largeur: LARGEUR_DE_L_ARDOISE, hauteur: HAUTEUR_DE_L_ARDOISE - 1, couleur: 'bois' },
  { x: 1, y: 1, largeur: LARGEUR_DE_L_ARDOISE - 2, hauteur: HAUTEUR_DE_L_ARDOISE - 3, couleur: 'encre' },
  { x: 2, y: HAUTEUR_DE_L_ARDOISE - 1, largeur: 2, hauteur: 1, couleur: 'bois' },
  { x: LARGEUR_DE_L_ARDOISE - 4, y: HAUTEUR_DE_L_ARDOISE - 1, largeur: 2, hauteur: 1, couleur: 'bois' },
  { x: LARGEUR_DE_L_ARDOISE - 1, y: 1, largeur: 1, hauteur: HAUTEUR_DE_L_ARDOISE - 3, couleur: 'orange' },
];

export const PAYSAGE = composer({
  nom: 'paysage',
  largeur: 320,
  hauteur: 180,
  fenetre: { x: 40, y: 15, largeur: 160, hauteur: 85 },
  yDuPlateau: 138,
  xDeLaPlante: 20,
  etagere: { x: 222, y: 44 },
  tableau: { x: 226, y: 58 },
  laptopX: 91,
  tasseX: 172,
  lampeX: 205,
  decalageDesCreditsDeLaRadio: -50,
});

// Téléphone tenu droit (choix de Romain, 01/12/2026) : fenêtre en haut, étagère et tableau au milieu, table en bas.
export const PORTRAIT = composer({
  nom: 'portrait',
  largeur: 180,
  hauteur: 320,
  fenetre: { x: 16, y: 16, largeur: 148, hauteur: 92 },
  yDuPlateau: 268,
  xDeLaPlante: 20,
  // Tableau à droite, au-dessus de la lampe : son ombre en diagonale garde le bon sens (coin haut-droit sombre).
  etagere: { x: 4, y: 140 },
  tableau: { x: 92, y: 152 },
  laptopX: 42,
  tasseX: 124,
  lampeX: 150,
  decalageDesCreditsDeLaRadio: 0,
  minuteurADroite: true,
});

export const COMPOSITIONS = { paysage: PAYSAGE, portrait: PORTRAIT };
