import { creerFileDeLecture, morceauEnCours, morceauSuivant, MORCEAUX } from '../../scene/musique.js';
import { creerTirage } from '../../scene/tirage.js';
import { CONSTANTE_DE_RAMPE_EN_SECONDES } from './pluie.js';

// Les morceaux sont lus en flux par un élément <audio> branché sur le graphe : décoder 3 minutes en AudioBuffer
// coûterait environ 70 Mo de mémoire par morceau. Pas de boucle : à la fin d'un morceau, le suivant.
/**
 * @param {AudioContext} contexte
 * @param {{ quandLeMorceauChange?: (morceau: object) => void, quandToutEchoue?: () => void }} [rappels]
 *   quandLeMorceauChange : à chaque nouveau morceau ; quandToutEchoue : après un tour sans aucune lecture.
 */
export function creerLecteurDeMusique(contexte, { quandLeMorceauChange = () => {}, quandToutEchoue = () => {} } = {}) {
  const tirage = creerTirage(Date.now());
  let file = creerFileDeLecture(tirage);
  let echecsDAffilee = 0;
  let doitJouer = false;

  const element = new Audio();
  element.preload = 'none';
  const sortie = contexte.createGain();
  sortie.gain.value = 0;
  contexte.createMediaElementSource(element).connect(sortie).connect(contexte.destination);

  const charger = () => {
    element.src = morceauEnCours(file).fichier;
    quandLeMorceauChange(morceauEnCours(file));
  };

  const lire = async () => {
    if (!doitJouer) return;
    try {
      await element.play();
      echecsDAffilee = 0;
    } catch (erreur) {
      // Une lecture interrompue par une pause n'est pas un échec ; un fichier illisible est traité par l'évènement error.
      if (erreur instanceof DOMException && erreur.name === 'AbortError') return;
      if (element.error) return;
      passerAuSuivant({ apresUnEchec: true });
    }
  };

  function passerAuSuivant({ apresUnEchec = false } = {}) {
    if (apresUnEchec) echecsDAffilee += 1;
    // Après un tour complet sans succès (format non lu, réseau), on arrête plutôt que de tourner en rond.
    if (echecsDAffilee >= MORCEAUX.length) {
      doitJouer = false;
      quandToutEchoue();
      return;
    }
    file = morceauSuivant(file, tirage);
    charger();
    lire();
  }

  element.addEventListener('ended', () => passerAuSuivant());
  element.addEventListener('error', () => passerAuSuivant({ apresUnEchec: true }));

  charger();

  return {
    morceau: () => morceauEnCours(file),
    regler(gain) {
      sortie.gain.setTargetAtTime(gain, contexte.currentTime, CONSTANTE_DE_RAMPE_EN_SECONDES);
    },
    jouer() {
      // Chaque demande de lecture repart de zéro : une coupure réseau passée ne condamne pas la station.
      if (!doitJouer) echecsDAffilee = 0;
      doitJouer = true;
      lire();
    },
    mettreEnPause() {
      doitJouer = false;
      element.pause();
    },
    suivant: () => passerAuSuivant(),
  };
}
