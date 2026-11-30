export const LARGEUR_SCENE = 320;
export const HAUTEUR_SCENE = 180;

// Facteur entier : un pixel de la scène devient un carré net de N × N pixels écran.
export function calculerEchelle(largeurFenetre, hauteurFenetre) {
  const echelle = Math.floor(Math.min(largeurFenetre / LARGEUR_SCENE, hauteurFenetre / HAUTEUR_SCENE));
  return Math.max(1, echelle);
}

// Décalages entiers : la scène et le décor prolongé autour tombent sur les mêmes pixels écran.
export function calculerCadrage(largeurFenetre, hauteurFenetre) {
  const echelle = calculerEchelle(largeurFenetre, hauteurFenetre);
  return {
    echelle,
    // L'interface (volume, notes, mentions) est dessinée avec des pixels deux fois plus fins que la scène, toujours entiers.
    echelleInterface: Math.max(1, Math.floor(echelle / 2)),
    decalageX: Math.floor((largeurFenetre - LARGEUR_SCENE * echelle) / 2),
    decalageY: Math.floor((hauteurFenetre - HAUTEUR_SCENE * echelle) / 2),
  };
}

export function cadrerLaScene(racine = document.documentElement) {
  const mettreAJour = () => {
    const { echelle, echelleInterface, decalageX, decalageY } = calculerCadrage(window.innerWidth, window.innerHeight);
    racine.style.setProperty('--echelle', String(echelle));
    racine.style.setProperty('--echelle-interface', String(echelleInterface));
    racine.style.setProperty('--decalage-x', `${decalageX}px`);
    racine.style.setProperty('--decalage-y', `${decalageY}px`);
  };
  mettreAJour();
  window.addEventListener('resize', mettreAJour);
}
