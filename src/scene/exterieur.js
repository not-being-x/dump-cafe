import { FENETRE } from './disposition.js';

export const GRAINE_DU_PAYSAGE = 2026;

// mulberry32 : même graine, même ville, à chaque build.
export function creerTirage(graine) {
  let etat = graine >>> 0;
  return () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function entierEntre(tirage, minimum, maximum) {
  return minimum + Math.floor(tirage() * (maximum - minimum + 1));
}

function couleurDeFenetreAllumee(tirage) {
  const valeur = tirage();
  if (valeur < 0.7) return 'ambre';
  if (valeur < 0.9) return 'creme';
  return 'orange';
}

const HAUTEUR_DE_LA_RUE = 6;
const TAILLE_FENETRE = 2;
const PAS_HORIZONTAL = 4;
const PAS_VERTICAL = 5;

const RANGEES = [
  { couleur: 'ardoise', largeurs: [10, 22], sommets: [30, 52], probabiliteDeTrou: 0, probabiliteAllumee: 0.12 },
  { couleur: 'bleu-acier', largeurs: [14, 30], sommets: [48, 72], probabiliteDeTrou: 0.3, probabiliteAllumee: 0.25 },
];

function genererRangee(tirage, rangee, vitre, solY) {
  const immeubles = [];
  const fenetresAllumees = [];
  const finX = vitre.x + vitre.largeur;
  let x = vitre.x - entierEntre(tirage, 0, 6);

  while (x < finX) {
    const largeur = entierEntre(tirage, ...rangee.largeurs);
    const estUnTrou = tirage() < rangee.probabiliteDeTrou;
    if (!estUnTrou) {
      const sommetY = vitre.y + entierEntre(tirage, ...rangee.sommets);
      const debut = Math.max(x, vitre.x);
      const fin = Math.min(x + largeur, finX);
      if (fin > debut) {
        immeubles.push({ x: debut, y: sommetY, largeur: fin - debut, hauteur: solY - sommetY, couleur: rangee.couleur });
        for (let fy = sommetY + 3; fy + TAILLE_FENETRE <= solY - 3; fy += PAS_VERTICAL) {
          for (let fx = x + 2; fx + TAILLE_FENETRE <= x + largeur - 2; fx += PAS_HORIZONTAL) {
            const estDansLaVitre = fx >= vitre.x && fx + TAILLE_FENETRE <= finX;
            if (estDansLaVitre && tirage() < rangee.probabiliteAllumee) {
              fenetresAllumees.push({
                x: fx, y: fy, largeur: TAILLE_FENETRE, hauteur: TAILLE_FENETRE, couleur: couleurDeFenetreAllumee(tirage),
              });
            }
          }
        }
      }
    }
    x += largeur + (estUnTrou ? 0 : entierEntre(tirage, 0, 2));
  }
  return { immeubles, fenetresAllumees };
}

export function genererExterieur(graine = GRAINE_DU_PAYSAGE, vitre = FENETRE) {
  const tirage = creerTirage(graine);
  const solY = vitre.y + vitre.hauteur - HAUTEUR_DE_LA_RUE;
  const tiers = Math.floor(vitre.hauteur / 3);

  const ciel = [
    { x: vitre.x, y: vitre.y, largeur: vitre.largeur, hauteur: tiers * 2, couleur: 'encre' },
    { x: vitre.x, y: vitre.y + tiers * 2, largeur: vitre.largeur, hauteur: vitre.hauteur - tiers * 2, couleur: 'prune' },
  ];

  const rangees = RANGEES.map((rangee) => genererRangee(tirage, rangee, vitre, solY));

  const lampadaireX = vitre.x + Math.floor(vitre.largeur * 0.7);
  const rue = [
    { x: vitre.x, y: solY, largeur: vitre.largeur, hauteur: HAUTEUR_DE_LA_RUE, couleur: 'ardoise' },
    { x: vitre.x, y: solY, largeur: vitre.largeur, hauteur: 1, couleur: 'bleu-acier' },
    { x: lampadaireX, y: solY - 24, largeur: 1, hauteur: 24, couleur: 'encre' },
    { x: lampadaireX - 2, y: solY - 25, largeur: 4, hauteur: 1, couleur: 'encre' },
    { x: lampadaireX - 2, y: solY - 24, largeur: 4, hauteur: 2, couleur: 'ambre' },
  ];

  return { ciel, rangees, rue };
}

// Du fond vers l'avant : chaque rangée avec ses fenêtres, pour que la rangée proche cache la lointaine.
export function rectanglesDansLOrdre({ ciel, rangees, rue }) {
  return [...ciel, ...rangees.flatMap(({ immeubles, fenetresAllumees }) => [...immeubles, ...fenetresAllumees]), ...rue];
}
