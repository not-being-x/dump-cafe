// Au toucher, pas de survol : un tap sur un objet « fermé pour travaux » montre sa bulle un instant.
const DUREE_DE_LA_BULLE_EN_MS = 1500;

export function brancherObjetsEnTravaux(racine = document) {
  for (const objet of racine.querySelectorAll('.objet[data-etat="travaux"]')) {
    if (!(objet instanceof HTMLElement)) continue;
    let masquage = 0;
    objet.addEventListener('click', () => {
      objet.dataset.bulleVisible = 'true';
      window.clearTimeout(masquage);
      masquage = window.setTimeout(() => delete objet.dataset.bulleVisible, DUREE_DE_LA_BULLE_EN_MS);
    });
  }
}
