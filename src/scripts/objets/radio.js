import {
  basculer,
  changerLeVolumeDe,
  etatInitialDeLaRadio,
  gainDeLaRadio,
  NIVEAUX_DE_VOLUME,
  paliersDeMolette,
} from '../../scene/radio.js';
import { CONSTANTE_DE_RAMPE_EN_SECONDES, creerSonDePluie } from '../audio/pluie.js';
import { ecrirePreference, lirePreference } from '../preferences.js';

const CLE_DU_VOLUME = 'radio:volume';
// Après la rampe de coupure (environ 5 constantes de temps), on suspend le contexte audio pour ne rien calculer.
const DELAI_AVANT_SUSPENSION_EN_MS = CONSTANTE_DE_RAMPE_EN_SECONDES * 5 * 1000;
const DUREE_DE_L_INDICATEUR_APRES_REGLAGE_EN_MS = 1500;
// Le temps de glisser la souris de la radio jusqu'aux liens de la mention.
const DELAI_AVANT_DE_CACHER_EN_MS = 500;

const TOUCHES_DE_VOLUME = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };

export function brancherRadio(bouton) {
  const calque = bouton.parentElement;
  const indicateur = calque.querySelector('.radio__volume');
  const barres = [...indicateur.querySelectorAll('.radio__barre')];
  const mention = calque.querySelector('.radio__mention');
  const annonce = calque.querySelector('[data-annonce-radio]');

  let etat = etatInitialDeLaRadio(lirePreference(CLE_DU_VOLUME, undefined));
  let contexte = null;
  let son = null;
  let suspensionPrevue = 0;
  let cumulDeMolette = 0;
  let estSurvolee = false;
  let reglageRecent = 0;
  let masquagePrevu = 0;

  const afficherLEtat = () => {
    bouton.dataset.allumee = String(etat.allumee);
    bouton.setAttribute('aria-pressed', String(etat.allumee));
    barres.forEach((barre, rang) => barre.classList.toggle('radio__barre--pleine', rang < etat.volume));
  };

  // Indicateur et mention : visibles tant que la radio ou la mention est survolée ou a le focus ; l'indicateur aussi après un réglage.
  const afficherLInterface = () => {
    const mentionActive = mention.matches(':hover, :focus-within');
    const montrer = estSurvolee || mentionActive || bouton.matches(':focus-visible');
    indicateur.dataset.visible = String(montrer || Boolean(reglageRecent));
    mention.dataset.visible = String(montrer);
  };

  const survoler = () => {
    window.clearTimeout(masquagePrevu);
    estSurvolee = true;
    afficherLInterface();
  };

  const quitter = () => {
    window.clearTimeout(masquagePrevu);
    masquagePrevu = window.setTimeout(() => {
      estSurvolee = false;
      afficherLInterface();
    }, DELAI_AVANT_DE_CACHER_EN_MS);
  };

  // Rien ne joue avant un geste : le contexte audio naît au premier allumage.
  const appliquerLeSon = async () => {
    window.clearTimeout(suspensionPrevue);
    if (etat.allumee) {
      contexte ??= new AudioContext();
      son ??= creerSonDePluie(contexte);
      await contexte.resume();
    }
    (await son)?.regler(gainDeLaRadio(etat));
    // L'état est relu après l'attente : un allumage arrivé entre-temps ne doit pas être coupé.
    if (!etat.allumee && contexte) {
      window.clearTimeout(suspensionPrevue);
      suspensionPrevue = window.setTimeout(() => {
        if (!etat.allumee) contexte?.suspend();
      }, DELAI_AVANT_SUSPENSION_EN_MS);
    }
  };

  const changer = (nouvelEtat) => {
    const volumeAChange = nouvelEtat.volume !== etat.volume;
    etat = nouvelEtat;
    if (volumeAChange) {
      ecrirePreference(CLE_DU_VOLUME, etat.volume);
      annonce.textContent = `Volume ${etat.volume} sur ${NIVEAUX_DE_VOLUME}`;
      window.clearTimeout(reglageRecent);
      reglageRecent = window.setTimeout(() => {
        reglageRecent = 0;
        afficherLInterface();
      }, DUREE_DE_L_INDICATEUR_APRES_REGLAGE_EN_MS);
    }
    afficherLEtat();
    afficherLInterface();
    // Si le navigateur refuse l'audio, la radio revient éteinte plutôt que d'afficher un voyant allumé sans son.
    appliquerLeSon().catch(() => {
      son = null;
      etat = { ...etat, allumee: false };
      afficherLEtat();
    });
  };

  bouton.addEventListener('click', () => changer(basculer(etat)));

  bouton.addEventListener('keydown', (evenement) => {
    const sens = TOUCHES_DE_VOLUME[evenement.key];
    if (!sens) return;
    evenement.preventDefault();
    changer(changerLeVolumeDe(etat, sens));
  });

  // La molette règle le volume au survol de la radio ; la page ne défile pas.
  bouton.addEventListener(
    'wheel',
    (evenement) => {
      evenement.preventDefault();
      // En mode « lignes » (deltaMode 1), un cran vaut environ 3 lignes : on ramène en pixels pour garder un palier par cran.
      const deltaEnPixels = evenement.deltaMode === 1 ? evenement.deltaY * 16 : evenement.deltaY;
      const { paliers, reste } = paliersDeMolette(cumulDeMolette - deltaEnPixels);
      cumulDeMolette = reste;
      if (paliers !== 0) changer(changerLeVolumeDe(etat, paliers));
    },
    { passive: false },
  );

  for (const element of [bouton, mention]) {
    element.addEventListener('pointerenter', survoler);
    element.addEventListener('pointerleave', quitter);
    element.addEventListener('focusin', survoler);
    element.addEventListener('focusout', quitter);
  }

  afficherLEtat();
}
