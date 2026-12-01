const DELAI_MAXIMAL_EN_MS = 3000;
const DELAI_DE_CHARGEMENT_EN_MS = 90_000;

let travailleur = null;
let moteurPret = null;
let prochainId = 0;

function demarrerLeMoteur() {
  travailleur = new Worker(new URL('./travailleur.js', import.meta.url), { type: 'module' });
  const courant = travailleur;
  moteurPret = /** @type {Promise<void>} */ (new Promise((resolu, rejete) => {
    const abandon = window.setTimeout(() => rejete(new Error('chargement trop long')), DELAI_DE_CHARGEMENT_EN_MS);
    courant.addEventListener('message', function suivre({ data }) {
      if (data.type !== 'pret' && data.type !== 'echec') return;
      window.clearTimeout(abandon);
      courant.removeEventListener('message', suivre);
      if (data.type === 'pret') resolu();
      else rejete(new Error(data.message));
    });
    courant.addEventListener('error', () => rejete(new Error('le moteur PHP n’a pas démarré')));
  }));
  moteurPret.catch(() => arreterLeMoteur());
}

function arreterLeMoteur() {
  travailleur?.terminate();
  travailleur = null;
  moteurPret = null;
}

export function moteurEstCharge() {
  return travailleur !== null;
}

/** @returns {Promise<{ sortie: string, erreurs: string, delaiDepasse: boolean }>} */
export async function executerPhp(code) {
  if (!travailleur) demarrerLeMoteur();
  await moteurPret;
  const id = ++prochainId;
  const courant = travailleur;
  const programme = /^\s*<\?php/.test(code) ? code : `<?php\n${code}`;
  return new Promise((resolu) => {
    // Un worker occupé (boucle infinie) ne répond plus : on le termine, le prochain essai en démarre un neuf.
    const delai = window.setTimeout(() => {
      arreterLeMoteur();
      resolu({ sortie: '', erreurs: '', delaiDepasse: true });
    }, DELAI_MAXIMAL_EN_MS);
    courant.addEventListener('message', function suivre({ data }) {
      if (data.type !== 'resultat' || data.id !== id) return;
      window.clearTimeout(delai);
      courant.removeEventListener('message', suivre);
      resolu({ sortie: data.sortie, erreurs: data.erreurs, delaiDepasse: false });
    });
    courant.postMessage({ id, code: programme });
  });
}
