export const AMPLITUDE_DU_VACILLEMENT = 0.04;
const AMPLITUDE_DE_LA_RESPIRATION = 0.03;
const AMPLITUDE_DU_SCINTILLEMENT_DE_L_ECRAN = 0.03;

function bruitLisse(t) {
  const entier = Math.floor(t);
  const fraction = t - entier;
  const valeur = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const lissage = fraction * fraction * (3 - 2 * fraction);
  return valeur(entier) * (1 - lissage) + valeur(entier + 1) * lissage;
}

export function vacillementDeLaLampe(t, mouvementReduit = false) {
  if (mouvementReduit) return 1;
  const ondes = 0.5 * Math.sin(t * 2.1) + 0.3 * Math.sin(t * 5.3 + 1.7) + 0.2 * (bruitLisse(t * 3) * 2 - 1);
  return 1 + AMPLITUDE_DU_VACILLEMENT * Math.max(-1, Math.min(1, ondes));
}

export function respirationDuHalo(t, mouvementReduit = false) {
  if (mouvementReduit) return 1;
  return 1 + AMPLITUDE_DE_LA_RESPIRATION * Math.sin(t * 0.6);
}

export function scintillementDeLEcran(t, mouvementReduit = false) {
  if (mouvementReduit) return 1;
  return 1 + AMPLITUDE_DU_SCINTILLEMENT_DE_L_ECRAN * (bruitLisse(t * 8) * 2 - 1);
}
