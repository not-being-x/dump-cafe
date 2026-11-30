import { FENETRE } from '../disposition.js';

// Gouttes sur la vitre (pluie niveau 3) : elles naissent, grossissent, se décrochent, glissent en zigzag,
// fusionnent quand elles se touchent et laissent parfois une petite goutte derrière elles.
// Vues de loin, elles restent petites (1 à 4 px de la scène) : plus grosses, elles se lisent comme des bulles.
export const REGLAGES_DES_GOUTTES = {
  // 32 au plus : le shader les reçoit en uniformes, que WebGL 1 garantit en petit nombre.
  maximum: 32,
  naissancesParSeconde: 4,
  rayonDeNaissance: [0.5, 1.1],
  croissanceParSeconde: [0.01, 0.06],
  rayonDeDecrochage: 1.7,
  // Plafond : une goutte qui grossit ou qui en absorbe une autre ne dépasse jamais cette taille.
  rayonMaximal: 2.2,
  vitesseDeGlissementEnPixelsParSeconde: [18, 40],
  amplitudeDuZigzag: 0.6,
  probabiliteDeTraineeParSeconde: 2,
};

const FACTEUR_REDUIT = 0.4;

export function reglagesDesGouttes(mouvementReduit, reglages = REGLAGES_DES_GOUTTES) {
  if (!mouvementReduit) return reglages;
  return {
    ...reglages,
    maximum: Math.round(reglages.maximum * FACTEUR_REDUIT),
    naissancesParSeconde: reglages.naissancesParSeconde * FACTEUR_REDUIT,
    vitesseDeGlissementEnPixelsParSeconde: reglages.vitesseDeGlissementEnPixelsParSeconde.map((v) => v * FACTEUR_REDUIT),
  };
}

const ALLONGEMENT_MAXIMAL = 2.5;
const VITESSE_DE_L_ALLONGEMENT_MAXIMAL = 40;

// Une goutte qui coule s'étire vers le haut : 0 à l'arrêt, jusqu'à 2,5 fois son rayon de queue à pleine vitesse.
export function allongementDeLaGoutte({ glisse, vitesse }) {
  if (!glisse) return 0;
  return ALLONGEMENT_MAXIMAL * Math.min(1, vitesse / VITESSE_DE_L_ALLONGEMENT_MAXIMAL);
}

const entre = (tirage, intervalle) => intervalle[0] + tirage() * (intervalle[1] - intervalle[0]);

function nouvelleGoutte(tirage, vitre, reglages, position) {
  const rayon = entre(tirage, reglages.rayonDeNaissance);
  return {
    x: position?.x ?? vitre.x + rayon + tirage() * (vitre.largeur - 2 * rayon),
    y: position?.y ?? vitre.y + rayon + tirage() * (vitre.hauteur * 0.85 - 2 * rayon),
    rayon: position?.rayon ?? rayon,
    croissance: entre(tirage, reglages.croissanceParSeconde),
    glisse: false,
    vitesse: 0,
    phase: tirage() * Math.PI * 2,
  };
}

export function creerVitre(tirage, { vitre = FENETRE, reglages = REGLAGES_DES_GOUTTES } = {}) {
  const gouttes = Array.from({ length: Math.round(reglages.maximum / 2) }, () => nouvelleGoutte(tirage, vitre, reglages));
  return { gouttes, naissancesEnAttente: 0 };
}

// Deux gouttes qui se touchent n'en font qu'une : la surface est conservée, la plus basse garde sa place.
function fusionner(gouttes, rayonMaximal) {
  for (let i = 0; i < gouttes.length; i += 1) {
    for (let j = i + 1; j < gouttes.length; j += 1) {
      const a = gouttes[i];
      const b = gouttes[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) >= a.rayon + b.rayon) continue;
      const [garde, absorbee] = a.y >= b.y ? [a, b] : [b, a];
      garde.rayon = Math.min(rayonMaximal, Math.sqrt(a.rayon ** 2 + b.rayon ** 2));
      garde.vitesse = Math.max(garde.vitesse, absorbee.vitesse);
      garde.glisse ||= absorbee.glisse;
      gouttes.splice(gouttes.indexOf(absorbee), 1);
      return fusionner(gouttes, rayonMaximal);
    }
  }
  return gouttes;
}

export function avancerVitre(etat, deltaEnSecondes, { tirage, vitre = FENETRE, reglages = REGLAGES_DES_GOUTTES }) {
  const { gouttes } = etat;
  const traineesALaisser = [];

  for (const goutte of gouttes) {
    if (!goutte.glisse) {
      goutte.rayon = Math.min(reglages.rayonMaximal, goutte.rayon + goutte.croissance * deltaEnSecondes);
      if (goutte.rayon >= reglages.rayonDeDecrochage) {
        goutte.glisse = true;
        goutte.vitesse = entre(tirage, reglages.vitesseDeGlissementEnPixelsParSeconde);
      }
      continue;
    }
    goutte.phase += deltaEnSecondes * 3;
    goutte.y += goutte.vitesse * deltaEnSecondes;
    goutte.x += Math.sin(goutte.phase) * reglages.amplitudeDuZigzag * deltaEnSecondes * 10;
    goutte.x = Math.min(vitre.x + vitre.largeur - goutte.rayon, Math.max(vitre.x + goutte.rayon, goutte.x));
    // En glissant, la goutte s'amincit un peu et sème de petites gouttes.
    if (tirage() < reglages.probabiliteDeTraineeParSeconde * deltaEnSecondes && goutte.rayon > 1) {
      const rayonDeLaTrainee = 0.4 + tirage() * 0.3;
      traineesALaisser.push({ x: goutte.x, y: goutte.y - goutte.rayon * (1 + allongementDeLaGoutte(goutte)) - 1, rayon: rayonDeLaTrainee });
      goutte.rayon = Math.sqrt(Math.max(0.25, goutte.rayon ** 2 - rayonDeLaTrainee ** 2));
    }
  }

  // Une goutte sortie par le bas de la vitre disparaît.
  etat.gouttes = gouttes.filter((goutte) => goutte.y - goutte.rayon < vitre.y + vitre.hauteur);

  for (const trainee of traineesALaisser) {
    if (etat.gouttes.length < reglages.maximum) etat.gouttes.push(nouvelleGoutte(tirage, vitre, reglages, trainee));
  }

  etat.naissancesEnAttente += reglages.naissancesParSeconde * deltaEnSecondes;
  while (etat.naissancesEnAttente >= 1) {
    etat.naissancesEnAttente -= 1;
    if (etat.gouttes.length < reglages.maximum) etat.gouttes.push(nouvelleGoutte(tirage, vitre, reglages));
  }

  fusionner(etat.gouttes, reglages.rayonMaximal);
  return etat;
}
