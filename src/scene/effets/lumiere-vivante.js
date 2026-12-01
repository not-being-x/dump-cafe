export const AMPLITUDE_DU_VACILLEMENT = 0.04;
const AMPLITUDE_DE_LA_RESPIRATION = 0.03;
export const AMPLITUDE_DU_SCINTILLEMENT_DE_L_ECRAN = 0.03;
export const AMPLITUDE_DE_LA_PAGE = 0.12;
export const FORCE_DE_L_AURA_DE_LA_LAMPE = 0.32;
export const LUEUR_DE_L_ECRAN = { rayon: 10, halo: 0.12, flaque: 0.1, reflet: 0.05 };
const DUREE_ENTRE_DEUX_PAGES_EN_SECONDES = 30;
const DUREE_DU_CHANGEMENT_DE_PAGE_EN_SECONDES = 2;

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

export function changementDePage(t, mouvementReduit = false) {
  if (mouvementReduit) return 1;
  const creneau = Math.floor(t / DUREE_ENTRE_DEUX_PAGES_EN_SECONDES);
  const tirage = Math.sin(creneau * 78.233) * 43758.5453;
  const debut = (tirage - Math.floor(tirage)) * (DUREE_ENTRE_DEUX_PAGES_EN_SECONDES - DUREE_DU_CHANGEMENT_DE_PAGE_EN_SECONDES);
  const avancee = (t - creneau * DUREE_ENTRE_DEUX_PAGES_EN_SECONDES - debut) / DUREE_DU_CHANGEMENT_DE_PAGE_EN_SECONDES;
  if (avancee <= 0 || avancee >= 1) return 1;
  return 1 + AMPLITUDE_DE_LA_PAGE * Math.sin(avancee * Math.PI);
}
