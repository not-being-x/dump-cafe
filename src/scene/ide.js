export const TAILLE_MINIMALE_DE_L_IDE = { largeur: 560, hauteur: 360 };

// decalage : lignes ajoutées avant le code du visiteur (le « <?php » ajouté par executerPhp).
export function ligneDeLErreur(texte, decalage = 0) {
  const correspondances = [...String(texte).matchAll(/(?: on line |run script:)(\d+)/g)];
  if (correspondances.length === 0) return null;
  const ligne = Number(correspondances[0][1]) - decalage;
  return ligne >= 1 ? ligne : null;
}

export function nomDuFichier(defi) {
  return defi ? `defi-${String(defi.numero).padStart(3, '0')}.php` : 'defi.php';
}

export function positionLisible({ ligne, colonne }) {
  return `Ln ${ligne}, Col ${colonne}`;
}

export function idePleinEcran({ largeur, hauteur }) {
  return largeur < TAILLE_MINIMALE_DE_L_IDE.largeur || hauteur < TAILLE_MINIMALE_DE_L_IDE.hauteur;
}
