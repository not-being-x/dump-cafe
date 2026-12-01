import { describe, expect, it } from 'vitest';
import { objetDans, placer, variablesParComposition } from '../src/scene/placement.js';

const compositions = { paysage: { nom: 'paysage', x: 228, objets: [{ id: 'radio', x: 1 }] }, portrait: { nom: 'portrait', x: 10, objets: [] } };

describe('placement par composition', () => {
  it('écrit une position par composition en variables CSS', () => {
    expect(placer((c) => ({ x: c.x, y: 3 }), compositions)).toBe('--x-paysage: 228px; --y-paysage: 3px; --x-portrait: 10px; --y-portrait: 3px;');
  });

  it('écrit une valeur par composition sous un nom donné', () => {
    expect(variablesParComposition('largeur', (c) => `${c.x}px`, compositions)).toBe('--largeur-paysage: 228px; --largeur-portrait: 10px;');
  });

  it('retrouve un objet, ou dit clairement qu’il manque', () => {
    expect(objetDans(compositions.paysage, 'radio').x).toBe(1);
    expect(() => objetDans(compositions.portrait, 'radio')).toThrow('portrait');
  });
});
