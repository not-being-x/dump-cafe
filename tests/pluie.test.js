import { describe, expect, it } from 'vitest';
import { FENETRE } from '../src/scene/disposition.js';
import { PALETTE } from '../src/scene/palette.js';
import {
  REGLAGES_DE_LA_PLUIE,
  avancerPluie,
  creerPluie,
  pixelsDeLaGoutte,
  reglagesDeLaPluie,
} from '../src/scene/pluie.js';
import { creerTirage } from '../src/scene/tirage.js';

const R = REGLAGES_DE_LA_PLUIE;

describe('creerPluie', () => {
  it('crée 120 gouttes, 48 en mouvement réduit', () => {
    expect(creerPluie({ tirage: creerTirage(1) })).toHaveLength(120);
    expect(creerPluie({ tirage: creerTirage(1), reglages: reglagesDeLaPluie(true) })).toHaveLength(48);
  });

  it('garde longueurs, vitesses et couleurs dans les bornes et la palette', () => {
    for (const goutte of creerPluie({ tirage: creerTirage(2) })) {
      expect(Number.isInteger(goutte.longueur)).toBe(true);
      expect(goutte.longueur).toBeGreaterThanOrEqual(R.longueurMinimale);
      expect(goutte.longueur).toBeLessThanOrEqual(R.longueurMaximale);
      expect(goutte.vitesse).toBeGreaterThanOrEqual(R.vitesseMinimaleEnPixelsParSeconde);
      expect(goutte.vitesse).toBeLessThanOrEqual(R.vitesseMaximaleEnPixelsParSeconde);
      expect(PALETTE).toHaveProperty([goutte.couleur]);
    }
  });

  it('ralentit la pluie en mouvement réduit', () => {
    const reduits = reglagesDeLaPluie(true);
    expect(reduits.vitesseMaximaleEnPixelsParSeconde).toBe(R.vitesseMaximaleEnPixelsParSeconde / 2);
    for (const goutte of creerPluie({ tirage: creerTirage(3), reglages: reduits })) {
      expect(goutte.vitesse).toBeLessThanOrEqual(reduits.vitesseMaximaleEnPixelsParSeconde);
    }
  });

  it('donne la même pluie pour la même graine', () => {
    expect(creerPluie({ tirage: creerTirage(4) })).toEqual(creerPluie({ tirage: creerTirage(4) }));
  });

  it('répartit les gouttes sur toute la hauteur dès le départ, sans vague', () => {
    const gouttes = creerPluie({ tirage: creerTirage(5) });
    const moitieHaute = gouttes.filter((g) => g.y < FENETRE.y + FENETRE.hauteur / 2).length;
    expect(moitieHaute).toBeGreaterThan(40);
    expect(moitieHaute).toBeLessThan(80);
  });
});

describe('avancerPluie', () => {
  it('fait descendre une goutte et la pousse vers la gauche selon le biais', () => {
    const goutte = { x: 100, y: 50, longueur: 4, vitesse: 100, couleur: 'menthe' };
    avancerPluie([goutte], 0.1, { tirage: creerTirage(6) });
    expect(goutte.y).toBeCloseTo(60);
    expect(goutte.x).toBeCloseTo(100 - 10 * R.biais);
  });

  it('ne bouge rien avec un delta nul', () => {
    const goutte = { x: 100, y: 50, longueur: 4, vitesse: 100, couleur: 'menthe' };
    avancerPluie([goutte], 0, { tirage: creerTirage(7) });
    expect(goutte).toEqual({ x: 100, y: 50, longueur: 4, vitesse: 100, couleur: 'menthe' });
  });

  it('fait renaître au-dessus de la vitre une goutte sortie par le bas', () => {
    const goutte = { x: 100, y: FENETRE.y + FENETRE.hauteur + R.longueurMaximale - 1, longueur: 4, vitesse: 100, couleur: 'menthe' };
    avancerPluie([goutte], 0.05, { tirage: creerTirage(8) });
    expect(goutte.y).toBeLessThan(FENETRE.y);
    expect(goutte.x).toBeGreaterThanOrEqual(FENETRE.x);
  });

  it('garde le même nombre de gouttes, toutes dans le cycle, sur 1 000 pas', () => {
    const tirage = creerTirage(9);
    const gouttes = creerPluie({ tirage });
    for (let pas = 0; pas < 1000; pas += 1) avancerPluie(gouttes, 1 / 60, { tirage });
    expect(gouttes).toHaveLength(R.nombreDeGouttes);
    for (const goutte of gouttes) {
      expect(goutte.y).toBeGreaterThanOrEqual(FENETRE.y - 3 * R.longueurMaximale);
      expect(goutte.y).toBeLessThan(FENETRE.y + FENETRE.hauteur + R.longueurMaximale);
    }
  });
});

describe('pixelsDeLaGoutte', () => {
  it('trace un pixel par unité de longueur, en coordonnées entières, en remontant vers la droite', () => {
    const pixels = pixelsDeLaGoutte({ x: 100.4, y: 50.6, longueur: 5 });
    expect(pixels).toHaveLength(5);
    expect(pixels.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y))).toBe(true);
    expect(pixels[0]).toEqual({ x: 100, y: 51 });
    expect(pixels.at(-1)).toEqual({ x: 101, y: 47 });
  });

  it('ne décale que d’un pixel sur quatre de hauteur', () => {
    const pixels = pixelsDeLaGoutte({ x: 10, y: 20, longueur: 4 });
    expect(pixels.map((p) => p.x)).toEqual([10, 10, 11, 11]);
  });
});
