import { describe, expect, it } from 'vitest';
import {
  AIGUILLES_DE_L_HORLOGE,
  ARDOISE_DU_COMPTOIR,
  BULLE_DU_LOGO_GITHUB,
  CRAIE_DE_L_ARDOISE,
  LIEN_GITHUB,
  LOGO_GITHUB,
  APPUI_DE_FENETRE,
  BANDES_DU_PROLONGEMENT,
  COULEUR_DU_MUR,
  DECOR,
  EPAISSEUR_DU_CADRE,
  MUR,
  TABLE,
  FENETRE,
  HAUTEUR_SCENE,
  LARGEUR_SCENE,
  OBJETS,
  INDICATEUR_DE_VOLUME,
  CREDITS_DE_LA_RADIO,
  NOTES_DE_LA_RADIO,
  MINUTEUR_DE_L_HORLOGE,
  alignementDeLaBulle,
  degradeDuProlongement,
  insetDeLaVitre,
  rectangleDeLaBulle,
} from '../src/scene/disposition.js';
import { readFileSync } from 'node:fs';
import { PALETTE } from '../src/scene/palette.js';
import { largeurDuTexte } from '../src/scene/texte.js';

const estEntier = (r) => [r.x, r.y, r.largeur, r.hauteur].every(Number.isInteger);
const estDans = (r, cadre) =>
  r.x >= cadre.x && r.y >= cadre.y && r.x + r.largeur <= cadre.x + cadre.largeur && r.y + r.hauteur <= cadre.y + cadre.hauteur;
const seChevauchent = (a, b) =>
  a.x < b.x + b.largeur && b.x < a.x + a.largeur && a.y < b.y + b.hauteur && b.y < a.y + a.hauteur;

const SCENE = { x: 0, y: 0, largeur: LARGEUR_SCENE, hauteur: HAUTEUR_SCENE };

describe('disposition bureau', () => {
  it('place le décor en pixels entiers, dans la scène, avec les couleurs de la palette', () => {
    for (const forme of DECOR) {
      expect(estEntier(forme)).toBe(true);
      expect(estDans(forme, SCENE)).toBe(true);
      expect(PALETTE).toHaveProperty([forme.couleur]);
    }
  });

  it('a les cinq objets de la vision, chacun avec un libellé', () => {
    expect(OBJETS.map((objet) => objet.id)).toEqual(['radio', 'horloge', 'tableau', 'laptop', 'tasse']);
    for (const objet of OBJETS) expect(objet.libelle).toBeTruthy();
  });

  it('garde chaque objet dans la scène, ses formes dans son cadre, hors de la vitre (sauf le laptop)', () => {
    for (const objet of OBJETS) {
      expect(estEntier(objet)).toBe(true);
      expect(estDans(objet, SCENE)).toBe(true);
      if (objet.id !== 'laptop') expect(seChevauchent(objet, FENETRE)).toBe(false);
      const cadre = { x: 0, y: 0, largeur: objet.largeur, hauteur: objet.hauteur };
      for (const forme of objet.formes) {
        expect(estEntier(forme)).toBe(true);
        expect(estDans(forme, cadre)).toBe(true);
        expect(PALETTE).toHaveProperty([forme.couleur]);
      }
    }
  });

  it('ne superpose pas deux objets', () => {
    OBJETS.forEach((a, i) => OBJETS.slice(i + 1).forEach((b) => expect(seChevauchent(a, b)).toBe(false)));
  });

  it('découpe le paysage à la vitre', () => {
    expect(insetDeLaVitre()).toBe('inset(15px 120px 80px 40px)');
  });

  it('colle la bulle au bord gauche, ou au bord droit près du bord de la scène', () => {
    expect(alignementDeLaBulle({ x: 96 })).toBe('gauche');
    expect(alignementDeLaBulle({ x: 276 })).toBe('droite');
  });

  it('garde la bulle de chaque objet dans la scène, en pixels entiers', () => {
    for (const objet of OBJETS) {
      const bulle = rectangleDeLaBulle(objet);
      expect(estEntier(bulle)).toBe(true);
      expect(estDans(bulle, SCENE)).toBe(true);
    }
  });
});

describe('prolongement du décor autour de la scène', () => {
  const rangees = [...MUR, ...TABLE];

  it('couvre la scène de 0 à 180 en rangées contiguës : le mur, puis la table', () => {
    expect(rangees[0].y).toBe(0);
    rangees.slice(1).forEach((r, i) => expect(r.y).toBe(rangees[i].y + rangees[i].hauteur));
    expect(rangees.at(-1).y + rangees.at(-1).hauteur).toBe(HAUTEUR_SCENE);
    expect(TABLE[0]).toMatchObject({ y: 138, couleur: 'vieux-rose' });
  });

  it('laisse le mur dans la pénombre, assombrit le plafond vers le haut et plonge le bas de la table dans l’ombre', () => {
    expect(COULEUR_DU_MUR).toBe('ardoise');
    expect(MUR[0].couleur).toBe('encre');
    expect(MUR.at(-1).couleur).toBe(COULEUR_DU_MUR);
    expect(TABLE.at(-1).couleur).toBe('encre');
  });

  it('reprend exactement les rangées du mur et de la table, regroupées', () => {
    const couleurAuY = (bandes, y) => bandes.filter((b) => b.y <= y).at(-1).couleur;
    for (let y = 0; y < HAUTEUR_SCENE; y += 1) {
      expect(couleurAuY(BANDES_DU_PROLONGEMENT, y)).toBe(couleurAuY(rangees, y));
    }
    BANDES_DU_PROLONGEMENT.slice(1).forEach((b, i) => expect(b.couleur).not.toBe(BANDES_DU_PROLONGEMENT[i].couleur));
  });

  it('a le même mur en JS et en SCSS', () => {
    const scss = readFileSync(new URL('../src/styles/_palette.scss', import.meta.url), 'utf8');
    expect(scss).toMatch(new RegExp(`^\\$mur: \\$${COULEUR_DU_MUR};`, 'm'));
  });

  it('produit un dégradé à arrêts nets, aligné sur la scène, de l’encre du plafond à l’encre du sol', () => {
    const degrade = degradeDuProlongement();
    expect(degrade).toMatch(/^linear-gradient\(to bottom, /);
    expect(degrade).toContain(`${PALETTE.encre} 0%`);
    expect(degrade).toContain(`${PALETTE.ardoise} calc(var(--decalage-y) + var(--echelle) * 138px)`);
    expect(degrade).toContain(`${PALETTE['vieux-rose']} calc(var(--decalage-y) + var(--echelle) * 138px)`);
    expect(degrade).toContain(`${PALETTE.encre} 100%`);
  });
});

describe('côté droit et plante', () => {
  const objet = (id) => OBJETS.find((o) => o.id === id);

  it('éteint le cadran de l’horloge et le corps de la radio, bord gauche réchauffé côté lampe', () => {
    expect(objet('horloge').formes.some((f) => f.couleur === 'creme')).toBe(false);
    expect(objet('radio').formes[0].couleur).not.toBe('rouge');
    for (const id of ['radio', 'horloge']) {
      const bordGauche = objet(id).formes.find((f) => f.x === 0 && f.largeur <= 2);
      expect(['rouge', 'orange']).toContain(bordGauche.couleur);
    }
  });

  it('plonge la droite du tableau dans l’ombre', () => {
    const tableau = objet('tableau');
    const ombre = tableau.formes.find((f) => f.couleur === 'ardoise' && f.x + f.largeur === tableau.largeur);
    expect(ombre).toBeDefined();
  });

  it('dessine une plante sans tige rectangulaire large, entre la vitre et le bord gauche', () => {
    const plante = DECOR.filter((f) => ['mousse', 'sauge', 'herbe'].includes(f.couleur));
    expect(plante.length).toBeGreaterThan(50);
    for (const f of plante) {
      expect(f.x).toBeGreaterThanOrEqual(2);
      expect(f.x + f.largeur).toBeLessThanOrEqual(FENETRE.x - EPAISSEUR_DU_CADRE);
      if (f.hauteur > 1) expect(f.largeur).toBe(1);
    }
  });
});

describe('laptop', () => {
  const laptop = OBJETS.find((o) => o.id === 'laptop');
  const dalle = laptop.formes.find((f) => f.couleur === 'bleu-acier');

  it('a une dalle aux proportions d’un vrai écran (proche du 16:10)', () => {
    const rapport = dalle.largeur / dalle.hauteur;
    expect(rapport).toBeGreaterThan(1.4);
    expect(rapport).toBeLessThan(1.8);
  });

  it('est plus haut que large de moitié et posé sur le plateau', () => {
    expect(laptop.hauteur / laptop.largeur).toBeGreaterThan(0.7);
    expect(laptop.y + laptop.hauteur).toBe(TABLE[0].y);
  });
});

describe('finitions : pas de contact pile, reflets, ombre du tableau', () => {
  const objet = (id) => OBJETS.find((o) => o.id === id);
  const basDeLaVitre = FENETRE.y + FENETRE.hauteur;

  it('fait passer le laptop franchement devant le bas de la vitre (au moins 3 px)', () => {
    expect(basDeLaVitre - objet('laptop').y).toBeGreaterThanOrEqual(3);
  });

  it('ne pose aucun objet pile contre le bas du cadre ou de l’appui de la fenêtre', () => {
    const bordsHorizontaux = [basDeLaVitre + EPAISSEUR_DU_CADRE, APPUI_DE_FENETRE.y + APPUI_DE_FENETRE.hauteur];
    for (const o of OBJETS) {
      for (const bord of bordsHorizontaux) expect([bord - 1, bord, bord + 1]).not.toContain(o.y);
    }
  });

  it('éclaire la tasse en orange du côté de la lampe (moitié droite)', () => {
    const tasse = objet('tasse');
    expect(tasse.formes.some((f) => f.couleur === 'orange' && f.x >= tasse.largeur / 2)).toBe(true);
  });

  it('assombrit le tableau en diagonale : coin haut-droit dans l’ombre, coin bas-gauche éclairé, craie à la lumière', () => {
    const tableau = objet('tableau');
    const ombre = tableau.formes.filter((f) => f.couleur === 'ardoise');
    const couvre = (x, y, avecMotif) =>
      ombre.some((f) => (avecMotif || !f.motif) && x >= f.x && x < f.x + f.largeur && y >= f.y && y < f.y + f.hauteur);
    expect(couvre(tableau.largeur - 1, 0, false)).toBe(true);
    expect(couvre(0, tableau.hauteur - 1, true)).toBe(false);
    expect(ombre.some((f) => f.hauteur === tableau.hauteur)).toBe(false);
    for (const craie of tableau.formes.filter((f) => f.couleur === 'sauge')) {
      expect(couvre(craie.x + craie.largeur - 1, craie.y, true)).toBe(false);
    }
  });

});

describe('radio active', () => {
  const radio = OBJETS.find((o) => o.id === 'radio');

  it('est active avec l’horloge, les autres restent en travaux', () => {
    expect(radio.etat).toBe('actif');
    expect(OBJETS.filter((o) => o.etat === 'actif').map((o) => o.id)).toEqual(['radio', 'horloge', 'tasse']);
  });

  it('a un voyant repérable par sa classe, éteint par défaut', () => {
    const voyant = radio.formes.find((f) => f.classe === 'radio__voyant');
    expect(voyant).toBeDefined();
    expect(voyant.couleur).toBe('prune');
  });

  it('place l’indicateur de volume entre la radio et l’horloge, sans les toucher', () => {
    const horloge = OBJETS.find((o) => o.id === 'horloge');
    expect(estDans(INDICATEUR_DE_VOLUME, SCENE)).toBe(true);
    expect(INDICATEUR_DE_VOLUME.x).toBeGreaterThanOrEqual(radio.x + radio.largeur + 2);
    expect(INDICATEUR_DE_VOLUME.x + INDICATEUR_DE_VOLUME.largeur).toBeLessThanOrEqual(horloge.x - 2);
  });

  it('fait partir les notes au-dessus de la radio et place les crédits dans la scène, sous l’étagère', () => {
    expect(NOTES_DE_LA_RADIO.y).toBeLessThan(radio.y);
    expect(NOTES_DE_LA_RADIO.x).toBeGreaterThanOrEqual(radio.x);
    expect(CREDITS_DE_LA_RADIO.x).toBeGreaterThanOrEqual(0);
    expect(CREDITS_DE_LA_RADIO.y).toBeGreaterThan(radio.y + radio.hauteur);
  });

});

describe('horloge Pomodoro', () => {
  const horloge = OBJETS.find((o) => o.id === 'horloge');
  const cadran = { x: 2, y: 2, largeur: 16, hauteur: 16 };

  it('a 8 positions d’aiguille, toutes dans le cadran', () => {
    expect(AIGUILLES_DE_L_HORLOGE).toHaveLength(8);
    for (const aiguille of AIGUILLES_DE_L_HORLOGE) for (const r of aiguille) expect(estDans(r, cadran)).toBe(true);
  });

  it('place le minuteur au-dessus de l’horloge, sous le plafond, et le texte le plus long tient dans la scène', () => {
    expect(MINUTEUR_DE_L_HORLOGE.y).toBeGreaterThanOrEqual(10);
    expect(MINUTEUR_DE_L_HORLOGE.y + 6).toBeLessThanOrEqual(horloge.y - 2);
    expect(largeurDuTexte('25:00 · pause longue') + 6).toBeLessThan(MINUTEUR_DE_L_HORLOGE.largeurMaximaleInterface);
    expect(MINUTEUR_DE_L_HORLOGE.x + MINUTEUR_DE_L_HORLOGE.largeurMaximaleInterface / 2).toBeLessThanOrEqual(LARGEUR_SCENE - 2);
  });
});

describe('petits bonus', () => {
  const laptop = OBJETS.find((o) => o.id === 'laptop');
  const tasse = OBJETS.find((o) => o.id === 'tasse');
  const plante = { x: 0, y: 75, largeur: 40, hauteur: 63 };

  it('accroche le logo GitHub sur le mur à gauche de la fenêtre, loin de la plante, et pointe vers un profil GitHub', () => {
    expect(estDans(LOGO_GITHUB, SCENE)).toBe(true);
    expect(LOGO_GITHUB.x + LOGO_GITHUB.largeur).toBeLessThanOrEqual(FENETRE.x - EPAISSEUR_DU_CADRE - 2);
    expect(seChevauchent(LOGO_GITHUB, plante)).toBe(false);
    expect(LOGO_GITHUB.y).toBeGreaterThanOrEqual(10);
    for (const f of LOGO_GITHUB.formes) {
      expect(estEntier(f)).toBe(true);
      expect(estDans({ ...f, x: f.x + LOGO_GITHUB.x, y: f.y + LOGO_GITHUB.y }, LOGO_GITHUB)).toBe(true);
      expect(Object.keys(PALETTE)).toContain(f.couleur);
    }
    expect(LIEN_GITHUB).toMatch(/^https:\/\/github\.com\/[\w-]+$/);
  });

  it('place la bulle « github » dans la scène, assez large pour son texte', () => {
    expect(estDans(BULLE_DU_LOGO_GITHUB, SCENE)).toBe(true);
    expect(largeurDuTexte('github') + 4).toBeLessThanOrEqual(BULLE_DU_LOGO_GITHUB.largeur);
  });

  it('pose l’ardoise sur le plateau entre le laptop et la tasse, sans contact pile', () => {
    expect(ARDOISE_DU_COMPTOIR.y + ARDOISE_DU_COMPTOIR.hauteur).toBe(TABLE[0].y);
    expect(ARDOISE_DU_COMPTOIR.x).toBeGreaterThanOrEqual(laptop.x + laptop.largeur + 2);
    expect(ARDOISE_DU_COMPTOIR.x + ARDOISE_DU_COMPTOIR.largeur).toBeLessThanOrEqual(tasse.x - 2);
  });

  it('écrit « cafés » et un total court sur l’ardoise', () => {
    for (const texte of ['cafés', '9\u00a0999', '999\u00a0k']) {
      expect(largeurDuTexte(texte) + 6).toBeLessThanOrEqual(CRAIE_DE_L_ARDOISE.largeurInterface);
    }
    expect(2 * 10).toBeLessThanOrEqual(CRAIE_DE_L_ARDOISE.hauteurInterface);
  });
});
