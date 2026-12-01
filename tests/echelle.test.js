import { describe, expect, it } from 'vitest';
import { calculerCadrage, calculerEchelle, choisirComposition } from '../src/scripts/scene/echelle.js';

describe('calculerEchelle', () => {
  it('prend le plus grand facteur entier qui tient dans la fenêtre', () => {
    expect(calculerEchelle(1920, 1080)).toBe(6);
    expect(calculerEchelle(1280, 720)).toBe(4);
  });

  it('se règle sur la dimension la plus contraignante', () => {
    expect(calculerEchelle(2560, 720)).toBe(4);
    expect(calculerEchelle(960, 1080)).toBe(3);
  });

  it('arrondit vers le bas pour garder des pixels nets', () => {
    expect(calculerEchelle(1366, 768)).toBe(4);
  });

  it('ne descend jamais sous 1', () => {
    expect(calculerEchelle(200, 100)).toBe(1);
  });
});

describe('calculerCadrage', () => {
  it('centre la scène avec des décalages entiers', () => {
    expect(calculerCadrage(1866, 892)).toEqual({ echelle: 4, echelleInterface: 2, decalageX: 293, decalageY: 86 });
    expect(calculerCadrage(1920, 1080)).toEqual({ echelle: 6, echelleInterface: 3, decalageX: 0, decalageY: 0 });
  });

  it('arrondit vers le bas un décalage impair', () => {
    expect(calculerCadrage(1281, 723)).toEqual({ echelle: 4, echelleInterface: 2, decalageX: 0, decalageY: 1 });
  });
});

describe('échelle d’interface', () => {
  it('dessine l’interface en pixels deux fois plus fins, jamais sous 1', () => {
    const echelleInterfacePour = (echelle) => calculerCadrage(320 * echelle, 180 * echelle).echelleInterface;
    expect([1, 2, 3, 4, 5, 6].map(echelleInterfacePour)).toEqual([1, 1, 1, 2, 2, 3]);
  });
});

describe('choisirComposition', () => {
  const nom = (largeur, hauteur) => choisirComposition(largeur, hauteur).nom;

  it('garde la scène de bureau sur un écran large et sur un téléphone tenu à l’horizontale', () => {
    expect(nom(1920, 1080)).toBe('paysage');
    expect(nom(1366, 768)).toBe('paysage');
    expect(nom(844, 390)).toBe('paysage');
  });

  it('passe en portrait sur un téléphone ou une tablette tenus droits', () => {
    expect(nom(390, 844)).toBe('portrait');
    expect(nom(360, 740)).toBe('portrait');
    expect(nom(820, 1180)).toBe('portrait');
  });

  it('prend la composition qui donne le plus grand facteur', () => {
    const portrait = choisirComposition(390, 844);
    expect(calculerEchelle(390, 844, portrait.taille)).toBe(2);
    expect(calculerEchelle(390, 844)).toBe(1);
  });

  it('suit le sens de l’écran à facteur égal', () => {
    expect(nom(180, 180)).toBe('paysage');
    expect(nom(180, 200)).toBe('portrait');
  });
});
