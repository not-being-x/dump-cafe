import {
  abandonner,
  dateLocale,
  defiDuJour,
  enregistrerExecution,
  essaisRestants,
  estInteractif,
  jouer,
  lireBrouillon,
  lireHistorique,
  LONGUEUR_MAXIMALE_DU_BROUILLON,
  nouvellePartie,
  partieEstFinie,
  redresserLesGuillemets,
  serieEnCours,
  texteDePartage,
  valeurLisible,
} from '../../scene/daily-php.js';
import { lireLesResultats, programmeDeTest, sortieDuVisiteur } from '../../scene/tests-php.js';
import { ecrirePreference, lirePreference } from '../preferences.js';
import { brancherZoomModal } from './zoom-modal.js';

const CLE_DE_L_HISTORIQUE = 'daily-php:historique';
const CLE_DU_BROUILLON = 'daily-php:brouillon';
const CONSIGNES = { affiche: 'que va afficher ce code ?', fonction: 'crée la fonction :', bug: 'corrige le bug :' };
const INDENTATION = '    ';

// Chargés à la première ouverture seulement : la scène n'en a pas besoin.
const chargerLesDefis = () => import('../../data/defis.json').then((module) => module.default.defis);
const chargerLeMoteur = () => import('../php/executer.js');

function marqueAuHasard() {
  const octets = crypto.getRandomValues(new Uint8Array(12));
  return `@@${[...octets].map((octet) => octet.toString(16).padStart(2, '0')).join('')}@@`;
}

const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;

function lignesDuResultat({ sortie, erreurs, delaiDepasse }, defi, marque) {
  if (delaiDepasse) return ['délai dépassé (3 s) : une boucle infinie ?'];
  const lignes = [];
  const sortieVisible = defi && estInteractif(defi.famille) ? sortieDuVisiteur(sortie, marque) : sortie.replace(/\s+$/, '');
  if (sortieVisible) lignes.push(sortieVisible);
  if (erreurs.trim()) lignes.push(erreurs.trim());
  if (defi && estInteractif(defi.famille)) {
    const { reussis, total, premierEcart } = lireLesResultats(sortie, defi, marque);
    lignes.push(`tests : ${reussis}/${total}`);
    if (premierEcart) {
      lignes.push(`${defi.fonction}(${premierEcart.entree.map((valeur) => JSON.stringify(valeur)).join(', ')})`);
      lignes.push(`  attendu : ${valeurLisible(premierEcart.attendu)}`);
      lignes.push(`  obtenu  : ${valeurLisible(premierEcart.obtenu)}`);
    }
  }
  return lignes.length > 0 ? lignes : ['(aucune sortie)'];
}

export function brancherLeDailyPhp(bouton, contenu) {
  const trouver = (selecteur) => contenu.querySelector(selecteur);
  const e = {
    numero: trouver('[data-numero]'),
    serie: trouver('[data-serie]'),
    consigne: trouver('[data-consigne]'),
    enonce: trouver('[data-enonce]'),
    code: trouver('[data-code]'),
    editeur: trouver('[data-editeur]'),
    actions: trouver('[data-actions-code]'),
    executer: trouver('[data-executer]'),
    solution: trouver('[data-solution]'),
    formulaire: trouver('[data-formulaire]'),
    message: trouver('[data-message]'),
    resultat: trouver('[data-resultat]'),
    fin: trouver('[data-fin]'),
    ligneSortie: trouver('[data-ligne-sortie]'),
    sortie: trouver('[data-sortie]'),
    explication: trouver('[data-explication]'),
    solutionAffichee: trouver('[data-solution-affichee]'),
    copier: trouver('[data-copier]'),
    bacASable: trouver('[data-bac-a-sable]'),
  };
  if (Object.values(e).some((element) => !element)) return;
  const { editeur, formulaire } = e;
  if (!(editeur instanceof HTMLTextAreaElement) || !(formulaire instanceof HTMLFormElement)) return;

  let defi = null;
  let partie = null;
  let enBacASable = false;
  let execution = false;
  let tabIndente = true;

  const historique = () => lireHistorique(lirePreference(CLE_DE_L_HISTORIQUE, {}));
  const enregistrerLaPartie = () => ecrirePreference(CLE_DE_L_HISTORIQUE, { ...historique(), [partie.date]: partie });
  const editeurVisible = () => defi !== null && (estInteractif(defi.famille) ? !partieEstFinie(partie) : enBacASable);

  const ajusterLEditeur = () => {
    editeur.rows = Math.min(14, Math.max(4, editeur.value.split('\n').length + 1));
  };

  const afficher = () => {
    e.serie.textContent = `série ${serieEnCours(historique(), dateLocale(new Date()))}`;
    if (!defi || !partie) {
      e.numero.textContent = '';
      e.consigne.textContent = '';
      e.code.textContent = 'pas de défi aujourd’hui.';
      for (const element of [e.enonce, editeur, e.actions, formulaire, e.resultat, e.fin]) element.hidden = true;
      return;
    }
    const interactif = estInteractif(defi.famille);
    const finie = partieEstFinie(partie);
    e.numero.textContent = `#${defi.numero}`;
    e.consigne.textContent = enBacASable ? 'bac à sable : modifie et exécute.' : CONSIGNES[defi.famille];
    e.enonce.hidden = !interactif;
    e.enonce.textContent = interactif ? defi.enonce : '';
    e.code.hidden = interactif || enBacASable;
    e.code.textContent = interactif ? '' : defi.code;
    editeur.hidden = !editeurVisible();
    e.actions.hidden = editeur.hidden;
    e.solution.hidden = !interactif;
    e.executer.setAttribute('aria-disabled', String(execution));
    formulaire.hidden = interactif || finie;
    e.fin.hidden = !finie;
    e.ligneSortie.hidden = interactif;
    e.bacASable.hidden = interactif || enBacASable;
    e.solutionAffichee.hidden = !interactif;
    if (!finie) {
      if (interactif) e.message.textContent ||= 'écris ton code, puis exécute.';
      else e.message.textContent = partie.essais.length > 0 ? `non. encore ${pluriel(essaisRestants(partie), 'essai')}.` : '3 essais.';
      return;
    }
    if (interactif) {
      e.message.textContent = partie.reussi ? `bravo, tous les tests passent en ${pluriel(partie.executions, 'exécution')}.` : 'une solution possible :';
      e.solutionAffichee.textContent = defi.solution;
      e.explication.textContent = '';
    } else {
      if (!enBacASable) e.message.textContent = partie.reussi ? `bravo, en ${pluriel(partie.essais.length, 'essai')}.` : 'raté pour aujourd’hui.';
      e.sortie.textContent = defi.sortie;
      e.explication.textContent = defi.explication;
    }
  };

  const montrerLeResultat = (lignes) => {
    e.resultat.hidden = false;
    e.resultat.textContent = lignes.join('\n');
  };

  const preparer = async () => {
    document.fonts?.load("11px 'Departure Mono'").catch(() => {});
    const aujourdHui = dateLocale(new Date());
    if (partie?.date === aujourdHui) return afficher();
    try {
      defi = defiDuJour(await chargerLesDefis(), aujourdHui);
    } catch {
      defi = null;
    }
    partie = defi ? (historique()[aujourdHui] ?? nouvellePartie(aujourdHui, defi.famille)) : null;
    enBacASable = false;
    e.resultat.hidden = true;
    e.message.textContent = '';
    if (defi && estInteractif(defi.famille)) {
      editeur.value = lireBrouillon(lirePreference(CLE_DU_BROUILLON, null), aujourdHui) ?? defi.depart;
      ajusterLEditeur();
    }
    afficher();
  };

  const executerLeCode = async () => {
    if (!defi || !partie || execution) return;
    execution = true;
    afficher();
    const interactif = estInteractif(defi.famille);
    let moteur;
    try {
      e.message.textContent = 'chargement de php…';
      moteur = await chargerLeMoteur();
      e.message.textContent = 'exécution…';
      const marque = marqueAuHasard();
      const code = redresserLesGuillemets(editeur.value);
      const programme = interactif ? programmeDeTest(code, defi, marque) : code;
      const resultat = await moteur.executerPhp(programme);
      const lignes = lignesDuResultat(resultat, interactif ? defi : null, marque);
      montrerLeResultat(lignes);
      let annonce = resultat.delaiDepasse ? lignes[0] : `sortie affichée, ${pluriel(lignes.length, 'ligne')}.`;
      if (interactif && !resultat.delaiDepasse) {
        const { reussis, total } = lireLesResultats(resultat.sortie, defi, marque);
        partie = enregistrerExecution(partie, { reussis, total });
        enregistrerLaPartie();
        annonce = `tests : ${reussis}/${total}. pas encore : corrige et relance.`;
      }
      e.message.textContent = '';
      if (!partieEstFinie(partie) || !interactif) e.message.textContent = annonce;
    } catch {
      e.message.textContent = 'php n’a pas pu démarrer ici.';
    } finally {
      execution = false;
      afficher();
      if (partieEstFinie(partie) && interactif) {
        e.copier.focus({ preventScroll: true });
        contenu.scrollTop = contenu.scrollHeight;
      } else {
        contenu.scrollTop = Math.max(contenu.scrollTop, e.resultat.offsetTop + e.resultat.offsetHeight - contenu.clientHeight);
      }
    }
  };

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    if (!defi || !partie) return;
    const champ = formulaire.elements.namedItem('sortie');
    if (!(champ instanceof HTMLInputElement)) return;
    partie = jouer(partie, champ.value, defi);
    enregistrerLaPartie();
    champ.value = '';
    afficher();
    if (partieEstFinie(partie)) {
      e.copier.focus({ preventScroll: true });
      contenu.scrollTop = contenu.scrollHeight;
    } else {
      champ.focus({ preventScroll: true });
    }
  });

  editeur.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter' && (evenement.ctrlKey || evenement.metaKey)) {
      evenement.preventDefault();
      executerLeCode();
      return;
    }
    if (evenement.key.toLowerCase() === 'm' && evenement.ctrlKey && !evenement.metaKey && !evenement.altKey) {
      evenement.preventDefault();
      tabIndente = !tabIndente;
      e.message.textContent = tabIndente ? 'tab insère des espaces.' : 'tab passe au bouton suivant.';
      return;
    }
    if (!tabIndente || evenement.key !== 'Tab' || evenement.shiftKey || evenement.altKey || evenement.ctrlKey || evenement.metaKey) return;
    evenement.preventDefault();
    editeur.setRangeText(INDENTATION, editeur.selectionStart, editeur.selectionEnd, 'end');
    editeur.dispatchEvent(new Event('input'));
  });

  editeur.addEventListener('input', () => {
    ajusterLEditeur();
    if (defi && partie && estInteractif(defi.famille)) {
      ecrirePreference(CLE_DU_BROUILLON, { date: partie.date, code: editeur.value.slice(0, LONGUEUR_MAXIMALE_DU_BROUILLON) });
    }
  });

  e.executer.addEventListener('click', executerLeCode);

  e.solution.addEventListener('click', () => {
    if (!partie || partieEstFinie(partie)) return;
    partie = abandonner(partie);
    enregistrerLaPartie();
    afficher();
    e.copier.focus({ preventScroll: true });
    contenu.scrollTop = contenu.scrollHeight;
  });

  e.bacASable.addEventListener('click', () => {
    if (!defi) return;
    enBacASable = true;
    editeur.value = defi.code;
    ajusterLEditeur();
    e.message.textContent = '';
    afficher();
    editeur.focus({ preventScroll: true });
    contenu.scrollTop = Math.max(0, editeur.offsetTop - 14);
  });

  e.copier.addEventListener('click', async () => {
    if (!defi || !partie) return;
    try {
      await navigator.clipboard.writeText(texteDePartage(defi, partie, serieEnCours(historique(), partie.date)));
      e.message.textContent = 'résultat copié.';
    } catch {
      e.message.textContent = 'copie impossible ici.';
    }
  });

  brancherZoomModal({
    id: 'laptop',
    bouton,
    contenu,
    champAuClavier: 'form:not([hidden]) #sortie-daily-php, #editeur-daily-php:not([hidden])',
    quandOuvert: preparer,
  });
}
