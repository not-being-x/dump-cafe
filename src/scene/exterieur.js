import { FENETRE } from './disposition.js';
import { creerTirage, entierEntre } from './tirage.js';

// Même graine, même ville, à chaque build.
export const GRAINE_DU_PAYSAGE = 2026;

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

// Couleurs tirées par immeuble : une couleur répétée pèse plus lourd.
const RANGEES = [
  { couleurs: ['ardoise'], largeurs: [10, 22], sommets: [30, 52], probabiliteDeTrou: 0, probabiliteAllumee: 0.12, avecDetails: false },
  {
    couleurs: ['bleu-acier', 'bleu-acier', 'bleu-acier', 'mousse', 'prune'],
    largeurs: [12, 28],
    sommets: [42, 74],
    probabiliteDeTrou: 0.3,
    probabiliteAllumee: 0.25,
    avecDetails: true,
  },
];

const COULEUR_DE_L_ARETE = { 'bleu-acier': 'ardoise', mousse: 'ardoise', prune: 'encre', ardoise: 'encre' };

// Arête sombre à droite (volume) et, parfois, un détail sur le toit : antenne, cheminée ou réservoir.
// L'arête n'est posée que si le vrai bord droit de l'immeuble est visible (pas coupé par le cadre).
function detailsDeLImmeuble(tirage, immeuble, vitre, bordDroitEstVisible) {
  const details = bordDroitEstVisible
    ? [{ x: immeuble.x + immeuble.largeur - 1, y: immeuble.y, largeur: 1, hauteur: immeuble.hauteur, couleur: COULEUR_DE_L_ARETE[immeuble.couleur] }]
    : [];
  const tirageDuToit = tirage();
  const place = immeuble.largeur - 6;
  if (place < 1 || tirageDuToit > 0.6) return details;
  const x = immeuble.x + 2 + Math.floor(tirage() * place);
  const toit = tirageDuToit < 0.25
    ? { x, y: immeuble.y - 5, largeur: 1, hauteur: 5, couleur: 'encre' }
    : tirageDuToit < 0.45
      ? { x, y: immeuble.y - 3, largeur: 2, hauteur: 3, couleur: 'ardoise' }
      : { x, y: immeuble.y - 4, largeur: 4, hauteur: 4, couleur: 'ardoise' };
  if (toit.y >= vitre.y && toit.x + toit.largeur <= vitre.x + vitre.largeur) details.push(toit);
  return details;
}

function genererRangee(tirage, rangee, vitre, solY) {
  const immeubles = [];
  const details = [];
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
        const couleur = rangee.couleurs[Math.floor(tirage() * rangee.couleurs.length)];
        const immeuble = { x: debut, y: sommetY, largeur: fin - debut, hauteur: solY - sommetY, couleur };
        immeubles.push(immeuble);
        if (rangee.avecDetails) details.push(...detailsDeLImmeuble(tirage, immeuble, vitre, x + largeur <= finX));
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
  return { immeubles, details, fenetresAllumees };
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
  return [...ciel, ...rangees.flatMap(({ immeubles, details, fenetresAllumees }) => [...immeubles, ...details, ...fenetresAllumees]), ...rue];
}
