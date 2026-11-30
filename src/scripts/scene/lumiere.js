import { pixelsDuHalo } from '../../scene/lumiere.js';
import { couleur } from '../../scene/palette.js';

// Le halo ne bouge pas : dessiné une fois, sans boucle.
export function dessinerLaLumiere(canvas) {
  const contexte = canvas.getContext('2d');
  if (!contexte) return;
  contexte.imageSmoothingEnabled = false;
  for (const pixel of pixelsDuHalo()) {
    contexte.fillStyle = couleur(pixel.couleur);
    contexte.fillRect(pixel.x, pixel.y, 1, 1);
  }
}
