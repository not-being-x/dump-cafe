// mulberry32 : même graine, même suite de nombres entre 0 et 1.
export function creerTirage(graine) {
  let etat = graine >>> 0;
  return () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function entierEntre(tirage, minimum, maximum) {
  return minimum + Math.floor(tirage() * (maximum - minimum + 1));
}

// Bruit déterministe par cellule (hachage entier) : même cellule, même valeur entre 0 et 1, sans état.
export function bruitDeCellule(cx, cy) {
  let h = (Math.imul(cx, 374761393) + Math.imul(cy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
