import { svgDuFavicon } from '../construction/icones.js';

export function GET() {
  return new Response(svgDuFavicon(), { headers: { 'Content-Type': 'image/svg+xml' } });
}
