import { PAYSAGE } from '../../scene/composition.js';
import { pixelsDeLaLumiere } from '../../scene/lumiere.js';
import { couleur } from '../../scene/palette.js';

// La lumière ne bouge pas : dessinée une fois, sans boucle.
// Le canvas est d'abord vidé : redessiné à chaque changement de composition.
export function dessinerLaLumiere(canvas, composition = PAYSAGE) {
  const contexte = canvas.getContext('2d');
  if (!contexte) return;
  contexte.imageSmoothingEnabled = false;
  contexte.clearRect(0, 0, canvas.width, canvas.height);
  for (const pixel of pixelsDeLaLumiere(composition)) {
    contexte.fillStyle = couleur(pixel.couleur);
    contexte.fillRect(pixel.x, pixel.y, 1, 1);
  }
}
