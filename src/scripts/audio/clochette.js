import { libererLeContexte, obtenirContexteAudio, retenirLeContexte } from './contexte.js';

const VOLUME_DE_LA_CLOCHETTE = 0.35;
const DUREE_DU_SON_EN_MS = 2500;
const PARTIELS = [
  { frequence: 2093, amplitude: 1, extinctionEnSecondes: 1.3 },
  { frequence: 3388, amplitude: 0.5, extinctionEnSecondes: 0.9 },
  { frequence: 5231, amplitude: 0.25, extinctionEnSecondes: 0.5 },
];
const TINTEMENTS = [
  { decalageEnSecondes: 0, force: 1 },
  { decalageEnSecondes: 0.13, force: 0.55 },
  { decalageEnSecondes: 0.31, force: 0.3 },
];

function tinterLaClochette(contexte, sortie) {
  const debut = contexte.currentTime + 0.02;
  for (const { decalageEnSecondes, force } of TINTEMENTS) {
    for (const { frequence, amplitude, extinctionEnSecondes } of PARTIELS) {
      const instant = debut + decalageEnSecondes;
      const oscillateur = contexte.createOscillator();
      const enveloppe = contexte.createGain();
      oscillateur.frequency.value = frequence;
      enveloppe.gain.setValueAtTime(0, instant);
      enveloppe.gain.linearRampToValueAtTime(amplitude * force, instant + 0.004);
      enveloppe.gain.exponentialRampToValueAtTime(0.0001, instant + extinctionEnSecondes);
      oscillateur.connect(enveloppe).connect(sortie);
      oscillateur.start(instant);
      oscillateur.stop(instant + extinctionEnSecondes + 0.05);
    }
  }
}

export function creerClochette() {
  // Rien ne sonne avant un geste du visiteur : sans geste, la fin de phase reste visuelle et annoncée.
  let aEteAutorisee = false;

  // Safari n'accorde l'audio que dans la pile du geste.
  const preparer = () => {
    aEteAutorisee = true;
    // Nom à part : la libération de ce déverrouillage ne doit pas défaire la retenue d'une clochette qui sonne.
    retenirLeContexte('horloge:deverrouillage')
      .catch(() => {})
      .finally(() => libererLeContexte('horloge:deverrouillage'));
  };

  const sonner = async () => {
    if (!aEteAutorisee) return;
    const contexte = obtenirContexteAudio();
    await retenirLeContexte('horloge').catch(() => {});
    const sortie = contexte.createGain();
    sortie.gain.value = VOLUME_DE_LA_CLOCHETTE;
    sortie.connect(contexte.destination);
    tinterLaClochette(contexte, sortie);
    window.setTimeout(() => libererLeContexte('horloge'), DUREE_DU_SON_EN_MS);
  };

  return { preparer, sonner };
}
