import { describe, expect, it } from 'vitest';
import { MOTIFS, ellipseEnRangees, ombreEnPaliers, trapezeEnRangees } from '../src/scene/formes.js';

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

describe('ombreEnPaliers', () => {
  const paliers = ombreEnPaliers({ x: 44, y: 0, largeurDuPalier: 8, hauteur: 52, couleur: 'ardoise' });

  it('pose trois paliers contigus de plus en plus couvrants', () => {
    expect(paliers.map((p) => p.motif)).toEqual(['quart', 'damier', 'trois-quarts']);
    expect(paliers.map((p) => p.x)).toEqual([44, 52, 60]);
    const couverture = paliers.map((p) => MOTIFS[p.motif].length / 4);
    expect(couverture).toEqual([0.25, 0.5, 0.75]);
  });

  it('a des motifs dans leur tuile de 2 × 2, sans doublon', () => {
    for (const pixels of Object.values(MOTIFS)) {
      expect(new Set(pixels.map(([x, y]) => `${x},${y}`)).size).toBe(pixels.length);
      for (const [x, y] of pixels) expect([0, 1]).toContain(x) && expect([0, 1]).toContain(y);
    }
  });
});
