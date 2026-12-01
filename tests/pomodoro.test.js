import { describe, expect, it } from 'vitest';
import {
  DUREES_EN_SECONDES,
  avancerLeMinuteur,
  basculer,
  etatInitialDuMinuteur,
  formaterLeTemps,
  libelleDeLaPhase,
  lireEtatSauvegarde,
  positionDeLAiguille,
  remettreAZero,
  tempsRestantEnMs,
} from '../src/scene/pomodoro.js';

const MINUTE = 60 * 1000;

describe('minuteur Pomodoro', () => {
  it('dure 25 min de travail, 5 de pause et 15 de pause longue', () => {
    expect(DUREES_EN_SECONDES).toEqual({ travail: 1500, pause: 300, 'pause-longue': 900 });
    expect(formaterLeTemps(tempsRestantEnMs(etatInitialDuMinuteur(), 0))).toBe('25:00');
  });

  it('enchaîne 4 travaux et 3 pauses, puis une pause longue, puis revient au travail 1', () => {
    let etat = basculer(etatInitialDuMinuteur(), 0);
    const suite = [libelleDeLaPhase(etat)];
    for (let i = 0; i < 8; i += 1) {
      ({ etat } = avancerLeMinuteur(etat, etat.finA));
      suite.push(libelleDeLaPhase(etat));
    }
    expect(suite).toEqual([
      'travail 1/4', 'pause', 'travail 2/4', 'pause', 'travail 3/4', 'pause', 'travail 4/4', 'pause longue', 'travail 1/4',
    ]);
  });

  it('garde le temps restant pendant une pause et le reprend', () => {
    let etat = basculer(etatInitialDuMinuteur(), 0);
    etat = basculer(etat, 10 * MINUTE);
    expect(etat.statut).toBe('en-pause');
    expect(tempsRestantEnMs(etat, 60 * MINUTE)).toBe(15 * MINUTE);
    expect(avancerLeMinuteur(etat, 999 * MINUTE).phasesTerminees).toBe(0);
    etat = basculer(etat, 60 * MINUTE);
    expect(etat.statut).toBe('en-cours');
    expect(tempsRestantEnMs(etat, 61 * MINUTE)).toBe(14 * MINUTE);
  });

  it('rattrape les phases écoulées après une longue absence', () => {
    const etat = basculer(etatInitialDuMinuteur(), 0);
    // 2 h : 25+5+25+5+25+5 = 90 min, puis travail 4/4 jusqu'à 115 min, puis pause longue (en cours à 120 min).
    const { etat: apres, phasesTerminees } = avancerLeMinuteur(etat, 120 * MINUTE);
    expect(libelleDeLaPhase(apres)).toBe('pause longue');
    expect(phasesTerminees).toBe(7);
    expect(formaterLeTemps(tempsRestantEnMs(apres, 120 * MINUTE))).toBe('10:00');
    const dixToursPlusTard = avancerLeMinuteur(etat, 10 * 130 * MINUTE + 120 * MINUTE).etat;
    expect(libelleDeLaPhase(dixToursPlusTard)).toBe(libelleDeLaPhase(apres));
  });

  it('remet à zéro : travail 1, à l’arrêt', () => {
    expect(remettreAZero()).toEqual(etatInitialDuMinuteur());
  });

  it('formate le temps en MM:SS, jamais négatif', () => {
    expect(formaterLeTemps(25 * MINUTE)).toBe('25:00');
    expect(formaterLeTemps(59 * 1000)).toBe('00:59');
    expect(formaterLeTemps(58_200)).toBe('00:59');
    expect(formaterLeTemps(-5000)).toBe('00:00');
  });

  it('fait faire un tour à l’aiguille par phase, en 8 positions', () => {
    const etat = basculer(etatInitialDuMinuteur(), 0);
    const positions = Array.from({ length: 26 }, (_, minute) => positionDeLAiguille(etat, minute * MINUTE));
    expect(positions[0]).toBe(0);
    expect(positions.at(-1)).toBe(7);
    expect(new Set(positions).size).toBe(8);
    for (let i = 1; i < positions.length; i += 1) expect(positions[i]).toBeGreaterThanOrEqual(positions[i - 1]);
    expect(positionDeLAiguille(etatInitialDuMinuteur(), 0)).toBe(0);
  });
});

describe('état sauvegardé', () => {
  it('reprend un minuteur en cours ou en pause cohérent', () => {
    const enCours = basculer(etatInitialDuMinuteur(), 1000);
    expect(lireEtatSauvegarde(JSON.parse(JSON.stringify(enCours)), 5000)).toEqual(enCours);
    const enPause = basculer(enCours, 60_000);
    expect(lireEtatSauvegarde(enPause, 999_999)).toEqual(enPause);
  });

  it('repart à l’arrêt sur une valeur abîmée ou absurde', () => {
    const initial = etatInitialDuMinuteur();
    for (const brut of [
      null,
      'texte',
      { phase: 'sieste', cycle: 1, statut: 'arret', resteEnMs: 0 },
      { phase: 'travail', cycle: 9, statut: 'arret', resteEnMs: 0 },
      { phase: 'travail', cycle: 1, statut: 'en-cours', finA: 1e15 },
      { phase: 'pause', cycle: 1, statut: 'en-pause', resteEnMs: 99 * MINUTE },
    ]) {
      expect(lireEtatSauvegarde(brut, 0)).toEqual(initial);
    }
  });
});
