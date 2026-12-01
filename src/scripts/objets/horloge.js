import {
  avancerLeMinuteur,
  basculer,
  etatInitialDuMinuteur,
  formaterLeTemps,
  libelleDeLaPhase,
  lireEtatSauvegarde,
  positionDeLAiguille,
  remettreAZero,
  tempsRestantEnMs,
} from '../../scene/pomodoro.js';
import { creerClochette } from '../audio/clochette.js';
import { brancherAppuiLong } from './appui-long.js';
import { brancherCommandes } from './commandes.js';
import { ecrirePreference, lirePreference } from '../preferences.js';

const CLE_DU_MINUTEUR = 'horloge:minuteur';
// Un clic simple attend ce délai pour ne pas être confondu avec le premier clic d'un double-clic (comme la radio).
const DELAI_DU_DOUBLE_CLIC_EN_MS = 350;
// Le temps de passer la souris de l'horloge au minuteur.
const DELAI_AVANT_DE_CACHER_EN_MS = 500;
// Mise à jour de l'affichage, pas une animation : le temps lui-même vient de l'heure de fin.
const INTERVALLE_D_AFFICHAGE_EN_MS = 250;

export function brancherHorloge(bouton) {
  const calque = bouton.parentElement;
  const aiguilles = calque.querySelector('.horloge__aiguilles');
  const minuteur = calque.querySelector('.horloge__minuteur');
  const temps = minuteur.querySelector('[data-temps]');
  const phase = minuteur.querySelector('[data-phase]');
  const annonce = calque.querySelector('[data-annonce-horloge]');
  const titreDeLaPage = document.title;
  const clochette = creerClochette();

  let etat = lireEtatSauvegarde(lirePreference(CLE_DU_MINUTEUR, null), Date.now());
  let estSurvolee = false;
  let masquagePrevu = 0;
  let clicEnAttente = 0;
  let affichage = 0;
  let finDePhase = 0;

  const annoncer = (texte) => {
    annonce.textContent = texte;
  };

  const sauvegarder = () => ecrirePreference(CLE_DU_MINUTEUR, etat);

  const afficher = () => {
    const maintenant = Date.now();
    const reste = formaterLeTemps(tempsRestantEnMs(etat, maintenant));
    const libelle = etat.statut === 'en-pause' ? 'en pause' : libelleDeLaPhase(etat);
    temps.textContent = reste;
    phase.textContent = libelle;
    minuteur.dataset.statut = etat.statut;
    aiguilles.dataset.position = String(positionDeLAiguille(etat, maintenant));
    bouton.setAttribute('aria-pressed', String(etat.statut === 'en-cours'));
    const montrer = etat.statut !== 'arret' || estSurvolee || bouton.matches(':focus-visible');
    minuteur.dataset.visible = String(montrer);
    document.title = etat.statut === 'arret' ? titreDeLaPage : `${reste} · ${libelle} — ${titreDeLaPage}`;
  };

  // Fin d'une ou de plusieurs phases (retour après une absence) : une seule clochette, puis la phase suivante.
  const avancer = () => {
    const { etat: suivant, phasesTerminees } = avancerLeMinuteur(etat, Date.now());
    if (phasesTerminees > 0) {
      etat = suivant;
      sauvegarder();
      suivreLeTemps();
      clochette.sonner().catch(() => {});
      annoncer(`${libelleDeLaPhase(etat)} : ${formaterLeTemps(tempsRestantEnMs(etat, Date.now()))}`);
    }
    afficher();
  };

  // L'intervalle met l'affichage à jour ; une minuterie unique vise la fin de phase : onglet caché, Chrome
  // ralentit les minuteries enchaînées jusqu'à une par minute, mais une minuterie isolée seulement à une seconde.
  const suivreLeTemps = () => {
    window.clearInterval(affichage);
    window.clearTimeout(finDePhase);
    affichage = 0;
    finDePhase = 0;
    if (etat.statut !== 'en-cours') return;
    affichage = window.setInterval(avancer, INTERVALLE_D_AFFICHAGE_EN_MS);
    finDePhase = window.setTimeout(avancer, Math.max(0, etat.finA - Date.now()) + 50);
  };

  const changer = (nouvelEtat, message) => {
    etat = nouvelEtat;
    sauvegarder();
    suivreLeTemps();
    annoncer(message);
    afficher();
  };

  const basculerLeMinuteur = () => {
    const nouvelEtat = basculer(etat, Date.now());
    const reste = formaterLeTemps(tempsRestantEnMs(nouvelEtat, Date.now()));
    const message =
      nouvelEtat.statut === 'en-pause' ? `Minuteur en pause, ${reste} restantes` : `${libelleDeLaPhase(nouvelEtat)}, ${reste} restantes`;
    changer(nouvelEtat, message);
  };

  const remettreLeMinuteurAZero = () => {
    window.clearTimeout(clicEnAttente);
    clicEnAttente = 0;
    changer(remettreAZero(), 'Minuteur remis à zéro');
  };

  const commandes = calque.querySelector('[data-commandes="horloge"]');
  const reglages = brancherCommandes(commandes, bouton, {
    zero: () => {
      // Un vrai clic : le navigateur accorde l'audio ici (un appui long au doigt n'est pas un geste pour lui).
      clochette.preparer();
      remettreLeMinuteurAZero();
      reglages.fermer();
    },
  });
  const appuiLong = brancherAppuiLong(bouton, () => reglages.ouvrir());

  bouton.addEventListener('click', (evenement) => {
    // Le geste du visiteur : le contexte audio et la clochette se préparent ici, pour sonner plus tard.
    clochette.preparer();
    // Au toucher, pas de double-clic à attendre (la remise à zéro est dans les commandes) : on agit tout de suite.
    if (appuiLong.agitSansAttendre()) {
      basculerLeMinuteur();
      return;
    }
    if (evenement.detail >= 2) {
      window.clearTimeout(clicEnAttente);
      clicEnAttente = 0;
      remettreLeMinuteurAZero();
      return;
    }
    if (evenement.detail === 0) {
      basculerLeMinuteur();
      return;
    }
    window.clearTimeout(clicEnAttente);
    clicEnAttente = window.setTimeout(() => {
      clicEnAttente = 0;
      basculerLeMinuteur();
    }, DELAI_DU_DOUBLE_CLIC_EN_MS);
  });

  bouton.addEventListener('keydown', (evenement) => {
    if (evenement.key !== 'r' && evenement.key !== 'R') return;
    evenement.preventDefault();
    clochette.preparer();
    remettreLeMinuteurAZero();
  });

  bouton.addEventListener('pointerenter', () => {
    window.clearTimeout(masquagePrevu);
    estSurvolee = true;
    afficher();
  });
  bouton.addEventListener('pointerleave', () => {
    window.clearTimeout(masquagePrevu);
    masquagePrevu = window.setTimeout(() => {
      estSurvolee = false;
      afficher();
    }, DELAI_AVANT_DE_CACHER_EN_MS);
  });
  bouton.addEventListener('focus', afficher);
  bouton.addEventListener('blur', afficher);
  // Au retour sur l'onglet, on rattrape tout de suite les phases écoulées (les minuteries ralentissent en arrière-plan).
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) avancer();
  });

  if (etat.statut === 'arret') etat = etatInitialDuMinuteur();
  // Minuteur repris au rechargement : sans geste, le navigateur refuse l'audio. Le premier geste dans la page
  // (n'importe où : relâcher un clic ou un toucher, ou une touche) prépare la clochette.
  if (etat.statut === 'en-cours') {
    const premierGeste = () => {
      document.removeEventListener('pointerup', premierGeste);
      document.removeEventListener('keydown', premierGeste);
      clochette.preparer();
    };
    document.addEventListener('pointerup', premierGeste);
    document.addEventListener('keydown', premierGeste);
  }
  avancer();
  suivreLeTemps();
}
