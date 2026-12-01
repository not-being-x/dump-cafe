import { describe, expect, it } from 'vitest';
import { MOTIFS, dessinDepuisGrille, ellipseEnRangees, ombreEnDiagonale, trapezeEnRangees } from '../src/scene/formes.js';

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

describe('ombreEnDiagonale', () => {
  const ombre = ombreEnDiagonale({ largeur: 80, hauteur: 52, xEnHaut: 40, xEnBas: 74, largeurDuPalier: 6, couleur: 'ardoise' });
  const debutDeLaBande = (y) => Math.min(...ombre.filter((f) => f.y === y).map((f) => f.x));

  it('reste dans son cadre, en bandes de 2 rangées', () => {
    for (const f of ombre) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x + f.largeur).toBeLessThanOrEqual(80);
      expect(f.hauteur).toBeLessThanOrEqual(2);
    }
  });

  it('commence plus à gauche en haut qu’en bas : la limite descend en diagonale', () => {
    expect(debutDeLaBande(0)).toBe(40);
    expect(debutDeLaBande(50)).toBeGreaterThan(debutDeLaBande(0) + 20);
  });

  it('passe par trois paliers tramés avant l’aplat, de plus en plus couvrants', () => {
    const premiereBande = ombre.filter((f) => f.y === 0);
    expect(premiereBande.map((f) => f.motif)).toEqual(['quart', 'damier', 'trois-quarts', undefined]);
    expect(Object.values(MOTIFS).map((m) => m.length)).toEqual([1, 2, 3]);
  });
});


describe('dessinDepuisGrille', () => {
  it('fait un rectangle par suite de pixels de même caractère, en sautant les transparents', () => {
    const rectangles = dessinDepuisGrille(['.aab', 'bb.a'], { a: 'ambre', b: 'bois' });
    expect(rectangles).toEqual([
      { x: 1, y: 0, largeur: 2, hauteur: 1, couleur: 'ambre' },
      { x: 3, y: 0, largeur: 1, hauteur: 1, couleur: 'bois' },
      { x: 0, y: 1, largeur: 2, hauteur: 1, couleur: 'bois' },
      { x: 3, y: 1, largeur: 1, hauteur: 1, couleur: 'ambre' },
    ]);
  });

  it('attache une classe quand la légende en donne une', () => {
    expect(dessinDepuisGrille(['vv'], { v: { couleur: 'prune', classe: 'radio__voyant' } })).toEqual([
      { x: 0, y: 0, largeur: 2, hauteur: 1, couleur: 'prune', classe: 'radio__voyant' },
    ]);
  });

  it('refuse une grille aux lignes de longueurs différentes', () => {
    expect(() => dessinDepuisGrille(['aa', 'a'], { a: 'ambre' })).toThrow();
  });
});
