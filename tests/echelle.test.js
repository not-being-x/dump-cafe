import { describe, expect, it } from 'vitest';
import { calculerEchelle } from '../src/scripts/scene/echelle.js';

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
