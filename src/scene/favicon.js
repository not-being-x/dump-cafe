import { OBJETS } from './disposition.js';

export const COTE_DU_FAVICON = 16;
const DECALAGE_DE_LA_TASSE = { x: 1, y: 4 };
const VAPEUR = [
  [4, 2], [5, 1], [4, 0],
  [8, 2], [9, 1], [8, 0],
];

// La tasse de la scène, sans sa couche « café servi », posée en bas d'un carré de 16 px, avec un filet de vapeur fixe.
export function pixelsDuFavicon() {
  const grille = Array.from({ length: COTE_DU_FAVICON }, () => Array(COTE_DU_FAVICON).fill(null));
  const tasse = OBJETS.find((objet) => objet.id === 'tasse');
  if (!tasse) throw new Error('la tasse manque dans OBJETS');
  for (const forme of tasse.formes.filter((f) => !f.classe && !f.motif)) {
    for (let y = forme.y; y < forme.y + forme.hauteur; y++) {
      for (let x = forme.x; x < forme.x + forme.largeur; x++) {
        grille[y + DECALAGE_DE_LA_TASSE.y][x + DECALAGE_DE_LA_TASSE.x] = forme.couleur;
      }
    }
  }
  for (const [x, y] of VAPEUR) grille[y][x] = 'creme';
  return grille;
}
