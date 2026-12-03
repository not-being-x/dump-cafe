import { describe, expect, it } from 'vitest';
import { icoDuFavicon, pngDuFavicon, svgDuFavicon } from '../src/construction/icones.js';
import { COTE_DU_FAVICON, pixelsDuFavicon } from '../src/scene/favicon.js';
import { PALETTE } from '../src/scene/palette.js';

describe('favicon en tasse de café', () => {
  it('est un carré de 16 px, en couleurs de la palette, tasse et vapeur comprises', () => {
    const pixels = pixelsDuFavicon();
    expect(pixels).toHaveLength(COTE_DU_FAVICON);
    for (const ligne of pixels) expect(ligne).toHaveLength(COTE_DU_FAVICON);
    const couleurs = new Set(pixels.flat().filter(Boolean));
    for (const nom of couleurs) expect(PALETTE).toHaveProperty([nom]);
    expect(couleurs).toContain('creme');
    expect(couleurs).toContain('orange');
    expect(pixels[15].some(Boolean)).toBe(true);
    expect(pixels[0].some(Boolean)).toBe(true);
  });

  it('produit un .ico à trois tailles en PNG, un PNG opaque pour iOS et un SVG net', async () => {
    const ico = await icoDuFavicon();
    const lecteur = new DataView(ico.buffer);
    expect([...ico.subarray(0, 6)]).toEqual([0, 0, 1, 0, 3, 0]);
    expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
    const decalage = lecteur.getUint32(6 + 12, true);
    expect([...ico.subarray(decalage, decalage + 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    const apple = await pngDuFavicon(11, { marge: 2, fond: 'encre' });
    expect(new DataView(apple.buffer).getUint32(16)).toBe(180);
    expect(svgDuFavicon()).toMatch(/^<svg [^>]*viewBox="0 0 16 16"[^>]*crispEdges/);
  });
});
