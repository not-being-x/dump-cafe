import { describe, expect, it } from 'vitest';
import { FENETRE } from '../src/scene/disposition.js';
import { genererExterieur, rectanglesDansLOrdre } from '../src/scene/exterieur.js';
import { creerTirage } from '../src/scene/tirage.js';
import { PALETTE } from '../src/scene/palette.js';

const estDans = (r, cadre) =>
  r.x >= cadre.x && r.y >= cadre.y && r.x + r.largeur <= cadre.x + cadre.largeur && r.y + r.hauteur <= cadre.y + cadre.hauteur;

describe('extérieur généré', () => {
  it('donne la même ville pour la même graine', () => {
    expect(genererExterieur(42)).toEqual(genererExterieur(42));
    expect(genererExterieur(42)).not.toEqual(genererExterieur(43));
  });

  it('varie les couleurs du premier rang, et ajoute arêtes et toits', () => {
    const [, premierRang] = genererExterieur().rangees;
    expect(new Set(premierRang.immeubles.map((i) => i.couleur)).size).toBeGreaterThanOrEqual(2);
    expect(premierRang.details.length).toBeGreaterThan(premierRang.immeubles.length / 2);
  });

  it('ne pose pas d’arête contre le cadre droit de la vitre', () => {
    for (const graine of [1, 2026, 99999]) {
      const [, premierRang] = genererExterieur(graine).rangees;
      const aretes = premierRang.details.filter((d) => d.largeur === 1 && d.hauteur > 5);
      for (const arete of aretes) expect(arete.x).toBeLessThan(FENETRE.x + FENETRE.largeur - 1);
    }
  });

  it('tire des nombres entre 0 et 1', () => {
    const tirage = creerTirage(7);
    for (let i = 0; i < 1000; i += 1) {
      const valeur = tirage();
      expect(valeur).toBeGreaterThanOrEqual(0);
      expect(valeur).toBeLessThan(1);
    }
  });

  for (const graine of [1, 2026, 99999]) {
    describe(`graine ${graine}`, () => {
      const exterieur = genererExterieur(graine);

      it('reste dans la vitre, en pixels entiers, avec les couleurs de la palette', () => {
        for (const r of rectanglesDansLOrdre(exterieur)) {
          expect(estDans(r, FENETRE)).toBe(true);
          expect([r.x, r.y, r.largeur, r.hauteur].every(Number.isInteger)).toBe(true);
          expect(r.largeur).toBeGreaterThan(0);
          expect(r.hauteur).toBeGreaterThan(0);
          expect(PALETTE).toHaveProperty([r.couleur]);
        }
      });

      it('allume des fenêtres seulement dans les immeubles de leur rangée', () => {
        for (const { immeubles, fenetresAllumees } of exterieur.rangees) {
          for (const fenetre of fenetresAllumees) {
            expect(immeubles.some((immeuble) => estDans(fenetre, immeuble))).toBe(true);
          }
        }
      });

      it('allume une part raisonnable des fenêtres', () => {
        const allumees = exterieur.rangees.flatMap((rangee) => rangee.fenetresAllumees).length;
        expect(allumees).toBeGreaterThan(10);
        expect(allumees).toBeLessThan(250);
      });
    });
  }
});
