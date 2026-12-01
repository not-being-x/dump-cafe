import { COMPOSITIONS, PAYSAGE } from '../../scene/composition.js';

// Événement de page émis quand on passe d'une composition à l'autre (on tourne le téléphone) : detail = composition.
export const EVENEMENT_COMPOSITION_CHANGEE = 'composition-changee';
// Événement de page émis par le tableau quand il s'ouvre ou se ferme (data-tableau-ouvert sur <html>).
export const EVENEMENT_TABLEAU = 'tableau-ouvert-ou-ferme';
// Émis quand le zoom vers le tableau (ou le retour) a posé son dernier palier : la craie peut s'afficher.
export const EVENEMENT_ZOOM_TERMINE = 'zoom-termine';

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

// Le tableau noir ouvert (V2, décision 0015) remplit l'écran : facteur entier multiple de 4, pour que la craie
// (pixels d'un quart de pixel de la scène, --echelle-craie) reste elle aussi entière. Le tableau et son cadre (2 px)
// sont centrés ; au-dessous de 4, on garde 4 (très petits écrans : le cadre peut déborder un peu).
export const PIXELS_DE_CRAIE_PAR_PIXEL = 4;
const MARGE_DU_CADRE_DU_TABLEAU = 2;

export function cadrageDuTableau(largeurFenetre, hauteurFenetre, composition) {
  const tableau = composition.objets.find((objet) => objet.id === 'tableau');
  if (!tableau) throw new Error(`le tableau manque dans la composition ${composition.nom}`);
  const largeur = tableau.largeur + 2 * MARGE_DU_CADRE_DU_TABLEAU;
  const hauteur = tableau.hauteur + 2 * MARGE_DU_CADRE_DU_TABLEAU;
  const facteurQuiTient = Math.min(largeurFenetre / largeur, hauteurFenetre / hauteur);
  const echelle = Math.max(1, Math.floor(facteurQuiTient / PIXELS_DE_CRAIE_PAR_PIXEL)) * PIXELS_DE_CRAIE_PAR_PIXEL;
  return {
    echelle,
    echelleInterface: Math.max(1, Math.floor(echelle / 2)),
    echelleCraie: echelle / PIXELS_DE_CRAIE_PAR_PIXEL,
    decalageX: Math.floor(largeurFenetre / 2 - (tableau.x + tableau.largeur / 2) * echelle),
    decalageY: Math.floor(hauteurFenetre / 2 - (tableau.y + tableau.hauteur / 2) * echelle),
  };
}

// Choisit la composition, pose [data-composition] et les variables du cadrage, et prévient quand la composition change.
// Renvoie la composition de départ.
// Zoom progressif vers le tableau (ou retour) sans jamais quitter les pixels nets : chaque palier a un facteur entier
// et des décalages entiers. Le point visé (le centre du tableau) glisse en ligne droite de sa place de départ jusqu'à
// sa place d'arrivée. Les paliers de même facteur sont fusionnés ; le dernier est exactement l'arrivée.
export function etapesDuZoom(depart, arrivee, centre, nombreDEtapes = 6) {
  const ecran = (cadrage) => ({ x: cadrage.decalageX + centre.x * cadrage.echelle, y: cadrage.decalageY + centre.y * cadrage.echelle });
  const debut = ecran(depart);
  const fin = ecran(arrivee);
  const etapes = [];
  for (let rang = 1; rang < nombreDEtapes; rang += 1) {
    const t = rang / nombreDEtapes;
    const echelle = Math.round(depart.echelle + (arrivee.echelle - depart.echelle) * t);
    if (echelle === depart.echelle || echelle === arrivee.echelle || echelle === etapes.at(-1)?.echelle) continue;
    etapes.push({
      echelle,
      echelleInterface: Math.max(1, Math.floor(echelle / 2)),
      decalageX: Math.floor(debut.x + (fin.x - debut.x) * t - centre.x * echelle),
      decalageY: Math.floor(debut.y + (fin.y - debut.y) * t - centre.y * echelle),
    });
  }
  return [...etapes, arrivee];
}

const DUREE_D_UNE_ETAPE_DU_ZOOM_EN_MS = 60;

// Choisit la composition, pose [data-composition] et les variables du cadrage, et prévient quand la composition change.
// À l'ouverture et à la fermeture du tableau, le cadrage avance par paliers entiers (sauf en mouvement réduit).
// Renvoie la composition de départ.
export function cadrerLaScene(racine = document.documentElement) {
  let compositionEnCours = null;
  let cadrageEnCours = null;
  let zoomEnCours = 0;

  const appliquer = (cadrage) => {
    racine.style.setProperty('--echelle', String(cadrage.echelle));
    racine.style.setProperty('--echelle-interface', String(cadrage.echelleInterface));
    racine.style.setProperty('--decalage-x', `${cadrage.decalageX}px`);
    racine.style.setProperty('--decalage-y', `${cadrage.decalageY}px`);
    cadrageEnCours = cadrage;
  };

  const cadrageVoulu = () => {
    // La taille de la mise en page, pas celle du zoom à deux doigts (visualViewport) : zoomer ne doit pas réduire la scène.
    const largeur = Math.floor(racine.clientWidth || window.innerWidth);
    const hauteur = Math.floor(racine.clientHeight || window.innerHeight);
    const composition = choisirComposition(largeur, hauteur);
    const tableauOuvert = racine.dataset.tableauOuvert === 'true';
    const cadrage = tableauOuvert ? cadrageDuTableau(largeur, hauteur, composition) : calculerCadrage(largeur, hauteur, composition.taille);
    return { composition, cadrage };
  };

  const mettreAJour = () => {
    window.clearTimeout(zoomEnCours);
    const { composition, cadrage } = cadrageVoulu();
    racine.style.setProperty('--echelle-craie', String(cadrage.echelleCraie ?? 1));
    racine.dataset.composition = composition.nom;
    appliquer(cadrage);
    if (compositionEnCours && compositionEnCours !== composition) {
      document.dispatchEvent(new CustomEvent(EVENEMENT_COMPOSITION_CHANGEE, { detail: composition }));
    }
    compositionEnCours = composition;
  };

  const zoomerVersLeTableauOuLaScene = () => {
    const { composition, cadrage } = cadrageVoulu();
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tableau = composition.objets.find((objet) => objet.id === 'tableau');
    if (reduit || !cadrageEnCours || !tableau || composition !== compositionEnCours) {
      mettreAJour();
      document.dispatchEvent(new CustomEvent(EVENEMENT_ZOOM_TERMINE));
      return;
    }
    window.clearTimeout(zoomEnCours);
    racine.style.setProperty('--echelle-craie', String(cadrage.echelleCraie ?? 1));
    const centre = { x: tableau.x + tableau.largeur / 2, y: tableau.y + tableau.hauteur / 2 };
    const etapes = etapesDuZoom(cadrageEnCours, cadrage, centre);
    const suivante = () => {
      const etape = etapes.shift();
      if (!etape) return;
      appliquer(etape);
      if (etapes.length > 0) zoomEnCours = window.setTimeout(suivante, DUREE_D_UNE_ETAPE_DU_ZOOM_EN_MS);
      else document.dispatchEvent(new CustomEvent(EVENEMENT_ZOOM_TERMINE));
    };
    suivante();
  };

  mettreAJour();
  window.addEventListener('resize', mettreAJour);
  window.addEventListener('orientationchange', mettreAJour);
  // Le tableau s'ouvre ou se ferme : zoom par paliers entiers vers le tableau, ou retour à la scène entière.
  document.addEventListener(EVENEMENT_TABLEAU, zoomerVersLeTableauOuLaScene);
  return compositionEnCours;
}
