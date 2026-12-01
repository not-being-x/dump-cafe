import {
  ajouterFavori,
  deplacerFavori,
  FAVORIS_PAR_DEFAUT,
  formaterLaDate,
  formaterLHeure,
  ligneDeProgression,
  lireFavoris,
  retirerFavori,
} from '../../scene/tableau.js';
import { ecrirePreference, lirePreference } from '../preferences.js';
import { EVENEMENT_TABLEAU, EVENEMENT_ZOOM_TERMINE } from '../scene/echelle.js';

const CLE_DES_FAVORIS = 'tableau:favoris';
const ADRESSE_ANILIST = '/anilist.php';
const ACTUALISATION_ANILIST_EN_MS = 10 * 60 * 1000;
const PREFIXE_DES_FICHES_ANILIST = 'https://anilist.co/';

// Un élément de liste en craie : le texte passe toujours par textContent, jamais par du HTML.
/** @param {string} nom @param {{ classe?: string, texte?: string }} [options] */
function element(nom, { classe, texte } = {}) {
  const noeud = document.createElement(nom);
  if (classe) noeud.className = classe;
  if (texte !== undefined) noeud.textContent = texte;
  return noeud;
}

function boutonDeCraie(texte, libelle, action) {
  const bouton = document.createElement('button');
  Object.assign(bouton, { className: 'craie__bouton', textContent: texte, type: 'button' });
  bouton.setAttribute('aria-label', libelle);
  bouton.addEventListener('click', action);
  return bouton;
}

function lienExterne(texte, adresse) {
  const lien = document.createElement('a');
  Object.assign(lien, { textContent: texte, href: adresse, target: '_blank', rel: 'noopener noreferrer' });
  return lien;
}

export function brancherTableau(bouton, contenu) {
  const racine = document.documentElement;
  const heure = contenu.querySelector('[data-heure]');
  const date = contenu.querySelector('[data-date]');
  const listeDesFavoris = contenu.querySelector('[data-favoris]');
  const boutonModifier = contenu.querySelector('[data-modifier-favoris]');
  const formulaireDAjout = contenu.querySelector('[data-ajout-favori]');
  const listeDesSeries = contenu.querySelector('[data-series]');
  const sectionAnilist = contenu.querySelector('[data-section-anilist]');

  let favoris = lireFavoris(lirePreference(CLE_DES_FAVORIS, null));
  let enModification = false;
  let horloge = 0;
  let derniereLectureAnilist = 0;

  const afficherLHeure = () => {
    const maintenant = new Date();
    heure.textContent = formaterLHeure(maintenant);
    heure.setAttribute('datetime', maintenant.toISOString());
    date.textContent = formaterLaDate(maintenant);
  };

  const enregistrerEtAfficher = (nouveauxFavoris) => {
    favoris = nouveauxFavoris;
    ecrirePreference(CLE_DES_FAVORIS, favoris);
    afficherLesFavoris();
  };

  function afficherLesFavoris() {
    const lignes = favoris.map((favori, rang) => {
      const ligne = element('li', { classe: 'tableau__favori' });
      ligne.append(lienExterne(favori.texte, favori.adresse));
      if (enModification) {
        ligne.append(
          boutonDeCraie('^', `Monter ${favori.texte}`, () => enregistrerEtAfficher(deplacerFavori(favoris, rang, -1))),
          boutonDeCraie('v', `Descendre ${favori.texte}`, () => enregistrerEtAfficher(deplacerFavori(favoris, rang, 1))),
          boutonDeCraie('x', `Retirer ${favori.texte}`, () => enregistrerEtAfficher(retirerFavori(favoris, rang))),
        );
      }
      return ligne;
    });
    listeDesFavoris.replaceChildren(...(lignes.length ? lignes : [element('li', { texte: 'aucun favori' })]));
    listeDesFavoris.classList.toggle('tableau__favoris--modification', enModification);
    formulaireDAjout.hidden = !enModification;
    sectionAnilist.hidden = enModification;
    boutonModifier.textContent = enModification ? 'terminé' : 'modifier';
    boutonModifier.setAttribute('aria-pressed', String(enModification));
  }

  const afficherLesSeries = (series, message) => {
    if (message) {
      listeDesSeries.replaceChildren(element('li', { texte: message }));
      return;
    }
    listeDesSeries.replaceChildren(
      ...series.map((serie) => {
        const ligne = element('li', { classe: 'tableau__serie' });
        const titre = typeof serie.titre === 'string' ? serie.titre.slice(0, 60) : '';
        // Seules les fiches d'AniList deviennent des liens : rien d'autre ne passe par le serveur.
        if (typeof serie.lien === 'string' && serie.lien.startsWith(PREFIXE_DES_FICHES_ANILIST)) ligne.append(lienExterne(titre, serie.lien));
        else ligne.append(titre);
        const progression = ligneDeProgression({ episode: serie.episode, total: serie.total });
        if (progression) ligne.append(element('span', { classe: 'tableau__progression', texte: progression }));
        return ligne;
      }),
    );
  };

  const lireAnilist = async () => {
    if (Date.now() - derniereLectureAnilist < ACTUALISATION_ANILIST_EN_MS) return;
    derniereLectureAnilist = Date.now();
    try {
      const reponse = await fetch(ADRESSE_ANILIST, { headers: { Accept: 'application/json' } });
      if (!reponse.ok) throw new Error(`AniList : ${reponse.status}`);
      const { enCours } = await reponse.json();
      // Cinq au plus sur le tableau : la craie a une surface fixe.
      const series = Array.isArray(enCours) ? enCours.slice(0, 5) : [];
      afficherLesSeries(series, series.length ? '' : 'rien en cours');
    } catch {
      derniereLectureAnilist = 0;
      afficherLesSeries([], 'anilist indisponible');
    }
  };

  // Pendant le zoom, seule la craie est utilisable : le calque des objets (tous les objets d'un coup) et le lien GitHub
  // deviennent inertes ; on rend ensuite à chacun l'état qu'il avait.
  const calquesAEndormir = [...document.querySelectorAll('.calque--objets, .lien-github')].filter((noeud) => noeud instanceof HTMLElement);
  let etatsAvantLeZoom = [];
  let typeDuDernierPointeur = 'mouse';

  // Après une fermeture par un geste hors du tableau, le clic qui suit tomberait sur l'objet maintenant sous le doigt
  // (la scène dézoome) : on l'avale.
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

  // Échap efface d'abord une recherche en cours (comportement du champ) ; sinon il ferme le tableau.
  const surTouche = (evenement) => {
    if (evenement.key !== 'Escape') return;
    const cible = evenement.target;
    if (cible instanceof HTMLInputElement && cible.value !== '') return;
    evenement.preventDefault();
    fermer();
  };

  function montrerLaCraie() {
    if (racine.dataset.tableauOuvert !== 'true') return;
    contenu.hidden = false;
    // Au doigt, le focus va au tableau, pas au champ : le clavier virtuel ne s'ouvre pas (et ne redimensionne pas l'écran).
    const premierFocus = typeDuDernierPointeur === 'mouse' ? contenu.querySelector('input[name="q"]') : contenu;
    premierFocus?.focus({ preventScroll: true });
  }

  function ouvrir() {
    if (racine.dataset.tableauOuvert === 'true') return;
    racine.dataset.tableauOuvert = 'true';
    // La craie apparaît quand le zoom par paliers est arrivé (sa taille dépend du dernier facteur).
    document.addEventListener(EVENEMENT_ZOOM_TERMINE, montrerLaCraie, { once: true });
    document.dispatchEvent(new CustomEvent(EVENEMENT_TABLEAU));
    bouton.setAttribute('aria-expanded', 'true');
    etatsAvantLeZoom = calquesAEndormir.map((noeud) => noeud.inert);
    for (const noeud of calquesAEndormir) noeud.inert = true;
    afficherLHeure();
    horloge = window.setInterval(afficherLHeure, 15 * 1000);
    afficherLesFavoris();
    lireAnilist();
    document.addEventListener('pointerdown', fermerSiAilleurs, true);
    document.addEventListener('keydown', surTouche);
  }

  function fermer() {
    if (racine.dataset.tableauOuvert !== 'true') return;
    delete racine.dataset.tableauOuvert;
    document.removeEventListener(EVENEMENT_ZOOM_TERMINE, montrerLaCraie);
    contenu.hidden = true;
    document.dispatchEvent(new CustomEvent(EVENEMENT_TABLEAU));
    bouton.setAttribute('aria-expanded', 'false');
    calquesAEndormir.forEach((noeud, rang) => {
      noeud.inert = etatsAvantLeZoom[rang] ?? false;
    });
    window.clearInterval(horloge);
    enModification = false;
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
  // Au clavier (Entrée, Espace : detail 0), le focus ira dans la recherche, comme à la souris.
  bouton.addEventListener('click', (evenement) => {
    if (evenement.detail === 0) typeDuDernierPointeur = 'mouse';
    ouvrir();
  });
  contenu.querySelector('[data-fermer]')?.addEventListener('click', fermer);
  boutonModifier.addEventListener('click', () => {
    enModification = !enModification;
    afficherLesFavoris();
  });
  formulaireDAjout.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    const donnees = new FormData(formulaireDAjout);
    const avant = favoris;
    const apres = ajouterFavori(favoris, String(donnees.get('texte') ?? ''), String(donnees.get('adresse') ?? ''));
    if (apres === avant) {
      formulaireDAjout.querySelector('input[name="adresse"]')?.setCustomValidity('Une adresse en http(s), et 12 favoris au plus.');
      formulaireDAjout.reportValidity();
      return;
    }
    formulaireDAjout.reset();
    enregistrerEtAfficher(apres);
  });
  formulaireDAjout.querySelector('input[name="adresse"]')?.addEventListener('input', (evenement) => {
    if (evenement.target instanceof HTMLInputElement) evenement.target.setCustomValidity('');
  });
  contenu.querySelector('[data-favoris-par-defaut]')?.addEventListener('click', () => enregistrerEtAfficher(FAVORIS_PAR_DEFAUT));
}
