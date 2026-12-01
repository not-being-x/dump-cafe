import { describe, expect, it } from 'vitest';
import { lignesDeCredit, MORCEAUX } from '../src/scene/musique.js';
import { COMPOSITIONS, EPAISSEUR_DU_CADRE, FORMES_DE_L_ARDOISE, rectangleDeLaBulle } from '../src/scene/disposition.js';
import { flaqueSurLePlateau, formesDeLaLampe, niveauDeLumiere, pixelsDeLaLumiere } from '../src/scene/lumiere.js';
import { genererExterieur, rectanglesDansLOrdre } from '../src/scene/exterieur.js';
import { PALETTE } from '../src/scene/palette.js';
import { largeurDuTexte } from '../src/scene/texte.js';
import { livresSurLEtagere, rectangleDuRebordDuTableau } from '../src/scene/composition.js';

const estEntier = (r) => [r.x, r.y, r.largeur, r.hauteur].every(Number.isInteger);
const estDans = (r, cadre) => r.x >= cadre.x && r.y >= cadre.y && r.x + r.largeur <= cadre.x + cadre.largeur && r.y + r.hauteur <= cadre.y + cadre.hauteur;
const seChevauchent = (a, b) => a.x < b.x + b.largeur && b.x < a.x + a.largeur && a.y < b.y + b.hauteur && b.y < a.y + a.hauteur;
const autour = (r, marge) => ({ x: r.x - marge, y: r.y - marge, largeur: r.largeur + 2 * marge, hauteur: r.hauteur + 2 * marge });

describe.each(Object.values(COMPOSITIONS))('composition $nom', (composition) => {
  const scene = { x: 0, y: 0, ...composition.taille };
  const objet = (id) => composition.objets.find((o) => o.id === id);
  const cadreDeLaFenetre = autour(composition.fenetre, EPAISSEUR_DU_CADRE);
  const ardoise = composition.ardoise;

  it('place tout le décor dans la scène, en pixels entiers et en couleurs de la palette', () => {
    for (const r of composition.decor) {
      expect(estEntier(r)).toBe(true);
      expect(estDans(r, scene)).toBe(true);
      expect(Object.keys(PALETTE)).toContain(r.couleur);
    }
  });

  it('remplit la hauteur de la scène avec le mur puis la table, sans trou', () => {
    const rangees = [...composition.mur, ...composition.table];
    expect(rangees[0].y).toBe(0);
    for (let i = 1; i < rangees.length; i += 1) expect(rangees[i].y).toBe(rangees[i - 1].y + rangees[i - 1].hauteur);
    expect(rangees.at(-1).y + rangees.at(-1).hauteur).toBe(composition.taille.hauteur);
    expect(composition.table[0].y).toBe(composition.yDuPlateau);
  });

  it('garde chaque objet dans la scène, ses formes dans son cadre, sans chevauchement entre objets', () => {
    for (const o of composition.objets) {
      expect(estEntier(o)).toBe(true);
      expect(estDans(o, scene)).toBe(true);
      for (const f of o.formes) expect(estDans(f, { x: 0, y: 0, largeur: o.largeur, hauteur: o.hauteur })).toBe(true);
    }
    const objets = composition.objets;
    for (let i = 0; i < objets.length; i += 1) for (let j = i + 1; j < objets.length; j += 1) expect(seChevauchent(objets[i], objets[j])).toBe(false);
  });

  it('laisse la vue sur la ville : seul le laptop peut passer devant la fenêtre', () => {
    for (const o of composition.objets.filter((o) => o.id !== 'laptop')) expect(seChevauchent(o, cadreDeLaFenetre)).toBe(false);
  });

  it('ne pose aucun objet pile contre le bas du cadre ou de l’appui de la fenêtre', () => {
    const bords = [composition.fenetre.y + composition.fenetre.hauteur + EPAISSEUR_DU_CADRE, composition.appui.y + composition.appui.hauteur];
    for (const o of composition.objets) for (const bord of bords) expect([bord - 1, bord, bord + 1]).not.toContain(o.y);
  });

  it('pose le laptop, la tasse et l’ardoise sur le plateau, l’ardoise entre eux sans contact pile', () => {
    for (const r of [objet('laptop'), objet('tasse'), ardoise]) expect(r.y + r.hauteur).toBe(composition.yDuPlateau);
    expect(ardoise.x).toBeGreaterThanOrEqual(objet('laptop').x + objet('laptop').largeur + 2);
    expect(ardoise.x + ardoise.largeur).toBeLessThanOrEqual(objet('tasse').x - 2);
    for (const f of FORMES_DE_L_ARDOISE) expect(estDans(f, { x: 0, y: 0, largeur: ardoise.largeur, hauteur: ardoise.hauteur })).toBe(true);
  });

  it('place les bulles « fermé pour travaux » dans la scène', () => {
    for (const o of composition.objets) expect(estDans(rectangleDeLaBulle(o, composition), scene)).toBe(true);
  });

  it('place l’interface fine sur des pixels entiers', () => {
    const elements = [composition.minuteur, composition.notesDeLaRadio, composition.creditsDeLaRadio, composition.indicateurDeVolume, composition.craie, composition.vapeur, composition.commandesDeLaRadio, composition.commandesDeLHorloge];
    for (const { x, y } of elements) expect([x, y].every(Number.isInteger)).toBe(true);
  });

  it('place l’interface fine dans la scène : minuteur, volume, notes, crédits, craie, vapeur', () => {
    const point = ({ x, y }) => ({ x, y, largeur: 1, hauteur: 1 });
    for (const element of [composition.minuteur, composition.notesDeLaRadio, composition.creditsDeLaRadio]) expect(estDans(point(element), scene)).toBe(true);
    expect(estDans(composition.indicateurDeVolume, scene)).toBe(true);
    expect(estDans(composition.vapeur, scene)).toBe(true);
    expect(largeurDuTexte('25:00 · pause longue') + 6).toBeLessThanOrEqual(composition.minuteur.largeurMaximaleInterface);
    for (const morceau of MORCEAUX) {
      const { titre, artiste, licence } = lignesDeCredit(morceau);
      for (const ligne of [`${titre} · ${artiste}`, licence]) expect(largeurDuTexte(ligne) + 6).toBeLessThanOrEqual(composition.creditsDeLaRadio.largeurMaximaleInterface);
    }
  });

  it('allume la lampe sans éclairer la vitre, et garde sa lumière dans la scène, loin des bords', () => {
    for (const { x, y } of pixelsDeLaLumiere(composition)) {
      expect(estDans({ x, y, largeur: 1, hauteur: 1 }, cadreDeLaFenetre)).toBe(false);
      expect(x).toBeGreaterThanOrEqual(1);
      expect(x).toBeLessThan(composition.taille.largeur - 1);
    }
    expect(niveauDeLumiere(composition.lampe.x, composition.lampe.ampouleY + 2, composition)).toBeGreaterThan(0.5);
    for (const r of [...formesDeLaLampe(composition), ...flaqueSurLePlateau(composition)]) expect(estDans(r, autour(scene, -1))).toBe(true);
    for (const forme of formesDeLaLampe(composition)) for (const o of composition.objets) expect(seChevauchent(forme, o)).toBe(false);
  });

  it('génère une ville qui reste dans la vitre', () => {
    for (const r of rectanglesDansLOrdre(genererExterieur(undefined, composition.fenetre))) expect(estDans(r, composition.fenetre)).toBe(true);
  });
});

describe('composition portrait', () => {
  it('fait 180 × 320, la scène de bureau tournée en hauteur', () => {
    expect(COMPOSITIONS.portrait.taille).toEqual({ largeur: 180, hauteur: 320 });
    expect(COMPOSITIONS.paysage.taille).toEqual({ largeur: 320, hauteur: 180 });
  });

  it('reprend les mêmes sprites que le bureau', () => {
    for (const o of COMPOSITIONS.portrait.objets) {
      const surLeBureau = COMPOSITIONS.paysage.objets.find((p) => p.id === o.id);
      expect(o.formes).toEqual(surLeBureau.formes);
      expect([o.largeur, o.hauteur]).toEqual([surLeBureau.largeur, surLeBureau.hauteur]);
    }
  });
});

describe.each(Object.values(COMPOSITIONS))('commandes au toucher, composition $nom', (composition) => {
  // Au doigt (le cas le plus large) : chaque bouton a son texte et 6 px de marge de chaque côté, 6 px entre deux boutons.
  const largeurDesBoutons = (textes) => textes.reduce((total, texte) => total + largeurDuTexte(texte) + 12, 0) + 6 * (textes.length - 1);

  it('fait tenir les commandes de la radio et de l’horloge dans la scène', () => {
    expect(largeurDesBoutons(['-', '+', 'suivant', 'crédits'])).toBeLessThanOrEqual(composition.commandesDeLaRadio.largeurMaximaleInterface);
    expect(largeurDesBoutons(['remettre à zéro'])).toBeLessThanOrEqual(composition.commandesDeLHorloge.largeurMaximaleInterface);
    for (const { x, y } of [composition.commandesDeLaRadio, composition.commandesDeLHorloge]) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(composition.taille.hauteur);
    }
  });
});

describe.each(Object.values(COMPOSITIONS))('craie du tableau, composition $nom', (composition) => {
  it('écrit sur l’intérieur du tableau, 2 px de marge, 304 × 192 pixels de craie entiers', () => {
    const tableau = composition.objets.find((o) => o.id === 'tableau');
    const { x, y, largeurCraie, hauteurCraie } = composition.craieDuTableau;
    expect([x, y, largeurCraie, hauteurCraie].every(Number.isInteger)).toBe(true);
    expect([largeurCraie, hauteurCraie]).toEqual([304, 192]);
    expect(x).toBe(tableau.x + 2);
    expect(y).toBe(tableau.y + 2);
    expect(x + largeurCraie / 4).toBe(tableau.x + tableau.largeur - 2);
    expect(y + hauteurCraie / 4).toBe(tableau.y + tableau.hauteur - 2);
  });
});

describe.each(Object.values(COMPOSITIONS))('rebord du tableau, composition $nom', (composition) => {
  const tableau = composition.objets.find((o) => o.id === 'tableau');
  const rebord = rectangleDuRebordDuTableau(tableau);

  it('se pose sous le tableau, dans la scène, loin de la lampe et de la table', () => {
    expect(rebord.y).toBeGreaterThanOrEqual(tableau.y + tableau.hauteur - 1);
    expect(rebord.x).toBeGreaterThanOrEqual(0);
    expect(rebord.x + rebord.largeur).toBeLessThanOrEqual(composition.taille.largeur);
    const { x, abatJourY, abatJourHauteur } = composition.lampe;
    const demiLargeur = 2 + abatJourHauteur;
    const abatJour = { x: x - demiLargeur, y: abatJourY - 1, largeur: 2 * demiLargeur + 1, hauteur: abatJourHauteur + 1 };
    const separesDe2px =
      rebord.x + rebord.largeur + 2 <= abatJour.x ||
      abatJour.x + abatJour.largeur + 2 <= rebord.x ||
      rebord.y + rebord.hauteur + 2 <= abatJour.y;
    expect(separesDe2px).toBe(true);
    expect(rebord.y + rebord.hauteur).toBeLessThanOrEqual(composition.yDuPlateau - 2);
  });
});

describe.each(Object.values(COMPOSITIONS))('livres de l’étagère, composition $nom', (composition) => {
  const { etagere } = composition;
  const livres = livresSurLEtagere(etagere);
  const horloge = composition.objets.find((o) => o.id === 'horloge');
  const minuteur = composition.minuteur;

  it('pose la pile sur la planche, à 2 px au moins de l’horloge et sous le minuteur', () => {
    expect(Math.max(...livres.map((l) => l.y + l.hauteur))).toBe(etagere.y);
    for (const livre of livres) {
      expect(livre.x).toBeGreaterThanOrEqual(horloge.x + horloge.largeur + 2);
      expect(livre.x + livre.largeur).toBeLessThanOrEqual(etagere.x + 88);
      const sousLeMinuteur = livre.y >= minuteur.y + 6;
      const aCoteDuMinuteur = livre.x + livre.largeur <= minuteur.x - 2 || livre.x >= minuteur.x + minuteur.largeurMaximaleInterface / 2;
      expect(sousLeMinuteur || aCoteDuMinuteur).toBe(true);
    }
  });
});

describe.each(Object.values(COMPOSITIONS))('lampe, composition $nom', (composition) => {
  it('dessine tout l’abat-jour et toute la tige, du haut de l’ampoule au socle', () => {
    const { lampe } = composition;
    const formes = formesDeLaLampe(composition);
    const tige = formes.filter((f) => f.couleur === 'encre' && f.largeur === 1);
    expect(tige).toHaveLength(lampe.socleY - (lampe.ampouleY + 2));
    const rangeesDeLAbatJour = new Set(formes.filter((f) => f.couleur === 'bois' && f.y >= lampe.abatJourY && f.hauteur === 1).map((f) => f.y));
    expect(rangeesDeLAbatJour.size).toBe(lampe.abatJourHauteur);
  });
});
