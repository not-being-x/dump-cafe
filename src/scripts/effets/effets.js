import { creerTirage } from '../../scene/tirage.js';
import { libererContexteGL } from '../webgl/programme.js';
import { demarrerBoucle } from '../scene/boucle.js';

// Chef d'orchestre des effets WebGL (décision 0010) : une seule boucle, un temps commun, un éclair partagé.
// Chaque effet se crée à part : s'il échoue (pas de WebGL, shader refusé), seul lui retombe sur son repli.
// Il y retombe aussi en cours de route : erreur pendant une image, ou contexte WebGL perdu (veille du GPU, mobile).
// fabriques : [{ nom, creer(options) → { gl?, image({ temps, delta, eclair }) → { eclair? }, changerDeMouvement? }, reussite?(), repli() }]
// options (facultatif) : transmises à chaque fabrique, avec le tirage et la préférence de mouvement (la composition).
// Renvoie arreter() : la boucle, les écouteurs et chaque effet s'arrêtent ; les effets peuvent alors être relancés.
export function demarrerLesEffets(fabriques, options = {}) {
  const tirage = creerTirage(Date.now());
  const preferenceDeMouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
  let temps = 0;
  let eclair = 0;

  const signaler = (nom, erreur) =>
    console.info(`Effet « ${nom} » indisponible, rendu de repli :`, erreur instanceof Error ? erreur.message : erreur);

  let effets = [];
  const abandonner = (enCours, erreur) => {
    if (!effets.includes(enCours)) return;
    effets = effets.filter((effet) => effet !== enCours);
    signaler(enCours.fabrique.nom, erreur);
    libererContexteGL(enCours.effet.gl);
    enCours.fabrique.repli();
  };

  for (const fabrique of fabriques) {
    try {
      const effet = fabrique.creer({ ...options, tirage, mouvementReduit: preferenceDeMouvement.matches });
      const enCours = { fabrique, effet, quandLeContexteEstPerdu: () => abandonner(enCours, 'contexte WebGL perdu') };
      effets.push(enCours);
      effet.gl?.canvas?.addEventListener?.('webglcontextlost', enCours.quandLeContexteEstPerdu);
      fabrique.reussite?.();
    } catch (erreur) {
      signaler(fabrique.nom, erreur);
      fabrique.repli();
    }
  }
  if (effets.length === 0) return () => {};

  const suivreLaPreference = (evenement) => {
    for (const { effet } of effets) effet.changerDeMouvement?.(evenement.matches, temps);
  };
  preferenceDeMouvement.addEventListener('change', suivreLaPreference);

  const arreterLaBoucle = demarrerBoucle((delta) => {
    temps += delta;
    let eclairDeCetteImage = 0;
    for (const enCours of [...effets]) {
      try {
        const resultat = enCours.effet.image({ temps, delta, eclair });
        if (resultat?.eclair) eclairDeCetteImage = Math.max(eclairDeCetteImage, resultat.eclair);
      } catch (erreur) {
        abandonner(enCours, erreur);
      }
    }
    eclair = eclairDeCetteImage;
  });

  return function arreter() {
    arreterLaBoucle();
    preferenceDeMouvement.removeEventListener('change', suivreLaPreference);
    for (const { effet, quandLeContexteEstPerdu } of effets) {
      effet.gl?.canvas?.removeEventListener?.('webglcontextlost', quandLeContexteEstPerdu);
      effet.arreter?.();
    }
    effets = [];
  };
}
