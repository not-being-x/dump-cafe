// Vapeur du café : un café servi la ravive (densité × 1,6) puis elle revient doucement à son niveau en quelques secondes.
export const RAVIVEMENT_MAXIMAL = 0.6;
const DUREE_DU_RAVIVEMENT_EN_SECONDES = 4;
export const DENSITE_EN_MOUVEMENT_REDUIT = 0.5;

export function densiteDeLaVapeur(secondesDepuisLeDernierCafe, mouvementReduit = false) {
  if (mouvementReduit) return DENSITE_EN_MOUVEMENT_REDUIT;
  const t = secondesDepuisLeDernierCafe;
  if (!Number.isFinite(t) || t < 0 || t >= DUREE_DU_RAVIVEMENT_EN_SECONDES) return 1;
  // Montée rapide (0,3 s), puis retour progressif.
  const montee = Math.min(1, t / 0.3);
  const retour = 1 - t / DUREE_DU_RAVIVEMENT_EN_SECONDES;
  return 1 + RAVIVEMENT_MAXIMAL * montee * retour * retour;
}
