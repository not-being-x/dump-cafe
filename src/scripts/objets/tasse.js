import { EVENEMENT_CAFE_SERVI, formaterLeCompteur, peutServir, totalPourLArdoise } from '../../scene/cafes.js';

// Cafés servis à tous (étape 7, décision 0011) : le serveur tient le total (public/cafes.php). Sans serveur
// (npm run dev) ou en cas d'échec, le café est quand même servi, sans total.
const ADRESSE_DU_COMPTOIR = '/cafes.php';

const DUREE_DU_CAFE_SERVI_EN_MS = 1200;

// Renvoie le total (ou undefined) et si le comptoir a refusé le café (429 : trop rapproché, il renvoie le total).
async function demanderAuComptoir(methode) {
  const reponse = await fetch(ADRESSE_DU_COMPTOIR, { method: methode, headers: { Accept: 'application/json' } });
  if (!reponse.ok && reponse.status !== 429) throw new Error(`Comptoir : ${reponse.status}`);
  const { cafes } = await reponse.json();
  return { total: Number.isInteger(cafes) ? cafes : undefined, refuse: reponse.status === 429 };
}

const CAFE_ENCORE_CHAUD = 'Le café est encore chaud.';

export function brancherTasse(bouton) {
  const calque = bouton.parentElement;
  const totalSurLArdoise = calque.querySelector('.ardoise__craie [data-total]');
  const totalLuParLeLecteur = calque.querySelector('.ardoise__craie [data-total-complet]');
  const annonce = calque.querySelector('[data-annonce-tasse]');

  let total;
  let dernierService = null;
  let cafeServi = 0;

  // L'ardoise affiche le total en court (« 12 k ») ; le lecteur d'écran entend la phrase complète.
  const afficher = () => {
    totalSurLArdoise.textContent = totalPourLArdoise(total);
    totalLuParLeLecteur.textContent = total === undefined ? '' : formaterLeCompteur(total);
  };

  const servir = async () => {
    const maintenant = Date.now();
    if (!peutServir(dernierService, maintenant)) {
      annonce.textContent = CAFE_ENCORE_CHAUD;
      return;
    }
    dernierService = maintenant;

    document.dispatchEvent(new CustomEvent(EVENEMENT_CAFE_SERVI));
    bouton.dataset.servi = 'true';
    window.clearTimeout(cafeServi);
    cafeServi = window.setTimeout(() => delete bouton.dataset.servi, DUREE_DU_CAFE_SERVI_EN_MS);

    const reponse = await demanderAuComptoir('POST').catch(() => ({ total: undefined, refuse: false }));
    total = reponse.total ?? total;
    if (reponse.refuse) annonce.textContent = CAFE_ENCORE_CHAUD;
    else annonce.textContent = reponse.total === undefined ? 'Café servi.' : `Café servi. ${formaterLeCompteur(reponse.total)}.`;
    afficher();
  };

  bouton.addEventListener('click', () => {
    servir();
  });
  demanderAuComptoir('GET')
    .then((reponse) => {
      total = reponse.total;
      afficher();
    })
    .catch(() => {});
}
