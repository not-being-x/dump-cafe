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
import { DALLE_DU_LAPTOP } from '../../scene/composition.js';
import { idePleinEcran, ligneDeLErreur, nomDuFichier, positionLisible } from '../../scene/ide.js';
import { lireLesResultats, programmeDeTest, sortieDuVisiteur } from '../../scene/tests-php.js';
import { ecrirePreference, lirePreference } from '../preferences.js';
import { EVENEMENT_ZOOM_TERMINE } from '../scene/echelle.js';
import { brancherZoomModal } from './zoom-modal.js';

const CLE_DE_L_HISTORIQUE = 'daily-php:historique';
const CLE_DU_BROUILLON = 'daily-php:brouillon';
const CONSIGNES = { affiche: 'que va afficher ce code ?', fonction: 'crée la fonction', bug: 'corrige le bug' };
// executerPhp ajoute « <?php » sur sa propre ligne devant le code : les numéros de ligne de PHP sont décalés d'une.
const LIGNES_AJOUTEES_PAR_L_EXECUTION = 1;

// Chargés à la première ouverture seulement : la scène n'en a pas besoin.
const chargerLesDefis = () => import('../../data/defis.json').then((module) => module.default.defis);
const chargerLeMoteur = () => import('../php/executer.js');
const chargerLEditeur = () => import('../ide/editeur.js');

const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;

function marqueAuHasard() {
  const octets = crypto.getRandomValues(new Uint8Array(12));
  return `@@${[...octets].map((octet) => octet.toString(16).padStart(2, '0')).join('')}@@`;
}

function lignesDuResultat({ sortie, erreurs, delaiDepasse }, defi, marque) {
  if (delaiDepasse) return { lignes: ['délai dépassé (3 s) : une boucle infinie ?'], etat: 'echec' };
  const lignes = [];
  const interactif = defi && estInteractif(defi.famille);
  const sortieVisible = interactif ? sortieDuVisiteur(sortie, marque) : sortie.replace(/\s+$/, '');
  if (sortieVisible) lignes.push(sortieVisible);
  if (erreurs.trim()) lignes.push(erreurs.trim());
  if (!interactif) return { lignes: lignes.length > 0 ? lignes : ['(aucune sortie)'], etat: null };
  const { reussis, total, premierEcart } = lireLesResultats(sortie, defi, marque);
  lignes.push(`${reussis === total ? '✓' : '✗'} tests : ${reussis}/${total}`);
  if (premierEcart) {
    lignes.push(`  ${defi.fonction}(${premierEcart.entree.map((valeur) => JSON.stringify(valeur)).join(', ')})`);
    lignes.push(`    attendu : ${valeurLisible(premierEcart.attendu)}`);
    lignes.push(`    obtenu  : ${valeurLisible(premierEcart.obtenu)}`);
  }
  return { lignes, etat: reussis === total ? 'reussi' : 'echec' };
}

export function brancherLeDailyPhp(bouton, contenu) {
  const trouver = (selecteur) => contenu.querySelector(selecteur);
  const e = {
    numero: trouver('[data-numero]'),
    fichier: trouver('[data-fichier]'),
    serie: trouver('[data-serie]'),
    consigne: trouver('[data-consigne]'),
    enonce: trouver('[data-enonce]'),
    hote: trouver('[data-editeur-hote]'),
    codeBrut: trouver('[data-code]'),
    executer: trouver('[data-executer]'),
    solution: trouver('[data-solution]'),
    bacASable: trouver('[data-bac-a-sable]'),
    formulaire: trouver('[data-formulaire]'),
    message: trouver('[data-message]'),
    resultat: trouver('[data-resultat]'),
    fin: trouver('[data-fin]'),
    ligneSortie: trouver('[data-ligne-sortie]'),
    sortie: trouver('[data-sortie]'),
    explication: trouver('[data-explication]'),
    solutionAffichee: trouver('[data-solution-affichee]'),
    copier: trouver('[data-copier]'),
    position: trouver('[data-position]'),
  };
  if (Object.values(e).some((element) => !element)) return;
  const { formulaire } = e;
  if (!(formulaire instanceof HTMLFormElement) || !(e.hote instanceof HTMLElement)) return;

  let defi = null;
  let partie = null;
  let enBacASable = false;
  let execution = false;
  let editeur = null;

  const historique = () => lireHistorique(lirePreference(CLE_DE_L_HISTORIQUE, {}));
  const enregistrerLaPartie = () => ecrirePreference(CLE_DE_L_HISTORIQUE, { ...historique(), [partie.date]: partie });
  const codeModifiable = () => defi !== null && partie !== null && (estInteractif(defi.famille) ? !partieEstFinie(partie) : enBacASable);
  const texteDeDepart = () => (defi ? (estInteractif(defi.famille) ? defi.depart : defi.code) : '');

  const montrerLeCode = (texte) => {
    if (editeur) editeur.remplacer(texte);
    else e.codeBrut.textContent = texte;
  };

  const afficher = () => {
    e.serie.textContent = `série ${serieEnCours(historique(), dateLocale(new Date()))}`;
    if (!defi || !partie) {
      e.numero.textContent = '';
      e.fichier.textContent = nomDuFichier(null);
      e.consigne.textContent = 'pas de défi aujourd’hui.';
      for (const element of [e.enonce, e.executer, e.solution, e.bacASable, formulaire, e.resultat, e.fin]) element.hidden = true;
      return;
    }
    const interactif = estInteractif(defi.famille);
    const finie = partieEstFinie(partie);
    e.numero.textContent = `#${defi.numero}`;
    e.fichier.textContent = nomDuFichier(defi);
    e.consigne.textContent = enBacASable ? 'bac à sable : modifie et exécute' : CONSIGNES[defi.famille];
    e.enonce.hidden = !interactif;
    e.enonce.textContent = interactif ? defi.enonce : '';
    editeur?.changerLectureSeule(!codeModifiable());
    e.executer.hidden = !codeModifiable();
    e.executer.setAttribute('aria-disabled', String(execution));
    e.solution.hidden = !interactif || finie;
    e.bacASable.hidden = interactif || !finie || enBacASable;
    formulaire.hidden = interactif || finie;
    e.fin.hidden = !finie;
    e.ligneSortie.hidden = interactif;
    e.solutionAffichee.hidden = !interactif;
    if (!finie) {
      if (!interactif) e.message.textContent = partie.essais.length > 0 ? `non. encore ${pluriel(essaisRestants(partie), 'essai')}.` : 'tape la sortie attendue : 3 essais.';
      else e.message.textContent ||= 'écris ton code, puis exécute (Ctrl+Entrée).';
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

  const montrerLeResultat = ({ lignes, etat }) => {
    e.resultat.hidden = false;
    e.resultat.textContent = lignes.join('\n');
    if (etat) e.resultat.dataset.etat = etat;
    else delete e.resultat.dataset.etat;
  };

  const executerLeCode = async () => {
    if (!defi || !partie || execution || !editeur || !codeModifiable()) return;
    execution = true;
    afficher();
    const interactif = estInteractif(defi.famille);
    try {
      e.message.textContent = 'chargement de php…';
      const moteur = await chargerLeMoteur();
      e.message.textContent = 'exécution…';
      const marque = marqueAuHasard();
      const code = redresserLesGuillemets(editeur.lire());
      const resultat = await moteur.executerPhp(interactif ? programmeDeTest(code, defi, marque) : code);
      const affichage = lignesDuResultat(resultat, interactif ? defi : null, marque);
      montrerLeResultat(affichage);
      editeur.marquerErreur(ligneDeLErreur(`${resultat.sortie}\n${resultat.erreurs}`, LIGNES_AJOUTEES_PAR_L_EXECUTION));
      let annonce = resultat.delaiDepasse ? affichage.lignes[0] : `sortie affichée, ${pluriel(affichage.lignes.length, 'ligne')}.`;
      if (interactif && !resultat.delaiDepasse) {
        const { reussis, total } = lireLesResultats(resultat.sortie, defi, marque);
        partie = enregistrerExecution(partie, { reussis, total });
        enregistrerLaPartie();
        annonce = `tests : ${reussis}/${total}. pas encore : corrige et relance.`;
      }
      e.message.textContent = '';
      if (!interactif || !partieEstFinie(partie)) e.message.textContent = annonce;
    } catch {
      e.message.textContent = 'php n’a pas pu démarrer ici.';
    } finally {
      execution = false;
      afficher();
      if (interactif && partieEstFinie(partie)) e.copier.focus({ preventScroll: true });
    }
  };

  const creerLEditeur = async () => {
    if (editeur) return;
    try {
      const { creerEditeur } = await chargerLEditeur();
      if (editeur) return;
      e.codeBrut.hidden = true;
      editeur = creerEditeur(e.hote, {
        texte: e.codeBrut.textContent ?? '',
        lectureSeule: !codeModifiable(),
        libelle: 'Code PHP du défi',
        aide: 'aide-ecran-laptop',
        auToucher: window.matchMedia('(pointer: coarse)').matches,
        quandExecuter: executerLeCode,
        quandTabChange: (tabSort) => {
          e.message.textContent = tabSort ? 'tab passe au bouton suivant (ctrl+m pour indenter).' : 'tab indente le code.';
        },
        quandDeplace: (position) => {
          e.position.textContent = positionLisible(position);
        },
        quandModifie: (texte) => {
          if (defi && partie && estInteractif(defi.famille)) {
            ecrirePreference(CLE_DU_BROUILLON, { date: partie.date, code: texte.slice(0, LONGUEUR_MAXIMALE_DU_BROUILLON) });
          }
        },
      });
    } catch {
      e.message.textContent = 'l’éditeur n’a pas pu se charger.';
    }
  };

  // Sur un petit écran, la dalle zoomée est trop étroite pour coder : l'IDE prend toute la fenêtre.
  const cadrerLIde = () => {
    if (document.documentElement.dataset.zoomSur !== 'laptop') return;
    const styles = getComputedStyle(document.documentElement);
    const echelle = Number(styles.getPropertyValue('--echelle')) || 1;
    const plein = idePleinEcran({ largeur: DALLE_DU_LAPTOP.largeur * echelle, hauteur: DALLE_DU_LAPTOP.hauteur * echelle });
    contenu.classList.toggle('ide--plein-ecran', plein);
    if (!plein) {
      for (const propriete of ['left', 'top', '--largeur-ide', '--hauteur-ide']) contenu.style.removeProperty(propriete);
      return;
    }
    const decalageX = parseFloat(styles.getPropertyValue('--decalage-x')) || 0;
    const decalageY = parseFloat(styles.getPropertyValue('--decalage-y')) || 0;
    contenu.style.left = `${-decalageX / echelle}px`;
    contenu.style.top = `${-decalageY / echelle}px`;
    contenu.style.setProperty('--largeur-ide', `${document.documentElement.clientWidth}px`);
    const hauteurVisible = window.visualViewport?.height ?? document.documentElement.clientHeight;
    contenu.style.setProperty('--hauteur-ide', `${Math.floor(hauteurVisible)}px`);
  };
  document.addEventListener(EVENEMENT_ZOOM_TERMINE, cadrerLIde);
  window.addEventListener('resize', () => window.requestAnimationFrame(cadrerLIde));
  window.visualViewport?.addEventListener('resize', () => window.requestAnimationFrame(cadrerLIde));

  const preparer = async () => {
    document.fonts?.load("13px 'JetBrains Mono'").catch(() => {});
    const aujourdHui = dateLocale(new Date());
    if (partie?.date !== aujourdHui) {
      try {
        defi = defiDuJour(await chargerLesDefis(), aujourdHui);
      } catch {
        defi = null;
      }
      partie = defi ? (historique()[aujourdHui] ?? nouvellePartie(aujourdHui, defi.famille)) : null;
      enBacASable = false;
      e.resultat.hidden = true;
      e.message.textContent = '';
      const brouillon = defi && estInteractif(defi.famille) ? lireBrouillon(lirePreference(CLE_DU_BROUILLON, null), aujourdHui) : null;
      montrerLeCode(brouillon ?? texteDeDepart());
    }
    afficher();
    await creerLEditeur();
    afficher();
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
    (partieEstFinie(partie) ? e.copier : champ).focus({ preventScroll: true });
  });

  e.executer.addEventListener('click', executerLeCode);

  e.solution.addEventListener('click', () => {
    if (!partie || partieEstFinie(partie)) return;
    partie = abandonner(partie);
    enregistrerLaPartie();
    afficher();
    e.copier.focus({ preventScroll: true });
  });

  e.bacASable.addEventListener('click', () => {
    if (!defi) return;
    enBacASable = true;
    e.message.textContent = '';
    afficher();
    editeur?.concentrer();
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
    champAuClavier: 'form:not([hidden]) #sortie-daily-php, .cm-content[contenteditable="true"]',
    quandOuvert: preparer,
  });
}
