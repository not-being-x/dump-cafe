import { describe, expect, it } from 'vitest';
import { DELAI_ENTRE_DEUX_CAFES_EN_MS, formaterLeCompteur, peutServir, totalPourLArdoise } from '../src/scene/cafes.js';
import { motifEnRectangles } from '../src/scene/formes.js';
import { DENSITE_EN_MOUVEMENT_REDUIT, RAVIVEMENT_MAXIMAL, densiteDeLaVapeur } from '../src/scene/effets/vapeur.js';

describe('compteur de cafés', () => {
  it('accorde et sépare les milliers par une espace insécable', () => {
    expect(formaterLeCompteur(0)).toBe('0 café servi');
    expect(formaterLeCompteur(1)).toBe('1 café servi');
    expect(formaterLeCompteur(2)).toBe('2 cafés servis');
    expect(formaterLeCompteur(1234)).toBe('1 234 cafés servis');
    expect(formaterLeCompteur(1000000)).toBe('1 000 000 cafés servis');
  });

  it('se contente de « un café servi » quand le total est inconnu', () => {
    expect(formaterLeCompteur(undefined)).toBe('un café servi');
    expect(formaterLeCompteur(-3)).toBe('un café servi');
    expect(formaterLeCompteur(1.5)).toBe('un café servi');
  });

  it('écrit un total court sur l’ardoise', () => {
    expect(totalPourLArdoise(undefined)).toBe('-');
    expect(totalPourLArdoise(7)).toBe('7');
    expect(totalPourLArdoise(9999)).toBe('9\u00a0999');
    expect(totalPourLArdoise(12345)).toBe('12\u00a0k');
    expect(totalPourLArdoise(3_400_000)).toBe('3\u00a0M');
  });

  it('ne sert pas deux cafés coup sur coup', () => {
    expect(peutServir(null, 0)).toBe(true);
    expect(peutServir(1000, 1000 + DELAI_ENTRE_DEUX_CAFES_EN_MS - 1)).toBe(false);
    expect(peutServir(1000, 1000 + DELAI_ENTRE_DEUX_CAFES_EN_MS)).toBe(true);
  });
});

describe('vapeur ravivée par un café', () => {
  it('monte vite, redescend en quelques secondes, et ne bouge pas en mouvement réduit', () => {
    expect(densiteDeLaVapeur(Infinity)).toBe(1);
    expect(densiteDeLaVapeur(0)).toBe(1);
    expect(densiteDeLaVapeur(0.3)).toBeGreaterThan(1.4);
    expect(densiteDeLaVapeur(0.3)).toBeLessThanOrEqual(1 + RAVIVEMENT_MAXIMAL);
    expect(densiteDeLaVapeur(2)).toBeLessThan(densiteDeLaVapeur(0.5));
    expect(densiteDeLaVapeur(4)).toBe(1);
    expect(densiteDeLaVapeur(0.3, true)).toBe(DENSITE_EN_MOUVEMENT_REDUIT);
  });
});

describe('motif en rectangles', () => {
  it('fait un rectangle par suite de « # », ligne par ligne, décalé', () => {
    expect(motifEnRectangles(['##.#', '....', '.###'], 'menthe', { x: 10, y: 5 })).toEqual([
      { x: 10, y: 5, largeur: 2, hauteur: 1, couleur: 'menthe' },
      { x: 13, y: 5, largeur: 1, hauteur: 1, couleur: 'menthe' },
      { x: 11, y: 7, largeur: 3, hauteur: 1, couleur: 'menthe' },
    ]);
  });
});
