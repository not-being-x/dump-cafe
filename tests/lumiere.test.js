import { describe, expect, it } from 'vitest';
import { EPAISSEUR_DU_CADRE, FENETRE, HAUTEUR_SCENE, LARGEUR_SCENE, MUR, OBJETS, TABLE } from '../src/scene/disposition.js';
import { HALO, LAMPE, couleurDuHalo, decorDeLaLumiere, flaqueSurLePlateau, formesDeLaLampe, pixelsDuHalo } from '../src/scene/lumiere.js';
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

  it('est plein près de l’ampoule, avec une seule frange en damier au bord (pas de grain épars)', () => {
    for (let y = LAMPE.ampouleY - 10; y < LAMPE.ampouleY + 10; y += 1) {
      for (let x = LAMPE.x - 10; x <= LAMPE.x + 10; x += 1) {
        const d = Math.hypot(x - LAMPE.x, (y - LAMPE.ampouleY) * 1.2);
        if (d < HALO.rayonPlein - HALO.largeurDeFrange && y < TABLE[0].y) expect(couleurDuHalo(x, y)).toBe('vieux-rose');
      }
    }
    for (const p of halo) {
      const d = Math.hypot(p.x - LAMPE.x, (p.y - LAMPE.ampouleY) * 1.2);
      expect(d).toBeLessThan(HALO.rayonPlein);
    }
  });
});

describe('lampe et flaque de lumière', () => {
  it('ne chevauche aucun objet', () => {
    for (const forme of formesDeLaLampe()) {
      for (const objet of OBJETS) expect(seChevauchent(forme, objet)).toBe(false);
    }
  });

  it('est posée sur la table, sans rien devant la vitre', () => {
    const formes = formesDeLaLampe();
    const vitre = { x: FENETRE.x - EPAISSEUR_DU_CADRE, y: 0, largeur: FENETRE.largeur + 2 * EPAISSEUR_DU_CADRE, hauteur: FENETRE.y + FENETRE.hauteur + EPAISSEUR_DU_CADRE };
    for (const f of formes) expect(seChevauchent(f, vitre)).toBe(false);
    expect(Math.max(...formes.map((f) => f.y + f.hauteur))).toBe(TABLE[0].y);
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
    const auCentre = flaque.filter((f) => f.x === LAMPE.x && f.y === TABLE[0].y);
    expect(auCentre.every((f) => f.couleur === 'ambre')).toBe(true);
    for (const f of flaque) {
      expect(f.x).toBeGreaterThan(0);
    }
  });
});
