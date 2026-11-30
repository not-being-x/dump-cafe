import { describe, expect, it } from 'vitest';
import { FENETRE } from '../src/scene/disposition.js';
import { PALETTE } from '../src/scene/palette.js';
import {
  COUCHES_DE_LA_PLUIE,
  avancerPluie,
  creerPluie,
  pixelsDeLaGoutte,
  reglagesDeLaPluie,
} from '../src/scene/pluie.js';
import { creerTirage } from '../src/scene/tirage.js';

const [LOINTAINE, PROCHE] = COUCHES_DE_LA_PLUIE;

describe('couches de la pluie', () => {
  it('a une couche lointaine, lente, courte et sombre, puis une proche, rapide, longue et claire', () => {
    expect(COUCHES_DE_LA_PLUIE.map((c) => c.nom)).toEqual(['lointaine', 'proche']);
    expect(LOINTAINE.vitesseMaximaleEnPixelsParSeconde).toBeLessThan(PROCHE.vitesseMinimaleEnPixelsParSeconde);
    expect(LOINTAINE.longueurMaximale).toBeLessThan(PROCHE.longueurMinimale);
    expect(LOINTAINE.couleur).toBe('bleu-acier');
    expect(PROCHE.couleur).toBe('sarcelle');
  });

  it('souffle le même vent sur les deux couches', () => {
    expect(LOINTAINE.biais).toBe(PROCHE.biais);
  });

  it('n’utilise que des couleurs de la palette', () => {
    for (const couche of COUCHES_DE_LA_PLUIE) expect(PALETTE).toHaveProperty([couche.couleur]);
  });

  it('réduit chaque couche en mouvement réduit : 40 % des gouttes, moitié de la vitesse', () => {
    for (const couche of COUCHES_DE_LA_PLUIE) {
      const reduite = reglagesDeLaPluie(true, couche);
      expect(reduite.nombreDeGouttes).toBe(Math.round(couche.nombreDeGouttes * 0.4));
      expect(reduite.vitesseMaximaleEnPixelsParSeconde).toBe(couche.vitesseMaximaleEnPixelsParSeconde / 2);
      expect(reglagesDeLaPluie(false, couche)).toBe(couche);
    }
  });
});

describe.each(COUCHES_DE_LA_PLUIE)('couche $nom', (couche) => {
  it('crée le bon nombre de gouttes, dans les bornes de la couche', () => {
    const gouttes = creerPluie({ tirage: creerTirage(2), reglages: couche });
    expect(gouttes).toHaveLength(couche.nombreDeGouttes);
    for (const goutte of gouttes) {
      expect(Number.isInteger(goutte.longueur)).toBe(true);
      expect(goutte.longueur).toBeGreaterThanOrEqual(couche.longueurMinimale);
      expect(goutte.longueur).toBeLessThanOrEqual(couche.longueurMaximale);
      expect(goutte.vitesse).toBeGreaterThanOrEqual(couche.vitesseMinimaleEnPixelsParSeconde);
      expect(goutte.vitesse).toBeLessThanOrEqual(couche.vitesseMaximaleEnPixelsParSeconde);
    }
  });

  it('donne la même pluie pour la même graine', () => {
    expect(creerPluie({ tirage: creerTirage(4), reglages: couche })).toEqual(creerPluie({ tirage: creerTirage(4), reglages: couche }));
  });

  it('répartit les gouttes sur toute la hauteur dès le départ, sans vague', () => {
    const gouttes = creerPluie({ tirage: creerTirage(5), reglages: couche });
    const moitieHaute = gouttes.filter((g) => g.y < FENETRE.y + FENETRE.hauteur / 2).length;
    expect(moitieHaute / gouttes.length).toBeGreaterThan(0.3);
    expect(moitieHaute / gouttes.length).toBeLessThan(0.7);
  });

  it('garde le même nombre de gouttes, toutes dans le cycle, sur 1 000 pas', () => {
    const tirage = creerTirage(9);
    const gouttes = creerPluie({ tirage, reglages: couche });
    for (let pas = 0; pas < 1000; pas += 1) avancerPluie(gouttes, 1 / 60, { tirage, reglages: couche });
    expect(gouttes).toHaveLength(couche.nombreDeGouttes);
    for (const goutte of gouttes) {
      expect(goutte.y).toBeGreaterThanOrEqual(FENETRE.y - 3 * couche.longueurMaximale);
      expect(goutte.y).toBeLessThan(FENETRE.y + FENETRE.hauteur + couche.longueurMaximale);
    }
  });
});

describe('avancerPluie', () => {
  it('fait descendre une goutte et la pousse vers la gauche selon le biais', () => {
    const goutte = { x: 100, y: 50, longueur: 4, vitesse: 100 };
    avancerPluie([goutte], 0.1, { tirage: creerTirage(6), reglages: PROCHE });
    expect(goutte.y).toBeCloseTo(60);
    expect(goutte.x).toBeCloseTo(100 - 10 * PROCHE.biais);
  });

  it('ne bouge rien avec un delta nul', () => {
    const goutte = { x: 100, y: 50, longueur: 4, vitesse: 100 };
    avancerPluie([goutte], 0, { tirage: creerTirage(7), reglages: PROCHE });
    expect(goutte).toEqual({ x: 100, y: 50, longueur: 4, vitesse: 100 });
  });

  it('fait renaître au-dessus de la vitre une goutte sortie par le bas', () => {
    const goutte = { x: 100, y: FENETRE.y + FENETRE.hauteur + PROCHE.longueurMaximale - 1, longueur: 4, vitesse: 100 };
    avancerPluie([goutte], 0.05, { tirage: creerTirage(8), reglages: PROCHE });
    expect(goutte.y).toBeLessThan(FENETRE.y);
    expect(goutte.x).toBeGreaterThanOrEqual(FENETRE.x);
  });
});

describe('pixelsDeLaGoutte', () => {
  it('trace un pixel par unité de longueur, en coordonnées entières, en remontant vers la droite', () => {
    const pixels = pixelsDeLaGoutte({ x: 100.4, y: 50.6, longueur: 5 }, 1 / 4);
    expect(pixels).toHaveLength(5);
    expect(pixels.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y))).toBe(true);
    expect(pixels[0]).toEqual({ x: 100, y: 51 });
    expect(pixels.at(-1)).toEqual({ x: 101, y: 47 });
  });

  it('ne décale que d’un pixel sur quatre de hauteur', () => {
    expect(pixelsDeLaGoutte({ x: 10, y: 20, longueur: 4 }, 1 / 4).map((p) => p.x)).toEqual([10, 10, 11, 11]);
  });
});
