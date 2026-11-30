import { FENETRE } from './disposition.js';
import { creerTirage, entierEntre } from './tirage.js';

export const REGLAGES_DE_LA_PLUIE = {
  nombreDeGouttes: 120,
  longueurMinimale: 3,
  longueurMaximale: 6,
  vitesseMinimaleEnPixelsParSeconde: 90,
  vitesseMaximaleEnPixelsParSeconde: 140,
  // Pixels vers la gauche pour 1 pixel de chute.
  biais: 1 / 4,
  // menthe se voit sur les immeubles bleu-acier ; bleu-acier ne se voit que sur le ciel, comme une goutte lointaine.
  proportionDeMenthe: 0.75,
};

const FACTEUR_DE_DENSITE_REDUIT = 0.4;
const FACTEUR_DE_VITESSE_REDUIT = 0.5;

export function reglagesDeLaPluie(mouvementReduit = false, reglages = REGLAGES_DE_LA_PLUIE) {
  if (!mouvementReduit) return reglages;
  return {
    ...reglages,
    nombreDeGouttes: Math.round(reglages.nombreDeGouttes * FACTEUR_DE_DENSITE_REDUIT),
    vitesseMinimaleEnPixelsParSeconde: reglages.vitesseMinimaleEnPixelsParSeconde * FACTEUR_DE_VITESSE_REDUIT,
    vitesseMaximaleEnPixelsParSeconde: reglages.vitesseMaximaleEnPixelsParSeconde * FACTEUR_DE_VITESSE_REDUIT,
  };
}

// Le vent pousse vers la gauche : les gouttes naissent aussi à droite de la vitre pour couvrir son coin haut droit.
function largeurDeNaissance(vitre, reglages) {
  return vitre.largeur + Math.ceil(reglages.biais * (vitre.hauteur + reglages.longueurMaximale));
}

// Les gouttes longues tombent plus vite : un peu de profondeur sans seconde couche.
function vitessePourLongueur(longueur, tirage, reglages) {
  const { longueurMinimale, longueurMaximale } = reglages;
  const minimum = reglages.vitesseMinimaleEnPixelsParSeconde;
  const maximum = reglages.vitesseMaximaleEnPixelsParSeconde;
  const proportion = (longueur - longueurMinimale) / (longueurMaximale - longueurMinimale);
  const ecart = (maximum - minimum) * 0.15;
  const vitesse = minimum + proportion * (maximum - minimum) + (tirage() * 2 - 1) * ecart;
  return Math.min(maximum, Math.max(minimum, vitesse));
}

function creerGoutte(tirage, vitre, reglages, y) {
  const longueur = entierEntre(tirage, reglages.longueurMinimale, reglages.longueurMaximale);
  return {
    x: vitre.x + tirage() * largeurDeNaissance(vitre, reglages),
    y,
    longueur,
    vitesse: vitessePourLongueur(longueur, tirage, reglages),
    couleur: tirage() < reglages.proportionDeMenthe ? 'menthe' : 'bleu-acier',
  };
}

// Hauteur parcourue avant qu'une goutte revienne en haut : la vitre plus une goutte de chaque côté.
function hauteurDuCycle(vitre, reglages) {
  return vitre.hauteur + 2 * reglages.longueurMaximale;
}

// y est la tête de la goutte (son pixel le plus bas) ; la traînée remonte vers la droite.
export function creerPluie({ vitre = FENETRE, tirage = creerTirage(Date.now()), reglages = REGLAGES_DE_LA_PLUIE } = {}) {
  const hautDuCycle = vitre.y - reglages.longueurMaximale;
  return Array.from({ length: reglages.nombreDeGouttes }, () =>
    creerGoutte(tirage, vitre, reglages, hautDuCycle + tirage() * hauteurDuCycle(vitre, reglages)),
  );
}

export function avancerPluie(gouttes, deltaEnSecondes, { vitre = FENETRE, tirage, reglages = REGLAGES_DE_LA_PLUIE }) {
  const basDuCycle = vitre.y + vitre.hauteur + reglages.longueurMaximale;
  for (const goutte of gouttes) {
    const chute = goutte.vitesse * deltaEnSecondes;
    goutte.y += chute;
    goutte.x -= chute * reglages.biais;
    if (goutte.y >= basDuCycle) {
      // On garde l'avance de la goutte sur le cycle : les gouttes ne se regroupent pas en vagues.
      const nouvelle = creerGoutte(tirage, vitre, reglages, goutte.y - hauteurDuCycle(vitre, reglages));
      Object.assign(goutte, nouvelle);
    }
  }
  return gouttes;
}

export function pixelsDeLaGoutte({ x, y, longueur }, biais = REGLAGES_DE_LA_PLUIE.biais) {
  return Array.from({ length: longueur }, (_, rang) => ({
    x: Math.round(x + rang * biais),
    y: Math.round(y) - rang,
  }));
}
