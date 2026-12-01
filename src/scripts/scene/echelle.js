import { COMPOSITIONS, PAYSAGE, PIXELS_D_ECRAN_PAR_PIXEL } from '../../scene/composition.js';

export const EVENEMENT_COMPOSITION_CHANGEE = 'composition-changee';
export const EVENEMENT_ZOOM = 'zoom-ouvert-ou-ferme';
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

// Le zoom est un multiple de ces pixels fins (craie, écran) : ils restent entiers ; en dessous, le cadre peut déborder.
export const ZOOMS = {
  tableau: { pixelsFinsParPixel: 4, marge: 2, zone: (composition) => objetDeLaComposition(composition, 'tableau') },
  laptop: { pixelsFinsParPixel: PIXELS_D_ECRAN_PAR_PIXEL, marge: 2, zone: (composition) => composition.dalleDuLaptop },
};

function objetDeLaComposition(composition, id) {
  const objet = composition.objets.find((o) => o.id === id);
  if (!objet) throw new Error(`« ${id} » manque dans la composition ${composition.nom}`);
  return objet;
}

export function zoneDuZoom(id, composition) {
  return ZOOMS[id].zone(composition);
}

export function cadrageSurUnObjet(id, largeurFenetre, hauteurFenetre, composition) {
  const { pixelsFinsParPixel, marge } = ZOOMS[id];
  const zone = zoneDuZoom(id, composition);
  const facteurQuiTient = Math.min(largeurFenetre / (zone.largeur + 2 * marge), hauteurFenetre / (zone.hauteur + 2 * marge));
  const echelle = Math.max(1, Math.floor(facteurQuiTient / pixelsFinsParPixel)) * pixelsFinsParPixel;
  return {
    echelle,
    echelleInterface: Math.max(1, Math.floor(echelle / 2)),
    echelleFine: echelle / pixelsFinsParPixel,
    decalageX: Math.floor(largeurFenetre / 2 - (zone.x + zone.largeur / 2) * echelle),
    decalageY: Math.floor(hauteurFenetre / 2 - (zone.y + zone.hauteur / 2) * echelle),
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
    const zoomSur = racine.dataset.zoomSur;
    const cadrage = zoomSur && zoomSur in ZOOMS ? cadrageSurUnObjet(zoomSur, largeur, hauteur, composition) : calculerCadrage(largeur, hauteur, composition.taille);
    return { composition, cadrage, zoomSur };
  };

  const mettreAJour = () => {
    window.clearTimeout(zoomEnCours);
    const { composition, cadrage } = cadrageVoulu();
    racine.style.setProperty('--echelle-fine', String(cadrage.echelleFine ?? 1));
    racine.dataset.composition = composition.nom;
    appliquer(cadrage);
    if (compositionEnCours && compositionEnCours !== composition) {
      document.dispatchEvent(new CustomEvent(EVENEMENT_COMPOSITION_CHANGEE, { detail: composition }));
    }
    compositionEnCours = composition;
  };

  let dernierZoom = null;

  const zoomerVersLObjetOuLaScene = () => {
    const { composition, cadrage, zoomSur } = cadrageVoulu();
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const idDuZoom = zoomSur ?? dernierZoom;
    dernierZoom = zoomSur ?? null;
    if (reduit || !cadrageEnCours || !idDuZoom || !(idDuZoom in ZOOMS) || composition !== compositionEnCours) {
      mettreAJour();
      document.dispatchEvent(new CustomEvent(EVENEMENT_ZOOM_TERMINE));
      return;
    }
    window.clearTimeout(zoomEnCours);
    racine.style.setProperty('--echelle-fine', String(cadrage.echelleFine ?? 1));
    const zone = zoneDuZoom(idDuZoom, composition);
    const centre = { x: zone.x + zone.largeur / 2, y: zone.y + zone.hauteur / 2 };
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
  document.addEventListener(EVENEMENT_ZOOM, zoomerVersLObjetOuLaScene);
  return compositionEnCours;
}
