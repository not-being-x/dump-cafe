import { describe, expect, it } from 'vitest';
import { couleurEnZones, couleurTramee, rangeesTramees, regrouperLesRangees, seuilDeBayer } from '../src/scene/tramage.js';

const blocDe4Par4 = (rappel) => Array.from({ length: 16 }, (_, i) => rappel(i % 4, Math.floor(i / 4)));

describe('seuilDeBayer', () => {
  it('donne 16 seuils distincts entre 0 et 1 sur un bloc de 4 × 4, répétés ensuite', () => {
    const seuils = blocDe4Par4(seuilDeBayer);
    expect(new Set(seuils).size).toBe(16);
    expect(seuils.every((s) => s > 0 && s < 1)).toBe(true);
    expect(seuilDeBayer(5, 6)).toBe(seuilDeBayer(1, 2));
    expect(seuilDeBayer(-1, -1)).toBe(seuilDeBayer(3, 3));
  });
});

describe('couleurTramee', () => {
  const rampe = ['prune', 'vieux-rose'];

  it('donne une couleur pure aux extrémités', () => {
    expect(new Set(blocDe4Par4((x, y) => couleurTramee(0, rampe, x, y)))).toEqual(new Set(['prune']));
    expect(new Set(blocDe4Par4((x, y) => couleurTramee(1, rampe, x, y)))).toEqual(new Set(['vieux-rose']));
  });

  it('mélange à moitié à mi-niveau, en damier', () => {
    const couleurs = blocDe4Par4((x, y) => couleurTramee(0.5, rampe, x, y));
    expect(couleurs.filter((c) => c === 'vieux-rose')).toHaveLength(8);
    expect(couleurTramee(0.5, rampe, 0, 0)).not.toBe(couleurTramee(0.5, rampe, 1, 0));
  });

  it('borne le niveau et suit une rampe de trois couleurs', () => {
    expect(couleurTramee(2, rampe, 0, 0)).toBe('vieux-rose');
    expect(couleurTramee(-1, rampe, 0, 0)).toBe('prune');
    const trois = ['bois', 'orange', 'ambre'];
    expect(new Set(blocDe4Par4((x, y) => couleurTramee(0.5, trois, x, y)))).toEqual(new Set(['orange']));
  });
});

describe('rangeesTramees', () => {
  const rangees = rangeesTramees({ debut: 10, fin: 22, depuis: 'ardoise', vers: 'encre' });

  it('donne des rangées contiguës d’1 px de debut à fin', () => {
    expect(rangees).toHaveLength(12);
    rangees.forEach((r, i) => expect(r).toMatchObject({ y: 10 + i, hauteur: 1 }));
  });

  it('commence par la première couleur et finit par la seconde, de plus en plus présente', () => {
    expect(rangees[0].couleur).toBe('ardoise');
    expect(rangees.at(-1).couleur).toBe('encre');
    const encreEnHaut = rangees.slice(0, 6).filter((r) => r.couleur === 'encre').length;
    const encreEnBas = rangees.slice(6).filter((r) => r.couleur === 'encre').length;
    expect(encreEnBas).toBeGreaterThan(encreEnHaut);
  });
});

describe('regrouperLesRangees', () => {
  it('fusionne les rangées voisines de même couleur', () => {
    expect(regrouperLesRangees([
      { y: 0, hauteur: 1, couleur: 'a' },
      { y: 1, hauteur: 2, couleur: 'a' },
      { y: 3, hauteur: 1, couleur: 'b' },
    ])).toEqual([{ y: 0, hauteur: 3, couleur: 'a' }, { y: 3, hauteur: 1, couleur: 'b' }]);
  });
});

describe('couleurEnZones', () => {
  const zones = [{ jusqua: 5, couleur: 'ambre' }, { jusqua: 12, couleur: 'orange' }];

  it('donne une couleur pleine au cœur de chaque zone', () => {
    for (const [x, y] of [[0, 0], [1, 0], [0, 1]]) {
      expect(couleurEnZones(1, zones, x, y)).toBe('ambre');
      expect(couleurEnZones(7, zones, x, y)).toBe('orange');
    }
  });

  it('alterne en damier régulier dans la frange, vers la zone suivante puis vers rien', () => {
    expect(couleurEnZones(4, zones, 0, 0)).toBe('ambre');
    expect(couleurEnZones(4, zones, 1, 0)).toBe('orange');
    expect(couleurEnZones(11, zones, 0, 0)).toBe('orange');
    expect(couleurEnZones(11, zones, 1, 0)).toBeNull();
  });

  it('ne donne rien au-delà de la dernière zone', () => {
    expect(couleurEnZones(12, zones, 0, 0)).toBeNull();
  });
});
