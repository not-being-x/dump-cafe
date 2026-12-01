import { describe, expect, it } from 'vitest';
import {
  redresserLesGuillemets,
  abandonner,
  enregistrerExecution,
  lireBrouillon,
  valeurLisible,
  dateLocale,
  defiDuJour,
  essaisRestants,
  jouer,
  lireHistorique,
  nouvellePartie,
  partieEstFinie,
  serieEnCours,
  sortieEstJuste,
  texteDePartage,
} from '../src/scene/daily-php.js';
import donnees from '../src/data/defis.json';

const defi = { numero: 12, date: '2026-12-13', sortie: '14/19' };

describe('Daily PHP', () => {
  it('prend la date locale du visiteur', () => {
    expect(dateLocale(new Date(2026, 11, 2, 23, 59))).toBe('2026-12-02');
    expect(dateLocale(new Date(2027, 0, 9, 0, 1))).toBe('2027-01-09');
  });

  it('trouve le défi du jour, ou rien', () => {
    expect(defiDuJour(donnees.defis, '2026-12-01')?.numero).toBe(1);
    expect(defiDuJour(donnees.defis, '1999-01-01')).toBeNull();
  });

  it('compare la sortie sans tenir compte des espaces de fin ni des fins de ligne Windows', () => {
    expect(sortieEstJuste('14/19  ', '14/19')).toBe(true);
    expect(sortieEstJuste('bool(true)\r\n', 'bool(true)')).toBe(true);
    expect(sortieEstJuste(' 14/19', '14/19')).toBe(false);
    expect(sortieEstJuste('abc', 'ABC')).toBe(false);
  });

  it('donne 3 essais, s’arrête à la réussite, ignore une proposition vide', () => {
    let partie = nouvellePartie(defi.date);
    partie = jouer(partie, '   ', defi);
    expect(partie.essais).toHaveLength(0);
    partie = jouer(partie, '14/14', defi);
    expect(essaisRestants(partie)).toBe(2);
    partie = jouer(partie, '14/19', defi);
    expect(partie.reussi).toBe(true);
    expect(partieEstFinie(partie)).toBe(true);
    expect(jouer(partie, 'encore', defi)).toBe(partie);
  });

  it('finit après 3 échecs', () => {
    let partie = nouvellePartie(defi.date);
    for (const essai of ['a', 'b', 'c', 'd']) partie = jouer(partie, essai, defi);
    expect(partie.essais).toEqual(['a', 'b', 'c']);
    expect(partie.reussi).toBe(false);
    expect(partieEstFinie(partie)).toBe(true);
  });

  it('compte la série de jours réussis, sans la casser avant d’avoir joué aujourd’hui', () => {
    const historique = {
      '2026-12-10': { reussi: true },
      '2026-12-11': { reussi: true },
      '2026-12-12': { reussi: true },
    };
    expect(serieEnCours(historique, '2026-12-12')).toBe(3);
    expect(serieEnCours(historique, '2026-12-13')).toBe(3);
    expect(serieEnCours(historique, '2026-12-14')).toBe(0);
    expect(serieEnCours({ ...historique, '2026-12-11': { reussi: false } }, '2026-12-12')).toBe(1);
  });

  it('partage le score sans la réponse', () => {
    const partie = jouer(jouer(nouvellePartie(defi.date), '14/14', defi), '14/19', defi);
    const texte = texteDePartage(defi, partie, 4);
    expect(texte).toBe('Daily PHP #12 · 2/3 ·☕ · série 4\nhttps://var-dump.dev');
    expect(texte).not.toContain(defi.sortie);
  });

  it('borne l’historique relu : 400 jours au plus, essais de 200 caractères au plus', () => {
    const enorme = Object.fromEntries(
      Array.from({ length: 500 }, (_, rang) => [`2026-${String(1 + Math.floor(rang / 28)).padStart(2, '0')}-${String(1 + (rang % 28)).padStart(2, '0')}`, { essais: ['x'.repeat(5000)], reussi: true }]),
    );
    const relu = lireHistorique(enorme);
    expect(Object.keys(relu).length).toBeLessThanOrEqual(400);
    for (const partie of Object.values(relu)) expect(partie.essais[0].length).toBe(200);
  });

  it('relit un historique abîmé sans planter', () => {
    expect(lireHistorique(null)).toEqual({});
    expect(lireHistorique('n’importe quoi')).toEqual({});
    expect(lireHistorique({ 'pas-une-date': {}, '2026-12-02': { essais: [1, 'x'], reussi: 'oui' } })).toEqual({
      '2026-12-02': { date: '2026-12-02', famille: 'affiche', essais: ['x'], executions: 0, reussi: false, abandon: false },
    });
  });
});

describe('défis générés', () => {
  it('ont une sortie courte sur une ligne et du code qui tient sur l’écran du laptop', () => {
    for (const d of donnees.defis.filter((defi) => defi.famille === 'affiche')) {
      expect(d.sortie.length).toBeGreaterThan(0);
      expect(d.sortie.length).toBeLessThanOrEqual(40);
      expect(d.sortie).not.toContain('\n');
      const lignes = d.code.split('\n');
      expect(lignes.length).toBeLessThanOrEqual(11);
      for (const ligne of lignes) expect(ligne.length).toBeLessThanOrEqual(48);
    }
  });

  it('se suivent jour après jour, numérotés depuis 1, sans deux fois le même modèle de suite', () => {
    donnees.defis.forEach((d, rang) => {
      expect(d.numero).toBe(rang + 1);
      if (rang > 0) {
        expect(new Date(d.date).getTime() - new Date(donnees.defis[rang - 1].date).getTime()).toBe(86_400_000);
        expect(d.modele).not.toBe(donnees.defis[rang - 1].modele);
        expect(['affiche', 'fonction', 'bug']).toContain(d.famille);
      }
    });
  });
});

describe('Daily PHP interactif', () => {
  const defiInteractif = { numero: 2, date: '2026-12-02' };

  it('compte les exécutions jusqu’à ce que tous les tests passent', () => {
    let partie = nouvellePartie('2026-12-02', 'fonction');
    partie = enregistrerExecution(partie, { reussis: 2, total: 5 });
    partie = enregistrerExecution(partie, { reussis: 5, total: 5 });
    expect(partie).toMatchObject({ executions: 2, reussi: true });
    expect(partieEstFinie(partie)).toBe(true);
    expect(enregistrerExecution(partie, { reussis: 5, total: 5 })).toBe(partie);
    expect(texteDePartage(defiInteractif, partie, 3)).toBe('Daily PHP #2 · fonction · 2 exécutions ☕ · série 3\nhttps://var-dump.dev');
  });

  it('ne compte pas de proposition texte et finit sur un abandon, sans réussite', () => {
    let partie = nouvellePartie('2026-12-02', 'bug');
    expect(jouer(partie, '42', { sortie: '42' })).toBe(partie);
    expect(partieEstFinie(partie)).toBe(false);
    partie = abandonner(partie);
    expect(partie).toMatchObject({ abandon: true, reussi: false });
    expect(partieEstFinie(partie)).toBe(true);
    expect(texteDePartage(defiInteractif, partie, 0)).toContain('bug · solution vue');
  });

  it('affiche les valeurs attendues sans échappement unicode', () => {
    expect(valeurLisible('"caf\\u00e9"')).toBe('"café"');
    expect(valeurLisible('[1,2]')).toBe('[1,2]');
    expect(valeurLisible('pas du json')).toBe('pas du json');
  });

  it('ne relit le brouillon que pour le jour même, borné à 4000 caractères', () => {
    expect(lireBrouillon({ date: '2026-12-02', code: 'x'.repeat(9000) }, '2026-12-02')).toHaveLength(4000);
    expect(lireBrouillon({ date: '2026-12-01', code: 'vieux' }, '2026-12-02')).toBeNull();
    expect(lireBrouillon('n’importe quoi', '2026-12-02')).toBeNull();
  });
});

describe('saisie sur téléphone', () => {
  it('redresse les guillemets courbes de la ponctuation intelligente', () => {
    expect(redresserLesGuillemets('echo ‘café’ . “x”;')).toBe('echo \'café\' . "x";');
  });
});
