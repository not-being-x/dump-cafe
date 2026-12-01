// Commandes secondaires d'un objet (étape 8), ouvertes par l'appui long : chaque bouton appelle son action ;
// Échap, un geste ailleurs ou 6 s sans geste (clic, touche, focus) les ferment. Le focus revient à l'objet.
const DELAI_DE_FERMETURE_EN_MS = 6000;

export function brancherCommandes(conteneur, objet, actions) {
  let fermeturePrevue = 0;
  objet.setAttribute('aria-expanded', 'false');

  const prevoirLaFermeture = () => {
    window.clearTimeout(fermeturePrevue);
    fermeturePrevue = window.setTimeout(fermer, DELAI_DE_FERMETURE_EN_MS);
  };

  function fermer() {
    if (conteneur.hidden) return;
    window.clearTimeout(fermeturePrevue);
    const focusDedans = conteneur.contains(document.activeElement);
    conteneur.hidden = true;
    objet.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', fermerSiAilleurs, true);
    if (focusDedans) objet.focus();
  }

  function fermerSiAilleurs(evenement) {
    if (!conteneur.contains(evenement.target) && !objet.contains(evenement.target)) fermer();
  }

  const ouvrir = () => {
    conteneur.hidden = false;
    objet.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', fermerSiAilleurs, true);
    conteneur.querySelector('button')?.focus({ preventScroll: true });
    prevoirLaFermeture();
  };

  conteneur.addEventListener('click', (evenement) => {
    const bouton = evenement.target instanceof Element ? evenement.target.closest('[data-action]') : null;
    if (!(bouton instanceof HTMLElement)) return;
    actions[bouton.dataset.action ?? '']?.();
    prevoirLaFermeture();
  });
  conteneur.addEventListener('focusin', prevoirLaFermeture);
  conteneur.addEventListener('keydown', (evenement) => {
    prevoirLaFermeture();
    if (evenement.key !== 'Escape') return;
    evenement.preventDefault();
    fermer();
  });

  return { ouvrir, fermer };
}
