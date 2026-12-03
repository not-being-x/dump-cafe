import { icoDuFavicon } from '../construction/icones.js';

export async function GET() {
  return new Response(await icoDuFavicon(), { headers: { 'Content-Type': 'image/x-icon' } });
}
