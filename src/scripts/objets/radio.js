import { NOMS_DES_STATIONS, jouePluie, joueMusique, lignesDeCredit, stationSuivante } from '../../scene/musique.js';
import {
  NIVEAUX_DE_VOLUME,
  changerDeStation,
  changerLeVolumeDe,
  estAllumee,
  etatInitialDeLaRadio,
  gainDeLaMusique,
  gainDeLaPluie,
  paliersDeMolette,
} from '../../scene/radio.js';
import { libererLeContexte, obtenirContexteAudio, retenirLeContexte } from '../audio/contexte.js';
import { brancherAppuiLong } from './appui-long.js';
import { brancherCommandes } from './commandes.js';
import { creerLecteurDeMusique } from '../audio/musique.js';
import { CONSTANTE_DE_RAMPE_EN_SECONDES, creerSonDePluie } from '../audio/pluie.js';
import { ecrirePreference, lirePreference } from '../preferences.js';

const CLE_DU_VOLUME = 'radio:volume';
// Après la rampe de coupure (environ 5 constantes de temps).
const DELAI_APRES_LA_RAMPE_EN_MS = CONSTANTE_DE_RAMPE_EN_SECONDES * 5 * 1000;
const DUREE_DE_L_INDICATEUR_APRES_REGLAGE_EN_MS = 1500;
const DUREE_DES_CREDITS_APRES_UN_CHANGEMENT_EN_MS = 2000;
const DELAI_AVANT_DE_CACHER_EN_MS = 500;
// Un clic simple attend ce délai : il ne doit pas être le premier clic d'un double-clic.
const DELAI_DU_DOUBLE_CLIC_EN_MS = 350;

const TOUCHES_DE_VOLUME = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };

export function brancherRadio(bouton) {
  const calque = bouton.parentElement;
  const indicateur = calque.querySelector('.radio__volume');
  const barres = [...indicateur.querySelectorAll('.radio__barre')];
  const credits = calque.querySelector('.radio__credits');
  const stationAffichee = credits.querySelector('[data-station-affichee]');
  const lienDuTitre = credits.querySelector('[data-morceau-titre]');
  const artiste = credits.querySelector('[data-morceau-artiste]');
  const lienDeLaLicence = credits.querySelector('[data-morceau-licence]');
  const annonce = calque.querySelector('[data-annonce-radio]');
  const commandes = calque.querySelector('[data-commandes="radio"]');

  let etat = etatInitialDeLaRadio(lirePreference(CLE_DU_VOLUME, undefined));
  let contexte = null;
  let pluie = null;
  let musique = null;
  let pauseApresLaRampe = 0;
  let cumulDeMolette = 0;
  let estSurvolee = false;
  let reglageRecent = 0;
  let changementRecent = 0;
  let masquagePrevu = 0;
  let clicEnAttente = 0;
  let creditsDemandes = false;
  // Une pause programmée par une application dépassée du son est ignorée.
  let generationDuSon = 0;

  const annoncer = (texte) => {
    annonce.textContent = texte;
  };

  const afficherLeMorceau = (morceau) => {
    const { titre, licence } = lignesDeCredit(morceau);
    lienDuTitre.textContent = titre;
    lienDuTitre.href = morceau.source;
    // Lien vers le site de l'artiste quand sa notice le demande.
    if (morceau.lienDeLArtiste) {
      const lien = document.createElement('a');
      Object.assign(lien, { href: morceau.lienDeLArtiste, rel: 'noopener', target: '_blank', textContent: morceau.artiste });
      artiste.replaceChildren(lien);
    } else {
      artiste.replaceChildren(morceau.artiste);
    }
    lienDeLaLicence.textContent = licence;
    lienDeLaLicence.href = morceau.lienDeLicence;
  };

  const afficherLEtat = () => {
    bouton.dataset.allumee = String(estAllumee(etat));
    bouton.dataset.musique = String(joueMusique(etat.station));
    credits.dataset.station = etat.station;
    stationAffichee.textContent = `station : ${NOMS_DES_STATIONS[etat.station]}`;
    barres.forEach((barre, rang) => barre.classList.toggle('radio__barre--pleine', rang < etat.volume));
  };

  const afficherLInterface = () => {
    const creditsActifs = credits.matches(':hover, :focus-within');
    const montrer = estSurvolee || creditsActifs || bouton.matches(':focus-visible');
    indicateur.dataset.visible = String(montrer || Boolean(reglageRecent));
    credits.dataset.visible = String(estAllumee(etat) && (montrer || creditsDemandes || Boolean(changementRecent)));
  };

  const montrerUnInstant = (duree, quandFini) => {
    const minuterie = window.setTimeout(() => {
      quandFini();
      afficherLInterface();
    }, duree);
    afficherLInterface();
    return minuterie;
  };

  const signalerUnChangement = () => {
    window.clearTimeout(changementRecent);
    changementRecent = 0;
    changementRecent = montrerUnInstant(DUREE_DES_CREDITS_APRES_UN_CHANGEMENT_EN_MS, () => {
      changementRecent = 0;
    });
  };

  const survoler = () => {
    window.clearTimeout(masquagePrevu);
    estSurvolee = true;
    afficherLInterface();
  };

  const quitter = () => {
    window.clearTimeout(masquagePrevu);
    masquagePrevu = window.setTimeout(() => {
      estSurvolee = false;
      afficherLInterface();
    }, DELAI_AVANT_DE_CACHER_EN_MS);
  };

  // L'annonce est réservée aux changements demandés, pas à l'enchaînement automatique.
  const quandLeMorceauChange = (morceau) => {
    afficherLeMorceau(morceau);
    if (joueMusique(etat.station)) signalerUnChangement();
  };

  const quandToutEchoue = () => {
    annoncer('La musique ne peut pas être lue dans ce navigateur.');
    etat = { ...etat, station: jouePluie(etat.station) ? 'pluie' : 'eteinte' };
    afficherLEtat();
    appliquerLeSon().catch(() => {});
  };

  // À appeler dans le gestionnaire du geste, sans attente avant : Safari n'accorde l'audio que dans la pile du clic.
  const preparerLAudio = (station) => {
    if (station === 'eteinte') return;
    contexte = obtenirContexteAudio();
    retenirLeContexte('radio');
    if (jouePluie(station)) pluie ??= creerSonDePluie(contexte);
    if (joueMusique(station)) {
      musique ??= creerLecteurDeMusique(contexte, { quandLeMorceauChange, quandToutEchoue });
      musique.jouer();
    }
  };

  async function appliquerLeSon() {
    const generation = ++generationDuSon;
    window.clearTimeout(pauseApresLaRampe);
    if (estAllumee(etat)) {
      preparerLAudio(etat.station);
      await contexte.resume();
    }
    musique?.regler(gainDeLaMusique(etat));
    (await pluie)?.regler(gainDeLaPluie(etat));
    if (generation !== generationDuSon) return;
    // L'état est relu au moment de la pause : un changement arrivé entre-temps ne doit pas être coupé.
    pauseApresLaRampe = window.setTimeout(() => {
      if (generation !== generationDuSon) return;
      if (!joueMusique(etat.station)) musique?.mettreEnPause();
      if (!estAllumee(etat)) libererLeContexte('radio');
    }, DELAI_APRES_LA_RAMPE_EN_MS);
  }

  const changer = (nouvelEtat) => {
    const volumeAChange = nouvelEtat.volume !== etat.volume;
    const stationAChange = nouvelEtat.station !== etat.station;
    etat = nouvelEtat;
    if (volumeAChange) {
      ecrirePreference(CLE_DU_VOLUME, etat.volume);
      annoncer(`Volume ${etat.volume} sur ${NIVEAUX_DE_VOLUME}`);
      window.clearTimeout(reglageRecent);
      reglageRecent = montrerUnInstant(DUREE_DE_L_INDICATEUR_APRES_REGLAGE_EN_MS, () => {
        reglageRecent = 0;
      });
    }
    afficherLEtat();
    if (stationAChange) {
      const morceau = joueMusique(etat.station) && musique ? `. ${musique.morceau().titre}, par ${musique.morceau().artiste}` : '';
      annoncer(`Station : ${NOMS_DES_STATIONS[etat.station]}${morceau}`);
      signalerUnChangement();
    }
    afficherLInterface();
    // Audio refusé : la radio revient éteinte plutôt que d'afficher un voyant allumé sans son.
    appliquerLeSon().catch(() => {
      libererLeContexte('radio');
      pluie = null;
      etat = { ...etat, station: 'eteinte' };
      afficherLEtat();
      afficherLInterface();
    });
  };

  const morceauSuivant = () => {
    if (!joueMusique(etat.station) || !musique) return;
    musique.suivant();
    annoncer(`${musique.morceau().titre}, par ${musique.morceau().artiste}`);
  };

  const appuiLong = brancherAppuiLong(bouton, () => reglages.ouvrir());
  const reglages = brancherCommandes(commandes, bouton, {
    'moins-fort': () => changer(changerLeVolumeDe(etat, -1)),
    'plus-fort': () => changer(changerLeVolumeDe(etat, 1)),
    suivant: morceauSuivant,
    credits: () => {
      creditsDemandes = !creditsDemandes;
      commandes.querySelector('[data-action="credits"]')?.setAttribute('aria-pressed', String(creditsDemandes));
      if (!estAllumee(etat) && creditsDemandes) annoncer('La radio est éteinte : pas de crédits à afficher.');
      afficherLInterface();
    },
  });

  bouton.addEventListener('click', (evenement) => {
    if (appuiLong.agitSansAttendre()) {
      changer(changerDeStation(etat));
      return;
    }
    // Le deuxième clic d'un double-clic (detail 2) annule la station en attente.
    if (evenement.detail >= 2) {
      window.clearTimeout(clicEnAttente);
      clicEnAttente = 0;
      morceauSuivant();
      // Le premier clic a pu préparer une source pour une station qui ne viendra pas.
      appliquerLeSon().catch(() => {});
      return;
    }
    // Au clavier (detail 0), pas de double-clic possible.
    if (evenement.detail === 0) {
      changer(changerDeStation(etat));
      return;
    }
    // L'audio se prépare dans le geste ; seul le changement de station attend un éventuel double-clic.
    preparerLAudio(stationSuivante(etat.station));
    window.clearTimeout(clicEnAttente);
    clicEnAttente = window.setTimeout(() => {
      clicEnAttente = 0;
      changer(changerDeStation(etat));
    }, DELAI_DU_DOUBLE_CLIC_EN_MS);
  });

  bouton.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'n' || evenement.key === 'N') {
      evenement.preventDefault();
      morceauSuivant();
      return;
    }
    const sens = TOUCHES_DE_VOLUME[evenement.key];
    if (!sens) return;
    evenement.preventDefault();
    changer(changerLeVolumeDe(etat, sens));
  });

  bouton.addEventListener(
    'wheel',
    (evenement) => {
      evenement.preventDefault();
      // En mode « lignes » (deltaMode 1), un cran vaut environ 3 lignes.
      const deltaEnPixels = evenement.deltaMode === 1 ? evenement.deltaY * 16 : evenement.deltaY;
      const { paliers, reste } = paliersDeMolette(cumulDeMolette - deltaEnPixels);
      cumulDeMolette = reste;
      if (paliers !== 0) changer(changerLeVolumeDe(etat, paliers));
    },
    { passive: false },
  );

  for (const element of [bouton, credits]) {
    element.addEventListener('pointerenter', survoler);
    element.addEventListener('pointerleave', quitter);
    element.addEventListener('focusin', survoler);
    element.addEventListener('focusout', quitter);
  }

  afficherLEtat();
}
