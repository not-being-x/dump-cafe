import { describe, expect, it } from 'vitest';
import { lireLesResultats, MARQUE_DES_RESULTATS, programmeDeTest, sortieDuVisiteur } from '../src/scene/tests-php.js';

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
