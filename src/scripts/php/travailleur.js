const CHEMIN_DU_MOTEUR = '/php-wasm/PhpWeb.mjs';
const TAILLE_MAXIMALE_DE_LA_SORTIE = 10_000;

let moteur = null;
const enAttente = [];
let sortie = '';
let erreurs = '';

const ajouter = (texte, morceau) => {
  if (texte.length >= TAILLE_MAXIMALE_DE_LA_SORTIE) return texte;
  const suite = texte + morceau;
  return suite.length > TAILLE_MAXIMALE_DE_LA_SORTIE ? `${suite.slice(0, TAILLE_MAXIMALE_DE_LA_SORTIE)}\n…` : suite;
};

async function executer({ id, code }) {
  sortie = '';
  erreurs = '';
  try {
    await moteur.run(code);
  } catch (erreur) {
    erreurs = ajouter(erreurs, String(erreur));
  }
  await moteur.refresh();
  self.postMessage({ type: 'resultat', id, sortie, erreurs });
}

// Posé avant tout await : un message reçu pendant le chargement serait sinon perdu.
self.addEventListener('message', ({ data }) => {
  if (moteur) executer(data);
  else enAttente.push(data);
});

// Le build web de php-wasm lit document et window dès son chargement, même sans s'en servir ensuite.
Object.assign(globalThis, { window: globalThis.window ?? globalThis, document: globalThis.document ?? {} });

async function demarrerLeMoteur() {
  try {
    const { PhpWeb } = await import(/* @vite-ignore */ CHEMIN_DU_MOTEUR);
    const php = new PhpWeb({ version: '8.5', persist: [], autoTransaction: false });
    php.addEventListener('output', (evenement) => {
      sortie = ajouter(sortie, evenement.detail.join(''));
    });
    php.addEventListener('error', (evenement) => {
      erreurs = ajouter(erreurs, evenement.detail.join(''));
    });
    await php.binary;
    moteur = php;
    self.postMessage({ type: 'pret' });
    for (const message of enAttente.splice(0)) await executer(message);
  } catch (erreur) {
    self.postMessage({ type: 'echec', message: String(erreur) });
  }
}

demarrerLeMoteur();
