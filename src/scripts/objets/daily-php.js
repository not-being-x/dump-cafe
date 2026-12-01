import {
  dateLocale,
  defiDuJour,
  essaisRestants,
  jouer,
  lireHistorique,
  nouvellePartie,
  partieEstFinie,
  serieEnCours,
  texteDePartage,
} from '../../scene/daily-php.js';
import { ecrirePreference, lirePreference } from '../preferences.js';
import { brancherZoomModal } from './zoom-modal.js';

const CLE_DE_L_HISTORIQUE = 'daily-php:historique';

// Chargés à la première ouverture seulement : la scène n'en a pas besoin.
const chargerLesDefis = () => import('../../data/defis.json').then((module) => module.default.defis);

export function brancherLeDailyPhp(bouton, contenu) {
  const elements = {
    numero: contenu.querySelector('[data-numero]'),
    serie: contenu.querySelector('[data-serie]'),
    code: contenu.querySelector('[data-code]'),
    formulaire: contenu.querySelector('[data-formulaire]'),
    message: contenu.querySelector('[data-message]'),
    fin: contenu.querySelector('[data-fin]'),
    sortie: contenu.querySelector('[data-sortie]'),
    explication: contenu.querySelector('[data-explication]'),
    copier: contenu.querySelector('[data-copier]'),
  };
  if (Object.values(elements).some((element) => !element) || !(elements.formulaire instanceof HTMLFormElement)) return;
  const formulaire = elements.formulaire;

  let defi = null;
  let partie = null;

  const historique = () => lireHistorique(lirePreference(CLE_DE_L_HISTORIQUE, {}));

  const afficher = () => {
    const aujourdHui = dateLocale(new Date());
    elements.serie.textContent = `série ${serieEnCours(historique(), aujourdHui)}`;
    if (!defi || !partie) {
      elements.numero.textContent = '';
      elements.code.textContent = 'pas de défi aujourd’hui.';
      formulaire.hidden = true;
      elements.fin.hidden = true;
      return;
    }
    elements.numero.textContent = `#${defi.numero}`;
    elements.code.textContent = defi.code;
    const finie = partieEstFinie(partie);
    formulaire.hidden = finie;
    elements.fin.hidden = !finie;
    if (finie) {
      elements.message.textContent = partie.reussi ? `bravo, en ${partie.essais.length} essai${partie.essais.length > 1 ? 's' : ''}.` : 'raté pour aujourd’hui.';
      elements.sortie.textContent = defi.sortie;
      elements.explication.textContent = defi.explication;
    } else if (partie.essais.length > 0) {
      const restants = essaisRestants(partie);
      elements.message.textContent = `non. encore ${restants} essai${restants > 1 ? 's' : ''}.`;
    } else {
      elements.message.textContent = '3 essais.';
    }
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
    partie = defi ? (historique()[aujourdHui] ?? nouvellePartie(aujourdHui)) : null;
    afficher();
  };

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    if (!defi || !partie) return;
    const champ = formulaire.elements.namedItem('sortie');
    if (!(champ instanceof HTMLInputElement)) return;
    partie = jouer(partie, champ.value, defi);
    ecrirePreference(CLE_DE_L_HISTORIQUE, { ...historique(), [partie.date]: partie });
    champ.value = '';
    afficher();
    if (partieEstFinie(partie)) {
      elements.copier.focus({ preventScroll: true });
      contenu.scrollTop = contenu.scrollHeight;
    } else {
      champ.focus({ preventScroll: true });
    }
  });

  elements.copier.addEventListener('click', async () => {
    if (!defi || !partie) return;
    const texte = texteDePartage(defi, partie, serieEnCours(historique(), partie.date));
    try {
      await navigator.clipboard.writeText(texte);
      elements.message.textContent = 'résultat copié.';
    } catch {
      elements.message.textContent = 'copie impossible ici.';
    }
  });

  brancherZoomModal({ id: 'laptop', bouton, contenu, champAuClavier: '#sortie-daily-php', quandOuvert: preparer });
}
