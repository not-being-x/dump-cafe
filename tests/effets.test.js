import { describe, expect, it } from 'vitest';
import { FENETRE } from '../src/scene/disposition.js';
import { REGLAGES_DES_GOUTTES, allongementDeLaGoutte, avancerVitre, creerVitre, reglagesDesGouttes } from '../src/scene/effets/gouttes.js';
import {
  AMPLITUDE_DE_LA_PAGE,
  AMPLITUDE_DU_SCINTILLEMENT_DE_L_ECRAN,
  AMPLITUDE_DU_VACILLEMENT,
  changementDePage,
  FORCE_DE_L_AURA_DE_LA_LAMPE,
  LUEUR_DE_L_ECRAN,
  respirationDuHalo,
  scintillementDeLEcran,
  vacillementDeLaLampe,
} from '../src/scene/effets/lumiere-vivante.js';
import {
  REGLAGES_DE_LA_VILLE,
  avancerVille,
  creerVilleVivante,
  eclairEnCours,
  intensiteDeLEclair,
  lampadaireAllume,
  prochainEclair,
} from '../src/scene/effets/ville.js';
import { creerTirage } from '../src/scene/tirage.js';

const estDansLaVitre = (g) =>
  g.x - g.rayon >= FENETRE.x - 0.01 && g.x + g.rayon <= FENETRE.x + FENETRE.largeur + 0.01 && g.y - g.rayon < FENETRE.y + FENETRE.hauteur;

function simuler(secondes, reglages = REGLAGES_DES_GOUTTES, graine = 3) {
  const tirage = creerTirage(graine);
  const etat = creerVitre(tirage, { reglages });
  const historique = [];
  for (let pas = 0; pas < secondes * 30; pas += 1) {
    avancerVitre(etat, 1 / 30, { tirage, reglages });
    historique.push(etat.gouttes.map((g) => ({ ...g })));
  }
  return { etat, historique };
}

describe('gouttes sur la vitre', () => {
  it('reste sous le maximum de gouttes, toutes dans la vitre', () => {
    const { historique } = simuler(60);
    for (const gouttes of historique) {
      expect(gouttes.length).toBeLessThanOrEqual(REGLAGES_DES_GOUTTES.maximum);
      for (const g of gouttes) expect(estDansLaVitre(g)).toBe(true);
    }
  });

  it('fait grossir une goutte immobile jusqu’au décrochage, puis la fait glisser vers le bas', () => {
    const tirage = creerTirage(1);
    const etat = { gouttes: [{ x: 100, y: 30, rayon: REGLAGES_DES_GOUTTES.rayonDeDecrochage - 0.1, croissance: 0.5, glisse: false, vitesse: 0, phase: 0 }], naissancesEnAttente: -1e9 };
    avancerVitre(etat, 0.5, { tirage });
    const goutte = etat.gouttes[0];
    expect(goutte.glisse).toBe(true);
    const yAvant = goutte.y;
    avancerVitre(etat, 0.2, { tirage });
    expect(etat.gouttes[0].y).toBeGreaterThan(yAvant);
  });

  it('fusionne deux gouttes qui se touchent, en conservant la surface', () => {
    const etat = {
      gouttes: [
        { x: 100, y: 50, rayon: 1, croissance: 0, glisse: false, vitesse: 0, phase: 0 },
        { x: 101, y: 50.5, rayon: 1, croissance: 0, glisse: false, vitesse: 0, phase: 0 },
      ],
      naissancesEnAttente: -1e9,
    };
    avancerVitre(etat, 0, { tirage: creerTirage(2) });
    expect(etat.gouttes).toHaveLength(1);
    expect(etat.gouttes[0].rayon).toBeCloseTo(Math.SQRT2);
  });

  it('garde des gouttes petites : aucune ne dépasse le rayon maximal, même après une fusion', () => {
    for (const gouttes of simuler(60).historique) {
      for (const g of gouttes) expect(g.rayon).toBeLessThanOrEqual(REGLAGES_DES_GOUTTES.rayonMaximal + 1e-9);
    }
    const etat = {
      gouttes: [
        { x: 100, y: 50, rayon: 2.2, croissance: 0, glisse: false, vitesse: 0, phase: 0 },
        { x: 101, y: 50, rayon: 2.2, croissance: 0, glisse: false, vitesse: 0, phase: 0 },
      ],
      naissancesEnAttente: -1e9,
    };
    avancerVitre(etat, 0, { tirage: creerTirage(9) });
    expect(etat.gouttes[0].rayon).toBe(REGLAGES_DES_GOUTTES.rayonMaximal);
  });

  it('étire une goutte qui coule, d’autant plus qu’elle va vite, sans limite dépassée', () => {
    expect(allongementDeLaGoutte({ glisse: false, vitesse: 0 })).toBe(0);
    const lente = allongementDeLaGoutte({ glisse: true, vitesse: 15 });
    const rapide = allongementDeLaGoutte({ glisse: true, vitesse: 35 });
    expect(lente).toBeGreaterThan(0);
    expect(rapide).toBeGreaterThan(lente);
    expect(allongementDeLaGoutte({ glisse: true, vitesse: 1000 })).toBeLessThanOrEqual(2.5);
  });

  it('donne la même simulation pour la même graine', () => {
    expect(simuler(5, REGLAGES_DES_GOUTTES, 8).etat).toEqual(simuler(5, REGLAGES_DES_GOUTTES, 8).etat);
  });

  it('a moins de gouttes et plus lentes en mouvement réduit', () => {
    const reduits = reglagesDesGouttes(true);
    expect(reduits.maximum).toBeLessThan(REGLAGES_DES_GOUTTES.maximum);
    expect(reduits.vitesseDeGlissementEnPixelsParSeconde[1]).toBeLessThan(REGLAGES_DES_GOUTTES.vitesseDeGlissementEnPixelsParSeconde[1]);
    const { historique } = simuler(60, reduits);
    for (const gouttes of historique) expect(gouttes.length).toBeLessThanOrEqual(reduits.maximum);
  });
});

describe('ville vivante', () => {
  it('change rarement les fenêtres, jamais plus de deux à la fois', () => {
    const tirage = creerTirage(4);
    const etat = creerVilleVivante(40, Array(40).fill(false), tirage);
    let precedentes = [...etat.allumees];
    let changements = 0;
    for (let t = 0; t <= 120; t += 0.1) {
      avancerVille(etat, t, tirage);
      const differences = etat.allumees.filter((v, i) => v !== precedentes[i]).length;
      expect(differences).toBeLessThanOrEqual(2);
      if (differences > 0) changements += 1;
      precedentes = [...etat.allumees];
    }
    expect(changements).toBeGreaterThan(5);
    expect(changements).toBeLessThan(40);
  });

  it('espace les éclairs de 2 à 5 minutes', () => {
    const tirage = creerTirage(5);
    for (let i = 0; i < 50; i += 1) {
      const ecart = prochainEclair(tirage, 1000) - 1000;
      expect(ecart).toBeGreaterThanOrEqual(120);
      expect(ecart).toBeLessThanOrEqual(300);
    }
  });

  it('fait un éclair doux : il monte, redescend avant 300 ms, et reste plafonné', () => {
    const valeurs = Array.from({ length: 40 }, (_, i) => intensiteDeLEclair(i / 100));
    expect(Math.max(...valeurs)).toBeLessThanOrEqual(REGLAGES_DE_LA_VILLE.intensiteMaximaleDeLEclair);
    expect(intensiteDeLEclair(0.05)).toBeGreaterThan(0.5 * REGLAGES_DE_LA_VILLE.intensiteMaximaleDeLEclair);
    expect(intensiteDeLEclair(0.3)).toBe(0);
    expect(intensiteDeLEclair(-0.1)).toBe(0);
  });

  it('ne fait ni éclair ni grésillement en mouvement réduit', () => {
    const tirage = creerTirage(6);
    const etat = creerVilleVivante(10, [], tirage, { mouvementReduit: true });
    for (let t = 0; t < 1000; t += 0.5) {
      avancerVille(etat, t, tirage);
      expect(eclairEnCours(etat, t)).toBe(0);
      expect(lampadaireAllume(etat, t)).toBe(true);
    }
  });

  it('fait grésiller le lampadaire par moments seulement', () => {
    const etat = creerVilleVivante(0, [], creerTirage(7));
    const { debut, duree } = etat.gresillement;
    expect(lampadaireAllume(etat, debut - 1)).toBe(true);
    const pendant = Array.from({ length: 20 }, (_, i) => lampadaireAllume(etat, debut + (duree * i) / 20));
    expect(pendant).toContain(false);
    expect(pendant).toContain(true);
  });
});

describe('lumière vivante', () => {
  it('fait vaciller la lampe dans ±4 %, et pas du tout en mouvement réduit', () => {
    for (let t = 0; t < 60; t += 0.07) {
      expect(Math.abs(vacillementDeLaLampe(t) - 1)).toBeLessThanOrEqual(AMPLITUDE_DU_VACILLEMENT + 1e-9);
      expect(vacillementDeLaLampe(t, true)).toBe(1);
      expect(respirationDuHalo(t, true)).toBe(1);
      expect(scintillementDeLEcran(t, true)).toBe(1);
    }
  });

  it('varie vraiment dans le temps', () => {
    const valeurs = new Set(Array.from({ length: 30 }, (_, i) => vacillementDeLaLampe(i * 0.3).toFixed(4)));
    expect(valeurs.size).toBeGreaterThan(20);
  });
});

describe('lueur de l’écran', () => {
  it('change parfois de page : une montée douce, bornée, puis le retour à 1', () => {
    const valeurs = Array.from({ length: 6000 }, (_, rang) => changementDePage(rang * 0.05));
    expect(Math.min(...valeurs)).toBe(1);
    expect(Math.max(...valeurs)).toBeGreaterThan(1);
    expect(Math.max(...valeurs)).toBeLessThanOrEqual(1 + AMPLITUDE_DE_LA_PAGE);
    expect(changementDePage(123.4)).toBe(changementDePage(123.4));
  });

  it('reste constante en mouvement réduit', () => {
    for (let t = 0; t < 300; t += 0.37) expect(changementDePage(t, true)).toBe(1);
  });

  it('reste moins vive que l’aura de la lampe, même au plus fort', () => {
    const auPlusFort = (LUEUR_DE_L_ECRAN.halo + LUEUR_DE_L_ECRAN.flaque + LUEUR_DE_L_ECRAN.reflet)
      * (1 + AMPLITUDE_DU_SCINTILLEMENT_DE_L_ECRAN) * (1 + AMPLITUDE_DE_LA_PAGE);
    expect(auPlusFort).toBeLessThan(FORCE_DE_L_AURA_DE_LA_LAMPE);
  });
});
