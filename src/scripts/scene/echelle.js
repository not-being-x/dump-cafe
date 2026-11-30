export const LARGEUR_SCENE = 320;
export const HAUTEUR_SCENE = 180;

// Facteur entier : un pixel de la scène devient un carré net de N × N pixels écran.
export function calculerEchelle(largeurFenetre, hauteurFenetre) {
  const echelle = Math.floor(Math.min(largeurFenetre / LARGEUR_SCENE, hauteurFenetre / HAUTEUR_SCENE));
  return Math.max(1, echelle);
}

export function appliquerEchelle(racine = document.documentElement) {
  const mettreAJour = () => {
    racine.style.setProperty('--echelle', String(calculerEchelle(window.innerWidth, window.innerHeight)));
  };
  mettreAJour();
  window.addEventListener('resize', mettreAJour);
}
