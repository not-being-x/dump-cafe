import { bouclerSansCouture, bruitBrun, bruitRose } from '../../scene/radio.js';
import { creerTirage } from '../../scene/tirage.js';

// Pluie enregistrée : « Rain on Windows, Interior, A » d'InspectorJ, CC BY 4.0 (mention visible au survol de la radio).
export const FICHIER_DE_PLUIE = '/audio/pluie-vitre.ogg';

const DUREE_DES_TAMPONS_GENERES_EN_SECONDES = 3;
const DUREE_DU_FONDU_DE_BOUCLE_GENEREE_EN_SECONDES = 0.05;
// Fondu plus long pour l'enregistrement : la fin et le début d'une vraie pluie diffèrent davantage qu'un bruit.
const DUREE_DU_FONDU_DE_BOUCLE_ENREGISTREE_EN_SECONDES = 1;
// Constante de temps des rampes de gain : assez courte pour une coupure franche, assez longue pour éviter un claquement.
export const CONSTANTE_DE_RAMPE_EN_SECONDES = 0.05;

function sourceEnBoucle(contexte, tampon) {
  const source = contexte.createBufferSource();
  source.buffer = tampon;
  source.loop = true;
  return source;
}

// Applique le fondu de boucle à chaque canal : un tampon plus court, dont la fin rejoint le début sans claquement.
function tamponBoucle(contexte, canaux, dureeDuFonduEnSecondes) {
  const longueurDuFondu = Math.floor(contexte.sampleRate * dureeDuFonduEnSecondes);
  const boucles = canaux.map((echantillons) => bouclerSansCouture(echantillons, longueurDuFondu));
  const tampon = contexte.createBuffer(boucles.length, boucles[0].length, contexte.sampleRate);
  boucles.forEach((echantillons, canal) => tampon.copyToChannel(echantillons, canal));
  return tampon;
}

async function brancherLEnregistrement(contexte, sortie, fichier) {
  const reponse = await fetch(fichier);
  if (!reponse.ok) throw new Error(`Pluie enregistrée introuvable : ${reponse.status}`);
  const decode = await contexte.decodeAudioData(await reponse.arrayBuffer());
  const canaux = Array.from({ length: decode.numberOfChannels }, (_, canal) => decode.getChannelData(canal));
  const source = sourceEnBoucle(contexte, tamponBoucle(contexte, canaux, DUREE_DU_FONDU_DE_BOUCLE_ENREGISTREE_EN_SECONDES));
  source.connect(sortie);
  source.start();
}

// Repli : deux couches générées, une rumeur grave et un crépitement proche qui respire lentement.
function brancherLaPluieGeneree(contexte, sortie) {
  const tirage = creerTirage(Date.now());
  const longueur = Math.floor(contexte.sampleRate * DUREE_DES_TAMPONS_GENERES_EN_SECONDES);
  const enBoucle = (echantillons) =>
    sourceEnBoucle(contexte, tamponBoucle(contexte, [echantillons], DUREE_DU_FONDU_DE_BOUCLE_GENEREE_EN_SECONDES));

  const rumeur = enBoucle(bruitBrun(longueur, tirage));
  const filtreDeLaRumeur = contexte.createBiquadFilter();
  filtreDeLaRumeur.type = 'lowpass';
  filtreDeLaRumeur.frequency.value = 500;
  const gainDeLaRumeur = contexte.createGain();
  gainDeLaRumeur.gain.value = 0.9;
  rumeur.connect(filtreDeLaRumeur).connect(gainDeLaRumeur).connect(sortie);

  const crepitement = enBoucle(bruitRose(longueur, tirage));
  const filtreDuCrepitement = contexte.createBiquadFilter();
  filtreDuCrepitement.type = 'bandpass';
  filtreDuCrepitement.frequency.value = 2500;
  filtreDuCrepitement.Q.value = 0.7;
  const gainDuCrepitement = contexte.createGain();
  gainDuCrepitement.gain.value = 0.5;
  crepitement.connect(filtreDuCrepitement).connect(gainDuCrepitement).connect(sortie);

  const respiration = contexte.createOscillator();
  respiration.frequency.value = 0.13;
  const amplitudeDeLaRespiration = contexte.createGain();
  amplitudeDeLaRespiration.gain.value = 0.15;
  respiration.connect(amplitudeDeLaRespiration).connect(gainDuCrepitement.gain);

  rumeur.start();
  crepitement.start();
  respiration.start();
}

// L'enregistrement est chargé à la demande (premier allumage) ; s'il manque ou ne se décode pas, la pluie générée le remplace.
export async function creerSonDePluie(contexte, { fichier = FICHIER_DE_PLUIE } = {}) {
  const sortie = contexte.createGain();
  sortie.gain.value = 0;
  sortie.connect(contexte.destination);

  let source = 'enregistree';
  try {
    await brancherLEnregistrement(contexte, sortie, fichier);
  } catch {
    source = 'generee';
    brancherLaPluieGeneree(contexte, sortie);
  }

  return {
    sortie,
    source,
    regler(gain) {
      sortie.gain.setTargetAtTime(gain, contexte.currentTime, CONSTANTE_DE_RAMPE_EN_SECONDES);
    },
  };
}
