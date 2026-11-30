import { HAUTEUR_SCENE, LARGEUR_SCENE } from '../../scene/disposition.js';
import { couleur } from '../../scene/palette.js';
import { avancerPluie, creerPluie, pixelsDeLaGoutte, reglagesDeLaPluie } from '../../scene/pluie.js';
import { creerTirage } from '../../scene/tirage.js';
import { demarrerBoucle } from './boucle.js';

// Tout le canvas est effacé : des traînées débordent de la vitre, cachées aujourd'hui par le découpage seulement.
function dessinerLaPluie(contexte, gouttes, reglages) {
  contexte.clearRect(0, 0, LARGEUR_SCENE, HAUTEUR_SCENE);
  for (const nomDeCouleur of ['bleu-acier', 'menthe']) {
    contexte.fillStyle = couleur(nomDeCouleur);
    for (const goutte of gouttes) {
      if (goutte.couleur !== nomDeCouleur) continue;
      for (const pixel of pixelsDeLaGoutte(goutte, reglages.biais)) contexte.fillRect(pixel.x, pixel.y, 1, 1);
    }
  }
}

export function animerLaPluie(canvas) {
  const contexte = canvas.getContext('2d');
  if (!contexte) return () => {};
  contexte.imageSmoothingEnabled = false;

  const tirage = creerTirage(Date.now());
  const preferenceDeMouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reglages = reglagesDeLaPluie(preferenceDeMouvement.matches);
  let gouttes = creerPluie({ tirage, reglages });

  const suivreLaPreference = (evenement) => {
    reglages = reglagesDeLaPluie(evenement.matches);
    gouttes = creerPluie({ tirage, reglages });
  };
  preferenceDeMouvement.addEventListener('change', suivreLaPreference);

  const arreterLaBoucle = demarrerBoucle((deltaEnSecondes) => {
    avancerPluie(gouttes, deltaEnSecondes, { tirage, reglages });
    dessinerLaPluie(contexte, gouttes, reglages);
  });

  return function arreter() {
    arreterLaBoucle();
    preferenceDeMouvement.removeEventListener('change', suivreLaPreference);
  };
}
