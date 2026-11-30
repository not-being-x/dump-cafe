import { describe, expect, it } from 'vitest';
import {
  BANDES_DU_PROLONGEMENT,
  COULEUR_DU_MUR,
  DECOR,
  TABLE,
  FENETRE,
  HAUTEUR_SCENE,
  LARGEUR_SCENE,
  OBJETS,
  alignementDeLaBulle,
  degradeDuProlongement,
  insetDeLaVitre,
  rectangleDeLaBulle,
} from '../src/scene/disposition.js';
import { readFileSync } from 'node:fs';
import { PALETTE } from '../src/scene/palette.js';

const estEntier = (r) => [r.x, r.y, r.largeur, r.hauteur].every(Number.isInteger);
const estDans = (r, cadre) =>
  r.x >= cadre.x && r.y >= cadre.y && r.x + r.largeur <= cadre.x + cadre.largeur && r.y + r.hauteur <= cadre.y + cadre.hauteur;
const seChevauchent = (a, b) =>
  a.x < b.x + b.largeur && b.x < a.x + a.largeur && a.y < b.y + b.hauteur && b.y < a.y + a.hauteur;

const SCENE = { x: 0, y: 0, largeur: LARGEUR_SCENE, hauteur: HAUTEUR_SCENE };

describe('disposition bureau', () => {
  it('place le décor en pixels entiers, dans la scène, avec les couleurs de la palette', () => {
    for (const forme of DECOR) {
      expect(estEntier(forme)).toBe(true);
      expect(estDans(forme, SCENE)).toBe(true);
      expect(PALETTE).toHaveProperty([forme.couleur]);
    }
  });

  it('a les cinq objets de la vision, chacun avec un libellé', () => {
    expect(OBJETS.map((objet) => objet.id)).toEqual(['radio', 'horloge', 'tableau', 'laptop', 'tasse']);
    for (const objet of OBJETS) expect(objet.libelle).toBeTruthy();
  });

  it('garde chaque objet dans la scène, ses formes dans son cadre, hors de la vitre', () => {
    for (const objet of OBJETS) {
      expect(estEntier(objet)).toBe(true);
      expect(estDans(objet, SCENE)).toBe(true);
      expect(seChevauchent(objet, FENETRE)).toBe(false);
      const cadre = { x: 0, y: 0, largeur: objet.largeur, hauteur: objet.hauteur };
      for (const forme of objet.formes) {
        expect(estEntier(forme)).toBe(true);
        expect(estDans(forme, cadre)).toBe(true);
        expect(PALETTE).toHaveProperty([forme.couleur]);
      }
    }
  });

  it('ne superpose pas deux objets', () => {
    OBJETS.forEach((a, i) => OBJETS.slice(i + 1).forEach((b) => expect(seChevauchent(a, b)).toBe(false)));
  });

  it('découpe le paysage à la vitre', () => {
    expect(insetDeLaVitre()).toBe('inset(15px 120px 80px 40px)');
  });

  it('colle la bulle au bord gauche, ou au bord droit près du bord de la scène', () => {
    expect(alignementDeLaBulle({ x: 96 })).toBe('gauche');
    expect(alignementDeLaBulle({ x: 276 })).toBe('droite');
  });

  it('garde la bulle de chaque objet dans la scène, en pixels entiers', () => {
    for (const objet of OBJETS) {
      const bulle = rectangleDeLaBulle(objet);
      expect(estEntier(bulle)).toBe(true);
      expect(estDans(bulle, SCENE)).toBe(true);
    }
  });
});

describe('prolongement du décor autour de la scène', () => {
  it('reprend le mur puis chaque bande de la table', () => {
    expect(BANDES_DU_PROLONGEMENT.map((b) => b.couleur)).toEqual([COULEUR_DU_MUR, ...TABLE.map((t) => t.couleur)]);
  });

  it('fait traverser toute la scène à la table, jusqu’en bas', () => {
    const derniere = TABLE.at(-1);
    expect(derniere.y + derniere.hauteur).toBe(HAUTEUR_SCENE);
    TABLE.slice(1).forEach((bande, rang) => expect(bande.y).toBe(TABLE[rang].y + TABLE[rang].hauteur));
  });

  it('a le même mur en JS et en SCSS', () => {
    const scss = readFileSync(new URL('../src/styles/_palette.scss', import.meta.url), 'utf8');
    expect(scss).toMatch(new RegExp(`^\\$mur: \\$${COULEUR_DU_MUR};`, 'm'));
  });

  it('produit un dégradé à arrêts nets, aligné sur la scène', () => {
    const degrade = degradeDuProlongement();
    expect(degrade).toMatch(/^linear-gradient\(to bottom, /);
    expect(degrade).toContain(`${PALETTE.prune} 0%`);
    expect(degrade).toContain(`${PALETTE.prune} calc(var(--decalage-y) + var(--echelle) * 138px)`);
    expect(degrade).toContain(`${PALETTE.bois} calc(var(--decalage-y) + var(--echelle) * 138px)`);
    expect(degrade).toContain(`${PALETTE.ardoise} 100%`);
  });
});
