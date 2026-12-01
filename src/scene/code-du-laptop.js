import { entierEntre } from './tirage.js';

export const ZONE_DU_CODE = { gauche: 9, droite: 44, premiereLigne: 5, derniereLigne: 23, interligne: 3 };
const RETRAITS = [9, 11, 13];
const PAS_DE_FRAPPE_EN_PIXELS = 2;
const ECART_ENTRE_DEUX_MOTS = 2;

export const LIGNES_DE_DEPART = [
  { x: 9, largeur: 16, couleur: 'menthe' },
  { x: 11, largeur: 24, couleur: 'sarcelle' },
  { x: 11, largeur: 14, couleur: 'sarcelle' },
  { x: 13, largeur: 22, couleur: 'menthe' },
  { x: 13, largeur: 10, couleur: 'sarcelle' },
  { x: 11, largeur: 18, couleur: 'sarcelle' },
  { x: 9, largeur: 7, couleur: 'menthe' },
].map((mot, rang) => ({ y: ZONE_DU_CODE.premiereLigne + rang * ZONE_DU_CODE.interligne, mots: [mot] }));

export function codeDeDepart() {
  const lignes = LIGNES_DE_DEPART;
  return { lignes, pixelsTapes: longueurDeLaLigne(lignes[lignes.length - 1]) };
}

function longueurDeLaLigne({ mots }) {
  const dernier = mots[mots.length - 1];
  return dernier.x + dernier.largeur - mots[0].x;
}

export function ligneDeCode(tirage, y) {
  const x = RETRAITS[entierEntre(tirage, 0, RETRAITS.length - 1)];
  const place = ZONE_DU_CODE.droite - x;
  const premier = { x, largeur: entierEntre(tirage, 4, Math.min(14, place)), couleur: tirage() < 0.5 ? 'menthe' : 'sarcelle' };
  const resteDeLaPlace = ZONE_DU_CODE.droite - (premier.x + premier.largeur + ECART_ENTRE_DEUX_MOTS);
  if (resteDeLaPlace < 4 || tirage() < 0.4) return { y, mots: [premier] };
  const second = {
    x: premier.x + premier.largeur + ECART_ENTRE_DEUX_MOTS,
    largeur: entierEntre(tirage, 3, Math.min(12, resteDeLaPlace)),
    couleur: premier.couleur === 'menthe' ? 'sarcelle' : 'menthe',
  };
  return { y, mots: [premier, second] };
}

export function ligneEnCoursEstFinie({ lignes, pixelsTapes }) {
  return pixelsTapes >= longueurDeLaLigne(lignes[lignes.length - 1]);
}

export function avancerLeCode({ lignes, pixelsTapes }, tirage) {
  const enCours = lignes[lignes.length - 1];
  if (!ligneEnCoursEstFinie({ lignes, pixelsTapes })) {
    return { lignes, pixelsTapes: Math.min(longueurDeLaLigne(enCours), pixelsTapes + PAS_DE_FRAPPE_EN_PIXELS) };
  }
  const ecranPlein = enCours.y + ZONE_DU_CODE.interligne > ZONE_DU_CODE.derniereLigne;
  const remontees = ecranPlein
    ? lignes.slice(1).map((ligne) => ({ ...ligne, y: ligne.y - ZONE_DU_CODE.interligne }))
    : lignes;
  const y = ecranPlein ? enCours.y : enCours.y + ZONE_DU_CODE.interligne;
  return { lignes: [...remontees, ligneDeCode(tirage, y)], pixelsTapes: 0 };
}

export function rectanglesDuCode({ lignes, pixelsTapes }) {
  return lignes.flatMap((ligne, rang) => {
    if (rang < lignes.length - 1) return ligne.mots.map((mot) => ({ ...mot, y: ligne.y, hauteur: 1 }));
    const finDeLaFrappe = ligne.mots[0].x + pixelsTapes;
    return ligne.mots
      .map((mot) => ({ ...mot, y: ligne.y, hauteur: 1, largeur: Math.min(mot.largeur, finDeLaFrappe - mot.x) }))
      .filter((mot) => mot.largeur > 0);
  });
}

export function positionDuCurseur({ lignes, pixelsTapes }) {
  const ligne = lignes[lignes.length - 1];
  return { x: ligne.mots[0].x + pixelsTapes + 1, y: ligne.y - 1, largeur: 1, hauteur: 2 };
}
