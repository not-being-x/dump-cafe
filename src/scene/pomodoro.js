// Minuteur Pomodoro de l'horloge (étape 5, tranché par Romain le 01/12/2026) : 25 min de travail, 5 min de pause,
// une pause longue de 15 min tous les 4 cycles, enchaînés seuls. Tout se calcule depuis une heure de fin (ms) :
// le temps reste juste onglet caché ou après une mise en veille.

export const DUREES_EN_SECONDES = { travail: 25 * 60, pause: 5 * 60, 'pause-longue': 15 * 60 };
export const CYCLES_AVANT_LA_PAUSE_LONGUE = 4;
export const POSITIONS_DE_L_AIGUILLE = 8;

const STATUTS = ['arret', 'en-cours', 'en-pause'];
const dureeEnMs = (phase) => DUREES_EN_SECONDES[phase] * 1000;

export function etatInitialDuMinuteur() {
  return { phase: 'travail', cycle: 1, statut: 'arret', finA: null, resteEnMs: dureeEnMs('travail') };
}

export function phaseSuivante({ phase, cycle }) {
  if (phase === 'travail') return cycle < CYCLES_AVANT_LA_PAUSE_LONGUE ? { phase: 'pause', cycle } : { phase: 'pause-longue', cycle };
  if (phase === 'pause') return { phase: 'travail', cycle: cycle + 1 };
  return { phase: 'travail', cycle: 1 };
}

export function demarrer(etat, maintenant) {
  if (etat.statut === 'en-cours') return etat;
  return { ...etat, statut: 'en-cours', finA: maintenant + etat.resteEnMs };
}

export function mettreEnPause(etat, maintenant) {
  if (etat.statut !== 'en-cours') return etat;
  return { ...etat, statut: 'en-pause', finA: null, resteEnMs: Math.max(0, etat.finA - maintenant) };
}

// Le clic sur l'horloge : démarrer, mettre en pause, reprendre.
export function basculer(etat, maintenant) {
  return etat.statut === 'en-cours' ? mettreEnPause(etat, maintenant) : demarrer(etat, maintenant);
}

export const remettreAZero = etatInitialDuMinuteur;

const DUREE_D_UN_TOUR_COMPLET_EN_MS =
  CYCLES_AVANT_LA_PAUSE_LONGUE * dureeEnMs('travail') + (CYCLES_AVANT_LA_PAUSE_LONGUE - 1) * dureeEnMs('pause') + dureeEnMs('pause-longue');

// Passe les phases terminées (une seule ou plusieurs après une longue absence) et dit combien l'ont été.
export function avancerLeMinuteur(etat, maintenant) {
  if (etat.statut !== 'en-cours' || maintenant < etat.finA) return { etat, phasesTerminees: 0 };
  let courant = { ...etat };
  let phasesTerminees = 0;
  // Après des heures d'absence, on saute les tours complets : le cycle d'arrivée est le même.
  const toursEntiers = Math.floor((maintenant - courant.finA) / DUREE_D_UN_TOUR_COMPLET_EN_MS);
  courant.finA += toursEntiers * DUREE_D_UN_TOUR_COMPLET_EN_MS;
  phasesTerminees += toursEntiers * 2 * CYCLES_AVANT_LA_PAUSE_LONGUE;
  while (maintenant >= courant.finA) {
    const suivante = phaseSuivante(courant);
    courant = { ...courant, ...suivante, finA: courant.finA + dureeEnMs(suivante.phase), resteEnMs: dureeEnMs(suivante.phase) };
    phasesTerminees += 1;
  }
  return { etat: courant, phasesTerminees };
}

export function tempsRestantEnMs(etat, maintenant) {
  return etat.statut === 'en-cours' ? Math.max(0, etat.finA - maintenant) : etat.resteEnMs;
}

export function formaterLeTemps(ms) {
  const secondes = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(secondes / 60);
  return `${String(minutes).padStart(2, '0')}:${String(secondes % 60).padStart(2, '0')}`;
}

export function libelleDeLaPhase({ phase, cycle }) {
  if (phase === 'travail') return `travail ${cycle}/${CYCLES_AVANT_LA_PAUSE_LONGUE}`;
  return phase === 'pause' ? 'pause' : 'pause longue';
}

// L'aiguille fait un tour par phase, en 8 positions (0 : en haut, puis dans le sens des aiguilles d'une montre).
export function positionDeLAiguille(etat, maintenant) {
  if (etat.statut === 'arret') return 0;
  const avancement = 1 - tempsRestantEnMs(etat, maintenant) / dureeEnMs(etat.phase);
  return Math.min(POSITIONS_DE_L_AIGUILLE - 1, Math.max(0, Math.floor(avancement * POSITIONS_DE_L_AIGUILLE)));
}

// Un état relu du stockage n'est gardé que s'il est cohérent ; sinon, l'horloge repart à l'arrêt.
export function lireEtatSauvegarde(brut, maintenant) {
  const initial = etatInitialDuMinuteur();
  if (!brut || typeof brut !== 'object') return initial;
  const { phase, cycle, statut, finA, resteEnMs } = brut;
  if (!(phase in DUREES_EN_SECONDES) || !STATUTS.includes(statut)) return initial;
  if (!Number.isInteger(cycle) || cycle < 1 || cycle > CYCLES_AVANT_LA_PAUSE_LONGUE) return initial;
  if (statut === 'en-cours') {
    if (!Number.isFinite(finA) || finA > maintenant + dureeEnMs(phase) + 1000) return initial;
    return { phase, cycle, statut, finA, resteEnMs: dureeEnMs(phase) };
  }
  if (!Number.isFinite(resteEnMs) || resteEnMs < 0 || resteEnMs > dureeEnMs(phase)) return initial;
  return { phase, cycle, statut, finA: null, resteEnMs };
}
