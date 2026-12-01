import { COMPOSITIONS, PAYSAGE } from '../../scene/composition.js';

export const EVENEMENT_COMPOSITION_CHANGEE = 'composition-changee';
export const EVENEMENT_TABLEAU = 'tableau-ouvert-ou-ferme';
export const EVENEMENT_ZOOM_TERMINE = 'zoom-termine';

export function calculerEchelle(largeurFenetre, hauteurFenetre, taille = PAYSAGE.taille) {
  const echelle = Math.floor(Math.min(largeurFenetre / taille.largeur, hauteurFenetre / taille.hauteur));
  return Math.max(1, echelle);
}

// À facteur égal, la composition qui suit le sens de l'écran.
export function choisirComposition(largeurFenetre, hauteurFenetre, compositions = COMPOSITIONS) {
  const { paysage, portrait } = compositions;
  const echellePaysage = calculerEchelle(largeurFenetre, hauteurFenetre, paysage.taille);
  const echellePortrait = calculerEchelle(largeurFenetre, hauteurFenetre, portrait.taille);
  if (echellePortrait !== echellePaysage) return echellePortrait > echellePaysage ? portrait : paysage;
  return hauteurFenetre > largeurFenetre ? portrait : paysage;
}

export function calculerCadrage(largeurFenetre, hauteurFenetre, taille = PAYSAGE.taille) {
  const echelle = calculerEchelle(largeurFenetre, hauteurFenetre, taille);
  return {
    echelle,
    echelleInterface: Math.max(1, Math.floor(echelle / 2)),
    decalageX: Math.floor((largeurFenetre - taille.largeur * echelle) / 2),
    decalageY: Math.floor((hauteurFenetre - taille.hauteur * echelle) / 2),
  };
}

// Multiple de 4 : la craie (un quart de pixel de la scène) reste entière ; au-dessous de 4, le cadre peut déborder.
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

// Chaque palier a un facteur et des décalages entiers (une transition CSS passerait par des facteurs fractionnaires).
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
  document.addEventListener(EVENEMENT_TABLEAU, zoomerVersLeTableauOuLaScene);
  return compositionEnCours;
}
