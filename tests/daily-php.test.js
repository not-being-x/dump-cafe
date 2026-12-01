import { describe, expect, it } from 'vitest';
import {
  abandonner,
  dateLocale,
  defiDuJour,
  enregistrerExecution,
  lireBrouillon,
  lireHistorique,
  nouvellePartie,
  partieEstFinie,
  partiePourLeDefi,
  redresserLesGuillemets,
  serieEnCours,
  texteDePartage,
  valeurLisible,
} from '../src/scene/daily-php.js';
import donnees from '../src/data/defis.json';

const defi = { numero: 2, date: '2026-12-02', famille: 'fonction' };

describe('Daily PHP', () => {
  it('prend la date locale du visiteur', () => {
    expect(dateLocale(new Date(2026, 11, 2, 23, 59))).toBe('2026-12-02');
    expect(dateLocale(new Date(2027, 0, 9, 0, 1))).toBe('2027-01-09');
  });

  it('trouve le défi du jour, ou rien', () => {
    expect(defiDuJour(donnees.defis, '2026-12-01')?.numero).toBe(1);
    expect(defiDuJour(donnees.defis, '1999-01-01')).toBeNull();
  });

  it('compte les exécutions jusqu’à ce que tous les tests passent', () => {
    let partie = nouvellePartie('2026-12-02', 'fonction');
    partie = enregistrerExecution(partie, { reussis: 2, total: 5 });
    expect(partieEstFinie(partie)).toBe(false);
    partie = enregistrerExecution(partie, { reussis: 5, total: 5 });
    expect(partie).toMatchObject({ executions: 2, reussi: true });
    expect(partieEstFinie(partie)).toBe(true);
    expect(enregistrerExecution(partie, { reussis: 5, total: 5 })).toBe(partie);
    expect(texteDePartage(defi, partie, 3)).toBe('Daily PHP #2 · fonction · 2 exécutions ☕ · série 3\nhttps://var-dump.dev');
  });

  it('finit sur un abandon, sans réussite', () => {
    const partie = abandonner(nouvellePartie('2026-12-04', 'bug'));
    expect(partie).toMatchObject({ abandon: true, reussi: false });
    expect(partieEstFinie(partie)).toBe(true);
    expect(texteDePartage({ ...defi, famille: 'bug' }, partie, 0)).toContain('bug · solution vue');
  });

  it('repart d’une partie neuve si celle du jour était d’une autre famille (ancien « que va afficher »)', () => {
    const historique = lireHistorique({ '2026-12-01': { famille: 'affiche', essais: ['1'], reussi: true } });
    const defiDuPremier = { numero: 1, date: '2026-12-01', famille: 'fonction' };
    const reprise = partiePourLeDefi(historique, defiDuPremier, '2026-12-01');
    expect(reprise).toEqual({ ...nouvellePartie('2026-12-01', 'fonction'), acquis: true });
    expect(partieEstFinie(reprise)).toBe(false);
    const abandonnee = lireHistorique({ '2026-11-30': { reussi: true }, '2026-12-01': abandonner(reprise) });
    expect(serieEnCours(abandonnee, '2026-12-02')).toBe(2);
    const rate = lireHistorique({ '2026-12-01': { famille: 'affiche', reussi: false } });
    expect(partiePourLeDefi(rate, defiDuPremier, '2026-12-01')).toEqual(nouvellePartie('2026-12-01', 'fonction'));
    const enCours = { '2026-12-01': { date: '2026-12-01', famille: 'fonction', executions: 2, reussi: false, abandon: false } };
    expect(partiePourLeDefi(enCours, defiDuPremier, '2026-12-01').executions).toBe(2);
  });

  it('compte la série de jours réussis, anciennes parties « affiche » comprises', () => {
    const historique = lireHistorique({
      '2026-12-10': { famille: 'affiche', reussi: true },
      '2026-12-11': { famille: 'fonction', reussi: true },
      '2026-12-12': { famille: 'bug', reussi: true },
    });
    expect(serieEnCours(historique, '2026-12-12')).toBe(3);
    expect(serieEnCours(historique, '2026-12-13')).toBe(3);
    expect(serieEnCours(historique, '2026-12-14')).toBe(0);
  });

  it('relit un historique abîmé sans planter, et le borne à 400 jours', () => {
    expect(lireHistorique(null)).toEqual({});
    expect(lireHistorique('n’importe quoi')).toEqual({});
    expect(lireHistorique({ 'pas-une-date': {}, '2026-12-02': { executions: 'x', reussi: 'oui', famille: '<b>' } })).toEqual({
      '2026-12-02': { date: '2026-12-02', famille: 'affiche', executions: 0, reussi: false, abandon: false },
    });
    const enorme = Object.fromEntries(Array.from({ length: 500 }, (_, rang) => [`2026-${String(1 + Math.floor(rang / 28)).padStart(2, '0')}-${String(1 + (rang % 28)).padStart(2, '0')}`, { reussi: true }]));
    expect(Object.keys(lireHistorique(enorme)).length).toBeLessThanOrEqual(400);
  });

  it('affiche les valeurs attendues sans échappement unicode', () => {
    expect(valeurLisible('"caf\\u00e9"')).toBe('"café"');
    expect(valeurLisible('pas du json')).toBe('pas du json');
  });

  it('ne relit le brouillon que pour le jour même, borné à 4000 caractères', () => {
    expect(lireBrouillon({ date: '2026-12-02', code: 'x'.repeat(9000) }, '2026-12-02')).toHaveLength(4000);
    expect(lireBrouillon({ date: '2026-12-01', code: 'vieux' }, '2026-12-02')).toBeNull();
    expect(lireBrouillon('n’importe quoi', '2026-12-02')).toBeNull();
  });

  it('redresse les guillemets courbes de la ponctuation intelligente', () => {
    expect(redresserLesGuillemets('echo ‘café’ . “x”;')).toBe('echo \'café\' . "x";');
  });
});

describe('défis générés', () => {
  it('se suivent jour après jour, numérotés depuis 1, en alternant fonction et bug', () => {
    donnees.defis.forEach((d, rang) => {
      expect(d.numero).toBe(rang + 1);
      expect(d.famille).toBe(rang % 2 === 0 ? 'fonction' : 'bug');
      if (rang > 0) expect(new Date(d.date).getTime() - new Date(donnees.defis[rang - 1].date).getTime()).toBe(86_400_000);
    });
  });

  it('utilisent tous les modèles, chacun avec énoncé, code de départ, solution et 5 tests', () => {
    expect(new Set(donnees.defis.map((d) => d.modele)).size).toBeGreaterThanOrEqual(30);
    for (const d of donnees.defis) {
      for (const ligne of d.depart.split('\n')) expect(ligne.length).toBeLessThanOrEqual(72);
      expect(d.solution).toContain(`function ${d.fonction}(`);
      expect(d.tests).toHaveLength(5);
      for (const test of d.tests) expect(() => JSON.parse(test.attendu)).not.toThrow();
    }
  });
});
