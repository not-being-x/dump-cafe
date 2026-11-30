export const DELTA_MAXIMAL_EN_SECONDES = 0.1;

// Après une image très lente, on avance d'au plus 0,1 s : pas de saut visible.
export function borneDelta(deltaEnSecondes) {
  return Math.min(DELTA_MAXIMAL_EN_SECONDES, Math.max(0, deltaEnSecondes));
}

export function demarrerBoucle(miseAJour) {
  let identifiantDImage = 0;
  let instantPrecedent = null;

  const image = (instant) => {
    const delta = instantPrecedent === null ? 0 : (instant - instantPrecedent) / 1000;
    instantPrecedent = instant;
    miseAJour(borneDelta(delta));
    identifiantDImage = requestAnimationFrame(image);
  };

  const reprendre = () => {
    if (identifiantDImage) return;
    instantPrecedent = null;
    identifiantDImage = requestAnimationFrame(image);
  };

  const suspendre = () => {
    cancelAnimationFrame(identifiantDImage);
    identifiantDImage = 0;
  };

  const suivreLaVisibilite = () => (document.hidden ? suspendre() : reprendre());

  document.addEventListener('visibilitychange', suivreLaVisibilite);
  if (!document.hidden) reprendre();

  return function arreter() {
    suspendre();
    document.removeEventListener('visibilitychange', suivreLaVisibilite);
  };
}
