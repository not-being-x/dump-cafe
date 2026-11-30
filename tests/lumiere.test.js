import { describe, expect, it } from 'vitest';
import { EPAISSEUR_DU_CADRE, FENETRE, LARGEUR_SCENE, MUR, OBJETS, TABLE } from '../src/scene/disposition.js';
import {
  LAMPE,
  couleurDeLaLumiere,
  decorDeLaLumiere,
  flaqueSurLePlateau,
  formesDeLaLampe,
  lueurDeLEcran,
  niveauDeLumiere,
  pixelsDeLaLumiere,
} from '../src/scene/lumiere.js';
import { PALETTE } from '../src/scene/palette.js';

const seChevauchent = (a, b) =>
  a.x < b.x + b.largeur && b.x < a.x + a.largeur && a.y < b.y + b.hauteur && b.y < a.y + a.hauteur;

const CADRE = {
  x: FENETRE.x - EPAISSEUR_DU_CADRE,
  y: FENETRE.y - EPAISSEUR_DU_CADRE,
  largeur: FENETRE.largeur + 2 * EPAISSEUR_DU_CADRE,
  hauteur: FENETRE.hauteur + 2 * EPAISSEUR_DU_CADRE,
};

describe('lumière de la lampe sur le mur', () => {
  const pixels = pixelsDeLaLumiere();

  it('éclaire le mur de deux tons chauds : vieux-rose près de l’ampoule, prune discret dans le reste du faisceau', () => {
    expect(pixels.length).toBeGreaterThan(300);
    expect(new Set(pixels.map((p) => p.couleur))).toEqual(new Set(['vieux-rose', 'prune']));
    const vieuxRose = pixels.filter((p) => p.couleur === 'vieux-rose');
    const prune = pixels.filter((p) => p.couleur === 'prune');
    expect(prune.length).toBeGreaterThan(vieuxRose.length);
    for (const p of vieuxRose) expect(p.y).toBeLessThan(LAMPE.ampouleY + 12);
    for (const p of pixels) expect(PALETTE).toHaveProperty([p.couleur]);
  });

  it('n’entre ni dans la vitre ni dans son cadre, ni sous le plateau', () => {
    for (const p of pixels) {
      expect(seChevauchent({ x: p.x, y: p.y, largeur: 1, hauteur: 1 }, CADRE)).toBe(false);
      expect(p.y).toBeLessThan(TABLE[0].y);
    }
  });

  it('laisse la pénombre aux bords de la scène et au plafond (le prolongement reste uni)', () => {
    const basDuPlafond = MUR.at(-1).y;
    for (const p of pixels) {
      expect(p.x).toBeGreaterThanOrEqual(2);
      expect(p.x).toBeLessThan(LARGEUR_SCENE - 2);
      expect(p.y).toBeGreaterThanOrEqual(basDuPlafond);
    }
    expect(niveauDeLumiere(5, 60)).toBe(0);
    expect(niveauDeLumiere(315, 120)).toBe(0);
  });

  it('éclaire en cône vers le bas : au pied de la lampe plus large et plus clair qu’au-dessus', () => {
    const largeurEclairee = (y) => {
      let largeur = 0;
      for (let x = LAMPE.x - 40; x <= LAMPE.x + 40; x += 1) if (couleurDeLaLumiere(x, y)) largeur += 1;
      return largeur;
    };
    expect(largeurEclairee(TABLE[0].y - 2)).toBeGreaterThan(largeurEclairee(LAMPE.ampouleY + 3));
    expect(largeurEclairee(TABLE[0].y - 2)).toBeGreaterThan(2 * largeurEclairee(LAMPE.abatJourY - 4));
  });

  it('s’atténue vers la table : plus clair sous l’ampoule qu’au pied du faisceau', () => {
    expect(niveauDeLumiere(LAMPE.x, LAMPE.ampouleY + 2)).toBeGreaterThan(niveauDeLumiere(LAMPE.x, TABLE[0].y - 1) + 0.3);
  });

  it('fond ses bords en damier : dans la partie large du faisceau, l’extrémité alterne avec le mur', () => {
    for (let y = LAMPE.ampouleY + 9; y < TABLE[0].y; y += 1) {
      const eclaires = [];
      for (let x = LAMPE.x - 45; x <= LAMPE.x + 45; x += 1) if (couleurDeLaLumiere(x, y)) eclaires.push(x);
      const gauche = Math.min(...eclaires);
      const bord = [1, 2, 3].map((dx) => couleurDeLaLumiere(gauche + dx, y));
      expect(bord).toContain(null);
    }
  });

  it('s’estompe en damier : au-dessus de l’abat-jour, jamais deux pixels voisins éclairés sur une rangée', () => {
    for (let y = LAMPE.abatJourY - 8; y < LAMPE.abatJourY - 2; y += 1) {
      for (let x = LAMPE.x - 30; x < LAMPE.x + 30; x += 1) {
        if (couleurDeLaLumiere(x, y)) expect(couleurDeLaLumiere(x + 1, y)).toBeNull();
      }
    }
  });

  it('s’assombrit en s’éloignant de la lampe', () => {
    expect(niveauDeLumiere(LAMPE.x, TABLE[0].y - 3)).toBeGreaterThan(niveauDeLumiere(LAMPE.x + 30, TABLE[0].y - 3));
    expect(niveauDeLumiere(LAMPE.x + 30, TABLE[0].y - 3)).toBeGreaterThanOrEqual(niveauDeLumiere(LAMPE.x + 60, TABLE[0].y - 3));
  });

  it('ne trouve aucune lumière hors de la portée parcourue (la boucle bornée ne perd rien)', () => {
    const tous = [];
    for (let y = 0; y < TABLE[0].y; y += 1) {
      for (let x = 0; x < LARGEUR_SCENE; x += 1) if (couleurDeLaLumiere(x, y)) tous.push(`${x},${y}`);
    }
    expect(tous).toEqual(pixels.map((p) => `${p.x},${p.y}`));
  });

  it('donne toujours le même résultat', () => {
    expect(pixelsDeLaLumiere()).toEqual(pixels);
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
    const vitre = { x: CADRE.x, y: 0, largeur: CADRE.largeur, hauteur: CADRE.y + CADRE.hauteur };
    for (const f of formes) expect(seChevauchent(f, vitre)).toBe(false);
    expect(Math.max(...formes.map((f) => f.y + f.hauteur))).toBe(TABLE[0].y);
  });

  it('est faite de pixels entiers et de couleurs de la palette', () => {
    for (const f of decorDeLaLumiere()) {
      expect([f.x, f.y, f.largeur, f.hauteur].every(Number.isInteger)).toBe(true);
      expect(PALETTE).toHaveProperty([f.couleur]);
    }
  });

  it('réchauffe le plateau sous la lampe (ambre au centre, puis orange, puis bois) sans toucher les bords', () => {
    const flaque = flaqueSurLePlateau();
    const plateau = TABLE[0];
    expect(flaque.length).toBeGreaterThan(40);
    expect(flaque.find((f) => f.x === LAMPE.x && f.y === plateau.y).couleur).toBe('ambre');
    for (const f of flaque) {
      expect(f.y).toBeGreaterThanOrEqual(plateau.y);
      expect(f.y).toBeLessThan(plateau.y + plateau.hauteur);
      expect(f.x).toBeGreaterThan(0);
      expect(f.x).toBeLessThan(LARGEUR_SCENE - 1);
      expect(['ambre', 'orange', 'bois']).toContain(f.couleur);
    }
  });
});

describe('lueur de l’écran du laptop', () => {
  it('pose une lueur bleutée tramée sur le plateau, devant l’écran, qui rétrécit vers l’avant', () => {
    const laptop = OBJETS.find((o) => o.id === 'laptop');
    const lueur = lueurDeLEcran();
    expect(lueur.length).toBeGreaterThan(0);
    for (const r of lueur) {
      expect(r.couleur).toBe('bleu-acier');
      expect(r.motif).toBeDefined();
      expect(r.y).toBeGreaterThanOrEqual(TABLE[0].y);
      expect(r.x).toBeGreaterThanOrEqual(laptop.x);
      expect(r.x + r.largeur).toBeLessThanOrEqual(laptop.x + laptop.largeur);
    }
    expect(lueur[1].largeur).toBeLessThan(lueur[0].largeur);
  });
});
