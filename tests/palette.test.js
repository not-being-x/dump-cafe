import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PALETTE, couleur } from '../src/scene/palette.js';

function lireLaPaletteScss() {
  const scss = readFileSync(new URL('../src/styles/_palette.scss', import.meta.url), 'utf8');
  return Object.fromEntries([...scss.matchAll(/^\$([\w-]+):\s*(#[0-9a-f]{6});/gim)].map(([, nom, valeur]) => [nom, valeur]));
}

describe('palette EQUPIX 15', () => {
  it('a 15 couleurs', () => {
    expect(Object.keys(PALETTE)).toHaveLength(15);
  });

  it('est la même en JS et en SCSS', () => {
    expect(lireLaPaletteScss()).toEqual(PALETTE);
  });

  it('refuse une couleur hors palette', () => {
    expect(couleur('ambre')).toBe('#ffcc68');
    expect(() => couleur('fuchsia')).toThrow(/hors de la palette/);
  });
});
