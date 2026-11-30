import { describe, expect, it } from 'vitest';
import { bandeEnDamier, ellipseEnRangees, trapezeEnRangees } from '../src/scene/formes.js';
import { bruitDeCellule } from '../src/scene/tirage.js';

describe('ellipseEnRangees', () => {
  const ellipse = ellipseEnRangees({ cx: 20, cy: 30, rx: 6, ry: 3, couleur: 'mousse' });

  it('a 2·ry + 1 rangées d’1 px, contiguës', () => {
    expect(ellipse).toHaveLength(7);
    ellipse.forEach((r, i) => expect(r).toMatchObject({ y: 27 + i, hauteur: 1, couleur: 'mousse' }));
  });

  it('est symétrique, centrée, et reste dans ses bornes', () => {
    for (const r of ellipse) {
      expect(r.x + r.largeur - 1 - 20).toBe(20 - r.x);
      expect(r.x).toBeGreaterThanOrEqual(14);
      expect(r.x + r.largeur).toBeLessThanOrEqual(27);
    }
    expect(ellipse[3].largeur).toBe(13);
    expect(ellipse[0].largeur).toBeLessThan(ellipse[3].largeur);
  });
});

describe('trapezeEnRangees', () => {
  it('passe de la demi-largeur du haut à celle du bas', () => {
    const pot = trapezeEnRangees({ cx: 20, y: 124, hauteur: 5, demiLargeurHaut: 8, demiLargeurBas: 4, couleur: 'prune' });
    expect(pot).toHaveLength(5);
    expect(pot[0]).toMatchObject({ x: 12, y: 124, largeur: 17 });
    expect(pot.at(-1)).toMatchObject({ x: 16, y: 128, largeur: 9 });
  });
});

describe('bruitDeCellule', () => {
  it('donne une valeur stable entre 0 et 1, différente d’une cellule à l’autre', () => {
    const valeurs = Array.from({ length: 50 }, (_, i) => bruitDeCellule(i, i * 3));
    expect(valeurs.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(new Set(valeurs).size).toBeGreaterThan(45);
    expect(bruitDeCellule(7, 9)).toBe(bruitDeCellule(7, 9));
  });
});

describe('bandeEnDamier', () => {
  it('pose un pixel sur deux en damier, dans la bande', () => {
    const pixels = bandeEnDamier({ x: 10, y: 4, largeur: 4, hauteur: 3, couleur: 'ardoise' });
    expect(pixels).toHaveLength(6);
    for (const p of pixels) {
      expect((p.x + p.y) % 2).toBe(0);
      expect(p.x).toBeGreaterThanOrEqual(10);
      expect(p.x).toBeLessThan(14);
      expect(p.y).toBeGreaterThanOrEqual(4);
      expect(p.y).toBeLessThan(7);
    }
  });
});
