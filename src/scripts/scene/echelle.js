import { COMPOSITIONS, PAYSAGE } from '../../scene/composition.js';

// Événement de page émis quand on passe d'une composition à l'autre (on tourne le téléphone) : detail = composition.
export const EVENEMENT_COMPOSITION_CHANGEE = 'composition-changee';

// Facteur entier : un pixel de la scène devient un carré net de N × N pixels écran.
export function calculerEchelle(largeurFenetre, hauteurFenetre, taille = PAYSAGE.taille) {
  const echelle = Math.floor(Math.min(largeurFenetre / taille.largeur, hauteurFenetre / taille.hauteur));
  return Math.max(1, echelle);
}

// La composition qui donne la scène la plus grande ; à égalité, celle qui suit le sens de l'écran (décision 0014).
export function choisirComposition(largeurFenetre, hauteurFenetre, compositions = COMPOSITIONS) {
  const { paysage, portrait } = compositions;
  const echellePaysage = calculerEchelle(largeurFenetre, hauteurFenetre, paysage.taille);
  const echellePortrait = calculerEchelle(largeurFenetre, hauteurFenetre, portrait.taille);
  if (echellePortrait !== echellePaysage) return echellePortrait > echellePaysage ? portrait : paysage;
  return hauteurFenetre > largeurFenetre ? portrait : paysage;
}

// Décalages entiers : la scène et le décor prolongé autour tombent sur les mêmes pixels écran.
export function calculerCadrage(largeurFenetre, hauteurFenetre, taille = PAYSAGE.taille) {
  const echelle = calculerEchelle(largeurFenetre, hauteurFenetre, taille);
  return {
    echelle,
    // L'interface (volume, notes, mentions) est dessinée avec des pixels deux fois plus fins que la scène, toujours entiers.
    echelleInterface: Math.max(1, Math.floor(echelle / 2)),
    decalageX: Math.floor((largeurFenetre - taille.largeur * echelle) / 2),
    decalageY: Math.floor((hauteurFenetre - taille.hauteur * echelle) / 2),
  };
}

// Choisit la composition, pose [data-composition] et les variables du cadrage, et prévient quand la composition change.
// Renvoie la composition de départ.
export function cadrerLaScene(racine = document.documentElement) {
  let compositionEnCours = null;
  const mettreAJour = () => {
    // La taille de la mise en page, pas celle du zoom à deux doigts (visualViewport) : zoomer ne doit pas réduire la scène.
    const largeur = Math.floor(racine.clientWidth || window.innerWidth);
    const hauteur = Math.floor(racine.clientHeight || window.innerHeight);
    const composition = choisirComposition(largeur, hauteur);
    const { echelle, echelleInterface, decalageX, decalageY } = calculerCadrage(largeur, hauteur, composition.taille);
    racine.dataset.composition = composition.nom;
    racine.style.setProperty('--echelle', String(echelle));
    racine.style.setProperty('--echelle-interface', String(echelleInterface));
    racine.style.setProperty('--decalage-x', `${decalageX}px`);
    racine.style.setProperty('--decalage-y', `${decalageY}px`);
    if (compositionEnCours && compositionEnCours !== composition) {
      document.dispatchEvent(new CustomEvent(EVENEMENT_COMPOSITION_CHANGEE, { detail: composition }));
    }
    compositionEnCours = composition;
  };
  mettreAJour();
  window.addEventListener('resize', mettreAJour);
  window.addEventListener('orientationchange', mettreAJour);
  return compositionEnCours;
}
