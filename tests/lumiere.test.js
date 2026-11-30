import { describe, expect, it } from 'vitest';
import { EPAISSEUR_DU_CADRE, FENETRE, HAUTEUR_SCENE, LARGEUR_SCENE, MUR, OBJETS, TABLE } from '../src/scene/disposition.js';
import { LAMPE, RAYON_DU_HALO, couleurDuHalo, decorDeLaLumiere, flaqueSurLePlateau, formesDeLaLampe, pixelsDuHalo } from '../src/scene/lumiere.js';
import { PALETTE } from '../src/scene/palette.js';

const seChevauchent = (a, b) =>
  a.x < b.x + b.largeur && b.x < a.x + a.largeur && a.y < b.y + b.hauteur && b.y < a.y + a.hauteur;

describe('halo de la lampe', () => {
  const halo = pixelsDuHalo();

  it('éclaire le mur avec une couleur de la palette, jamais la couleur du mur', () => {
    expect(halo.length).toBeGreaterThan(200);
    expect(new Set(halo.map((p) => p.couleur))).toEqual(new Set(['vieux-rose']));
    for (const p of halo) expect(PALETTE).toHaveProperty([p.couleur]);
  });

  it('n’entre ni dans la vitre ni dans son cadre, ni sous le plateau', () => {
    const cadre = {
      x: FENETRE.x - EPAISSEUR_DU_CADRE,
      y: FENETRE.y - EPAISSEUR_DU_CADRE,
      largeur: FENETRE.largeur + 2 * EPAISSEUR_DU_CADRE,
      hauteur: FENETRE.hauteur + 2 * EPAISSEUR_DU_CADRE,
    };
    for (const p of halo) {
      expect(seChevauchent({ x: p.x, y: p.y, largeur: 1, hauteur: 1 }, cadre)).toBe(false);
      expect(p.y).toBeLessThan(TABLE[0].y);
    }
  });

  it('reste loin des bords de la scène et du plafond tramé (le prolongement reste uni)', () => {
    const basDuPlafond = MUR.at(-1).y;
    for (const p of halo) {
      expect(p.x).toBeGreaterThanOrEqual(2);
      expect(p.x).toBeLessThan(LARGEUR_SCENE - 2);
      expect(p.y).toBeGreaterThanOrEqual(basDuPlafond);
      expect(p.y).toBeLessThan(HAUTEUR_SCENE - 2);
    }
  });

  it('est plus dense près de l’ampoule que loin', () => {
    const densite = (de, a) => {
      let eclaires = 0;
      let total = 0;
      for (let y = LAMPE.ampouleY - a; y <= LAMPE.ampouleY + a; y += 1) {
        for (let x = LAMPE.x - a; x <= LAMPE.x + a; x += 1) {
          const d = Math.hypot(x - LAMPE.x, (y - LAMPE.ampouleY) * 1.2);
          if (d < de || d >= a || y >= TABLE[0].y) continue;
          total += 1;
          if (couleurDuHalo(x, y)) eclaires += 1;
        }
      }
      return eclaires / total;
    };
    expect(densite(0, 15)).toBeGreaterThan(densite(30, RAYON_DU_HALO));
  });
});

describe('lampe et flaque de lumière', () => {
  it('ne chevauche aucun objet', () => {
    for (const forme of formesDeLaLampe()) {
      for (const objet of OBJETS) expect(seChevauchent(forme, objet)).toBe(false);
    }
  });

  it('pend d’une rosace dans le plafond, à distance du bord haut (fil jamais coupé par le prolongement)', () => {
    const formes = formesDeLaLampe();
    const plusHaute = Math.min(...formes.map((f) => f.y));
    expect(plusHaute).toBeGreaterThanOrEqual(2);
    expect(plusHaute).toBeLessThan(MUR.at(-1).y);
  });

  it('est faite de pixels entiers et de couleurs de la palette', () => {
    const formes = decorDeLaLumiere();
    for (const f of formes) {
      expect([f.x, f.y, f.largeur, f.hauteur].every(Number.isInteger)).toBe(true);
      expect(PALETTE).toHaveProperty([f.couleur]);
    }
  });

  it('éclaire le plateau sous la lampe sans toucher les bords de la scène', () => {
    const flaque = flaqueSurLePlateau();
    const plateau = TABLE[0];
    expect(flaque.length).toBeGreaterThan(20);
    for (const f of flaque) {
      expect(f.y).toBeGreaterThanOrEqual(plateau.y);
      expect(f.y).toBeLessThan(plateau.y + plateau.hauteur);
      expect(f.x).toBeGreaterThan(0);
      expect(f.x).toBeLessThan(LARGEUR_SCENE - 1);
      expect(['orange', 'ambre']).toContain(f.couleur);
    }
  });
});
