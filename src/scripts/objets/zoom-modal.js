import { EVENEMENT_ZOOM, EVENEMENT_ZOOM_TERMINE } from '../scene/echelle.js';

/**
 * @param {{ id: string, bouton: HTMLButtonElement, contenu: HTMLElement, champAuClavier: string, quandOuvert?: () => (void | Promise<void>), quandFerme?: () => void }} reglages
 */
export function brancherZoomModal({ id, bouton, contenu, champAuClavier, quandOuvert = () => {}, quandFerme = () => {} }) {
  const racine = document.documentElement;
  const calquesAEndormir = [...document.querySelectorAll('.calque--objets, .lien-github')].filter((noeud) => noeud instanceof HTMLElement);
  let etatsAvantLeZoom = [];
  let typeDuDernierPointeur = 'mouse';
  let preparation = Promise.resolve();
  const estOuvert = () => racine.dataset.zoomSur === id;

  // La scène dézoome sous le doigt : le clic qui suit tomberait sur un autre objet.
  const avalerLeProchainClic = () => {
    const avaler = (evenement) => {
      evenement.preventDefault();
      evenement.stopPropagation();
    };
    document.addEventListener('click', avaler, { capture: true, once: true });
    window.setTimeout(() => document.removeEventListener('click', avaler, { capture: true }), 600);
  };

  const fermerSiAilleurs = (evenement) => {
    if (contenu.contains(evenement.target)) return;
    avalerLeProchainClic();
    fermer();
  };

  // Échap déjà utilisé (recherche de l'éditeur) ou dans un champ de recherche rempli : on ne ferme pas encore.
  const surTouche = (evenement) => {
    if (evenement.key !== 'Escape' || evenement.isComposing || evenement.defaultPrevented) return;
    const cible = evenement.target;
    if (cible instanceof HTMLInputElement && cible.type === 'search' && cible.value !== '') return;
    evenement.preventDefault();
    fermer();
  };

  async function montrerLeContenu() {
    await preparation.catch(() => {});
    if (!estOuvert()) return;
    contenu.hidden = false;
    // Au doigt, le focus va au contenu, pas au champ : le clavier virtuel redimensionnerait l'écran.
    const premierFocus = typeDuDernierPointeur === 'mouse' ? contenu.querySelector(champAuClavier) : contenu;
    (premierFocus instanceof HTMLElement ? premierFocus : contenu).focus({ preventScroll: true });
  }

  function ouvrir() {
    if (estOuvert()) return;
    racine.dataset.zoomSur = id;
    // Sa taille dépend du dernier palier du zoom.
    document.addEventListener(EVENEMENT_ZOOM_TERMINE, montrerLeContenu, { once: true });
    document.dispatchEvent(new CustomEvent(EVENEMENT_ZOOM));
    bouton.setAttribute('aria-expanded', 'true');
    etatsAvantLeZoom = calquesAEndormir.map((noeud) => noeud.inert);
    for (const noeud of calquesAEndormir) noeud.inert = true;
    preparation = Promise.resolve(quandOuvert());
    document.addEventListener('pointerdown', fermerSiAilleurs, true);
    document.addEventListener('keydown', surTouche);
  }

  function fermer() {
    if (!estOuvert()) return;
    delete racine.dataset.zoomSur;
    document.removeEventListener(EVENEMENT_ZOOM_TERMINE, montrerLeContenu);
    contenu.hidden = true;
    document.dispatchEvent(new CustomEvent(EVENEMENT_ZOOM));
    bouton.setAttribute('aria-expanded', 'false');
    calquesAEndormir.forEach((noeud, rang) => {
      noeud.inert = etatsAvantLeZoom[rang] ?? false;
    });
    quandFerme();
    document.removeEventListener('pointerdown', fermerSiAilleurs, true);
    document.removeEventListener('keydown', surTouche);
    bouton.focus({ preventScroll: true });
  }

  bouton.setAttribute('aria-expanded', 'false');
  bouton.setAttribute('aria-haspopup', 'dialog');
  bouton.setAttribute('aria-controls', contenu.id);
  bouton.addEventListener('pointerdown', (evenement) => {
    typeDuDernierPointeur = evenement.pointerType;
  });
  bouton.addEventListener('click', (evenement) => {
    if (evenement.detail === 0) typeDuDernierPointeur = 'mouse';
    ouvrir();
  });
  contenu.querySelector('[data-fermer]')?.addEventListener('click', fermer);
  return { ouvrir, fermer, estOuvert };
}
