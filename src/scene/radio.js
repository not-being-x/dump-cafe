import { jouePluie, joueMusique, stationSuivante } from './musique.js';

export const NIVEAUX_DE_VOLUME = 5;
export const NIVEAU_PAR_DEFAUT = 3;
// Gain maximal modéré : la pluie accompagne, elle ne couvre pas.
const GAIN_MAXIMAL = 0.6;

function volumeValide(volume) {
  return Number.isInteger(volume) && volume >= 1 && volume <= NIVEAUX_DE_VOLUME ? volume : NIVEAU_PAR_DEFAUT;
}

// La radio ne s'allume jamais seule : seul le volume est retenu d'une visite à l'autre, la station repart éteinte.
export function etatInitialDeLaRadio(volumeRetenu) {
  return { station: 'eteinte', volume: volumeValide(volumeRetenu) };
}

export function changerDeStation(etat) {
  return { ...etat, station: stationSuivante(etat.station) };
}

export function estAllumee(etat) {
  return etat.station !== 'eteinte';
}

export function monterLeVolume(etat) {
  return { ...etat, volume: Math.min(NIVEAUX_DE_VOLUME, etat.volume + 1) };
}

export function baisserLeVolume(etat) {
  return { ...etat, volume: Math.max(1, etat.volume - 1) };
}

// Courbe au carré : l'oreille perçoit le volume de façon logarithmique, des paliers linéaires sembleraient inégaux.
export function gainPourNiveau(niveau) {
  return GAIN_MAXIMAL * (niveau / NIVEAUX_DE_VOLUME) ** 2;
}

// La pluie garde le même volume avec ou sans lofi (choix de Romain : à moitié, on ne l'entendait plus) ;
// la musique est un peu plus présente que la pluie.
const PART_DE_LA_MUSIQUE = 1.2;

export function gainDeLaPluie(etat) {
  return jouePluie(etat.station) ? gainPourNiveau(etat.volume) : 0;
}

export function gainDeLaMusique(etat) {
  return joueMusique(etat.station) ? gainPourNiveau(etat.volume) * PART_DE_LA_MUSIQUE : 0;
}

function normaliser(echantillons) {
  const maximum = echantillons.reduce((plusGrand, valeur) => Math.max(plusGrand, Math.abs(valeur)), 0) || 1;
  return echantillons.map((valeur) => valeur / maximum);
}

export function bruitBlanc(longueur, tirage) {
  return Float32Array.from({ length: longueur }, () => tirage() * 2 - 1);
}

// Bruit rose (filtre de Paul Kellet) : plus doux que le blanc, le grain de la pluie qui crépite.
export function bruitRose(longueur, tirage) {
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  const echantillons = Float32Array.from({ length: longueur }, () => {
    const blanc = tirage() * 2 - 1;
    b0 = 0.99886 * b0 + blanc * 0.0555179;
    b1 = 0.99332 * b1 + blanc * 0.0750759;
    b2 = 0.969 * b2 + blanc * 0.153852;
    b3 = 0.8665 * b3 + blanc * 0.3104856;
    b4 = 0.55 * b4 + blanc * 0.5329522;
    b5 = -0.7616 * b5 - blanc * 0.016898;
    const valeur = b0 + b1 + b2 + b3 + b4 + b5 + b6 + blanc * 0.5362;
    b6 = blanc * 0.115926;
    return valeur;
  });
  return normaliser(echantillons);
}

// Bruit brun (marche aléatoire amortie) : grave et lisse, la rumeur lointaine de la pluie sur la ville.
export function bruitBrun(longueur, tirage) {
  let precedent = 0;
  const echantillons = Float32Array.from({ length: longueur }, () => {
    precedent = (precedent + 0.02 * (tirage() * 2 - 1)) / 1.02;
    return precedent;
  });
  return normaliser(echantillons);
}

// Un tampon joué en boucle « claque » à la reprise si sa fin ne rejoint pas son début : on fond les derniers
// échantillons dans les premiers. Le tampon rendu est plus court de longueurDuFondu.
export function bouclerSansCouture(echantillons, longueurDuFondu) {
  const longueur = echantillons.length - longueurDuFondu;
  const boucle = echantillons.slice(0, longueur);
  for (let rang = 0; rang < longueurDuFondu; rang += 1) {
    const proportion = rang / longueurDuFondu;
    boucle[rang] = echantillons[rang] * proportion + echantillons[longueur + rang] * (1 - proportion);
  }
  return boucle;
}

// Molette : les deltaY de la souris (positifs vers le bas) sont cumulés ; chaque cran fait un palier de volume.
// cumulVersLeHaut > 0 monte le volume. Renvoie le nombre de paliers entiers et le reste à garder pour la suite.
export const CRAN_DE_MOLETTE = 50;

export function paliersDeMolette(cumulVersLeHaut, cran = CRAN_DE_MOLETTE) {
  const paliers = Math.trunc(cumulVersLeHaut / cran);
  return { paliers, reste: cumulVersLeHaut - paliers * cran };
}

export function changerLeVolumeDe(etat, paliers) {
  const volume = Math.min(NIVEAUX_DE_VOLUME, Math.max(1, etat.volume + paliers));
  return { ...etat, volume };
}

// Barres de l'indicateur de volume, en pixels d'interface : de plus en plus hautes, pleines jusqu'au volume.
export function barresDeVolume(volume) {
  return Array.from({ length: NIVEAUX_DE_VOLUME }, (_, rang) => ({ hauteur: 3 + 2 * rang, pleine: rang < volume }));
}
