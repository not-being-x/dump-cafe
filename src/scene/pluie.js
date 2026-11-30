import { FENETRE } from './disposition.js';
import { creerTirage, entierEntre } from './tirage.js';

// Niveau 2 : deux couches. La lointaine, lente et sombre, est dessinée d'abord ; la proche, rapide et claire, passe devant.
// Même biais pour les deux (même vent) : la profondeur vient de la vitesse, de la taille et de la couleur.
export const COUCHES_DE_LA_PLUIE = [
  {
    nom: 'lointaine',
    nombreDeGouttes: 80,
    longueurMinimale: 2,
    longueurMaximale: 3,
    vitesseMinimaleEnPixelsParSeconde: 50,
    vitesseMaximaleEnPixelsParSeconde: 70,
    // Comme les immeubles du premier rang : la couche lointaine ne se voit que sur le ciel et le second rang, voulu.
    couleur: 'bleu-acier',
    // Pixels vers la gauche pour 1 pixel de chute.
    biais: 1 / 4,
  },
  {
    nom: 'proche',
    nombreDeGouttes: 45,
    longueurMinimale: 4,
    longueurMaximale: 7,
    vitesseMinimaleEnPixelsParSeconde: 120,
    vitesseMaximaleEnPixelsParSeconde: 170,
    couleur: 'sarcelle',
    biais: 1 / 4,
  },
];

const FACTEUR_DE_DENSITE_REDUIT = 0.4;
const FACTEUR_DE_VITESSE_REDUIT = 0.5;

export function reglagesDeLaPluie(mouvementReduit, couche) {
  if (!mouvementReduit) return couche;
  return {
    ...couche,
    nombreDeGouttes: Math.round(couche.nombreDeGouttes * FACTEUR_DE_DENSITE_REDUIT),
    vitesseMinimaleEnPixelsParSeconde: couche.vitesseMinimaleEnPixelsParSeconde * FACTEUR_DE_VITESSE_REDUIT,
    vitesseMaximaleEnPixelsParSeconde: couche.vitesseMaximaleEnPixelsParSeconde * FACTEUR_DE_VITESSE_REDUIT,
  };
}

// Le vent pousse vers la gauche : les gouttes naissent aussi à droite de la vitre pour couvrir son coin haut droit.
function largeurDeNaissance(vitre, reglages) {
  return vitre.largeur + Math.ceil(reglages.biais * (vitre.hauteur + reglages.longueurMaximale));
}

// Dans une couche, les gouttes longues tombent un peu plus vite.
function vitessePourLongueur(longueur, tirage, reglages) {
  const { longueurMinimale, longueurMaximale } = reglages;
  const minimum = reglages.vitesseMinimaleEnPixelsParSeconde;
  const maximum = reglages.vitesseMaximaleEnPixelsParSeconde;
  const proportion = longueurMaximale === longueurMinimale ? 0.5 : (longueur - longueurMinimale) / (longueurMaximale - longueurMinimale);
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
  };
}

// Hauteur parcourue avant qu'une goutte revienne en haut : la vitre plus une goutte de chaque côté.
function hauteurDuCycle(vitre, reglages) {
  return vitre.hauteur + 2 * reglages.longueurMaximale;
}

// y est la tête de la goutte (son pixel le plus bas) ; la traînée remonte vers la droite.
export function creerPluie({ vitre = FENETRE, tirage = creerTirage(Date.now()), reglages = COUCHES_DE_LA_PLUIE[1] } = {}) {
  const hautDuCycle = vitre.y - reglages.longueurMaximale;
  return Array.from({ length: reglages.nombreDeGouttes }, () =>
    creerGoutte(tirage, vitre, reglages, hautDuCycle + tirage() * hauteurDuCycle(vitre, reglages)),
  );
}

export function avancerPluie(gouttes, deltaEnSecondes, { vitre = FENETRE, tirage, reglages = COUCHES_DE_LA_PLUIE[1] }) {
  const basDuCycle = vitre.y + vitre.hauteur + reglages.longueurMaximale;
  for (const goutte of gouttes) {
    const chute = goutte.vitesse * deltaEnSecondes;
    goutte.y += chute;
    goutte.x -= chute * reglages.biais;
    if (goutte.y >= basDuCycle) {
      // On garde l'avance de la goutte sur le cycle : les gouttes ne se regroupent pas en vagues.
      Object.assign(goutte, creerGoutte(tirage, vitre, reglages, goutte.y - hauteurDuCycle(vitre, reglages)));
    }
  }
  return gouttes;
}

export function pixelsDeLaGoutte({ x, y, longueur }, biais = COUCHES_DE_LA_PLUIE[1].biais) {
  return Array.from({ length: longueur }, (_, rang) => ({
    x: Math.round(x + rang * biais),
    y: Math.round(y) - rang,
  }));
}
