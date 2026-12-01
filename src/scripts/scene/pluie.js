import { PAYSAGE } from '../../scene/composition.js';
import { couleur } from '../../scene/palette.js';
import { COUCHES_DE_LA_PLUIE, avancerPluie, creerPluie, pixelsDeLaGoutte, reglagesDeLaPluie } from '../../scene/pluie.js';
import { creerTirage } from '../../scene/tirage.js';
import { demarrerBoucle } from './boucle.js';

function creerLesCouches(tirage, mouvementReduit, vitre) {
  return COUCHES_DE_LA_PLUIE.map((couche) => {
    const reglages = reglagesDeLaPluie(mouvementReduit, couche);
    return { reglages, gouttes: creerPluie({ vitre, tirage, reglages }) };
  });
}

// Dessine les gouttes de toutes les couches, sans effacer : la vitre WebGL peint ainsi la pluie dans sa texture.
export function peindreLaPluie(contexte, couches) {
  for (const { reglages, gouttes } of couches) {
    contexte.fillStyle = couleur(reglages.couleur);
    for (const goutte of gouttes) {
      for (const pixel of pixelsDeLaGoutte(goutte, reglages.biais)) contexte.fillRect(pixel.x, pixel.y, 1, 1);
    }
  }
}

// Tout le canvas est effacé : des traînées débordent de la vitre, cachées aujourd'hui par le découpage seulement.
function dessinerLaPluie(contexte, couches) {
  contexte.clearRect(0, 0, contexte.canvas.width, contexte.canvas.height);
  peindreLaPluie(contexte, couches);
}

// La pluie (deux couches) sans canvas ni boucle : à faire avancer et peindre par l'appelant.
export function creerLaPluie(tirage, mouvementReduit, vitre = PAYSAGE.fenetre) {
  let couches = creerLesCouches(tirage, mouvementReduit, vitre);
  return {
    avancer(deltaEnSecondes) {
      for (const { reglages, gouttes } of couches) avancerPluie(gouttes, deltaEnSecondes, { vitre, tirage, reglages });
    },
    peindre: (contexte) => peindreLaPluie(contexte, couches),
    changerDeMouvement(reduit) {
      couches = creerLesCouches(tirage, reduit, vitre);
    },
  };
}

export function animerLaPluie(canvas, vitre = PAYSAGE.fenetre) {
  const contexte = canvas.getContext('2d');
  if (!contexte) return () => {};
  contexte.imageSmoothingEnabled = false;

  const tirage = creerTirage(Date.now());
  const preferenceDeMouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
  let couches = creerLesCouches(tirage, preferenceDeMouvement.matches, vitre);

  const suivreLaPreference = (evenement) => {
    couches = creerLesCouches(tirage, evenement.matches, vitre);
  };
  preferenceDeMouvement.addEventListener('change', suivreLaPreference);

  const arreterLaBoucle = demarrerBoucle((deltaEnSecondes) => {
    for (const { reglages, gouttes } of couches) avancerPluie(gouttes, deltaEnSecondes, { vitre, tirage, reglages });
    dessinerLaPluie(contexte, couches);
  });

  return function arreter() {
    arreterLaBoucle();
    preferenceDeMouvement.removeEventListener('change', suivreLaPreference);
  };
}
