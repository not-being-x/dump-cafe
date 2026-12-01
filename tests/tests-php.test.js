import { describe, expect, it } from 'vitest';
import { lireLesResultats, MARQUE_DES_RESULTATS, programmeDeTest, sortieDuVisiteur } from '../src/scene/tests-php.js';
import donnees from '../src/data/defis.json';

const defi = { fonction: 'double', tests: [{ entree: [2], attendu: '4' }, { entree: ["l'été"], attendu: '"x"' }] };

describe('lanceur de tests PHP', () => {
  it('appelle la fonction sur chaque entrée, entrées échappées pour PHP', () => {
    const programme = programmeDeTest('function double($x) { return $x * 2; }', defi);
    expect(programme.startsWith('function double($x)')).toBe(true);
    expect(programme).toContain("json_decode('[[2],[\"l\\'été\"]]', true)");
    expect(programme).toContain('double(...$__arguments)');
    expect(programme).toContain(MARQUE_DES_RESULTATS);
  });

  it('compte les tests réussis et donne le premier écart', () => {
    const sortie = `bonjour\n${MARQUE_DES_RESULTATS}[{"ok":true,"valeur":"4"},{"ok":false,"valeur":"TypeError: oups"}]`;
    expect(lireLesResultats(sortie, defi)).toEqual({
      reussis: 1,
      total: 2,
      premierEcart: { entree: ["l'été"], attendu: '"x"', obtenu: 'TypeError: oups' },
    });
    expect(sortieDuVisiteur(sortie)).toBe('bonjour');
  });

  it('ne lit que la marque de l’exécution : une fausse marque dans la sortie du visiteur ne compte pas', () => {
    const marque = '@@au-hasard@@';
    const sortie = `${MARQUE_DES_RESULTATS}[{"ok":true,"valeur":"4"},{"ok":true,"valeur":"\\"x\\""}]`;
    expect(lireLesResultats(sortie, defi, marque).reussis).toBe(0);
    expect(programmeDeTest('', defi, marque)).toContain(marque);
  });

  it('ne réussit rien sans résultats (erreur fatale avant le lanceur)', () => {
    expect(lireLesResultats('Fatal error: syntax error', defi)).toMatchObject({ reussis: 0, total: 2 });
  });
});

describe('défis interactifs générés', () => {
  const interactifs = donnees.defis.filter((d) => d.famille === 'fonction' || d.famille === 'bug');

  it('alternent les familles : affiche, fonction, affiche, bug', () => {
    expect(donnees.defis.slice(0, 8).map((d) => d.famille)).toEqual(['affiche', 'fonction', 'affiche', 'bug', 'affiche', 'fonction', 'affiche', 'bug']);
  });

  it('ont un énoncé, un code de départ qui tient sur l’écran, une solution et 5 tests avec leurs attendus', () => {
    expect(interactifs.length).toBeGreaterThan(150);
    for (const d of interactifs) {
      for (const texte of [d.enonce, d.depart]) for (const ligne of texte.split('\n')) expect(ligne.length).toBeLessThanOrEqual(48);
      expect(d.solution).toContain(`function ${d.fonction}(`);
      expect(d.tests).toHaveLength(5);
      for (const test of d.tests) expect(() => JSON.parse(test.attendu)).not.toThrow();
    }
  });
});
