import { pngDuFavicon } from '../construction/icones.js';

// iOS remplit la transparence en noir : fond encre de la palette, tasse agrandie 11 fois avec une marge.
export async function GET() {
  return new Response(await pngDuFavicon(11, { marge: 2, fond: 'encre' }), { headers: { 'Content-Type': 'image/png' } });
}
