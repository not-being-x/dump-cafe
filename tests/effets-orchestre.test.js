import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demarrerLesEffets } from '../src/scripts/effets/effets.js';

// Faux navigateur minimal : une préférence de mouvement et des images qu'on avance à la main.
function simulerLeNavigateur({ mouvementReduit = false } = {}) {
  let prochaineImage = null;
  vi.stubGlobal('window', { matchMedia: () => ({ matches: mouvementReduit, addEventListener: () => {}, removeEventListener: () => {} }) });
  vi.stubGlobal('document', { hidden: false, addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal('requestAnimationFrame', (rappel) => { prochaineImage = rappel; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { prochaineImage = null; });
  vi.spyOn(console, 'info').mockImplementation(() => {});
  return {
    image: (instant) => {
      const rappel = prochaineImage;
      prochaineImage = null;
      rappel?.(instant);
    },
  };
}

describe('demarrerLesEffets', () => {
  let navigateur;
  beforeEach(() => { navigateur = simulerLeNavigateur(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('retombe sur le repli d’un effet qui échoue, sans empêcher les autres', () => {
    const repliDeLaVitre = vi.fn();
    const imagesDeLaVapeur = [];
    demarrerLesEffets([
      { nom: 'vitre', creer: () => { throw new Error('WebGL indisponible'); }, repli: repliDeLaVitre },
      { nom: 'vapeur', creer: () => ({ image: (contexte) => imagesDeLaVapeur.push(contexte) }), repli: vi.fn() },
    ]);
    expect(repliDeLaVitre).toHaveBeenCalledOnce();
    navigateur.image(1000);
    navigateur.image(1016);
    expect(imagesDeLaVapeur).toHaveLength(2);
    expect(imagesDeLaVapeur[1].temps).toBeCloseTo(0.016);
  });

  it('signale la réussite d’un effet, et partage l’éclair d’un effet avec les autres à l’image suivante', () => {
    const reussite = vi.fn();
    const eclairsVus = [];
    demarrerLesEffets([
      { nom: 'vitre', creer: () => ({ image: () => ({ eclair: 0.4 }) }), reussite, repli: vi.fn() },
      { nom: 'lueurs', creer: () => ({ image: ({ eclair }) => eclairsVus.push(eclair) }), repli: vi.fn() },
    ]);
    expect(reussite).toHaveBeenCalledOnce();
    navigateur.image(0);
    navigateur.image(16);
    expect(eclairsVus).toEqual([0, 0.4]);
  });

  it('ne démarre aucune boucle si tous les effets échouent', () => {
    const arreter = demarrerLesEffets([{ nom: 'vitre', creer: () => { throw new Error('non'); }, repli: vi.fn() }]);
    expect(typeof arreter).toBe('function');
  });

  it('transmet la préférence de mouvement réduit à la création', () => {
    vi.unstubAllGlobals();
    simulerLeNavigateur({ mouvementReduit: true });
    const creer = vi.fn(() => ({ image: () => {} }));
    demarrerLesEffets([{ nom: 'vapeur', creer, repli: vi.fn() }]);
    expect(creer.mock.calls[0][0].mouvementReduit).toBe(true);
  });
});

describe('demarrerLesEffets en cours de route', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('retombe sur le repli d’un effet qui lève une erreur pendant une image, les autres continuent', () => {
    const navigateur = simulerLeNavigateur();
    const repli = vi.fn();
    let imagesDeLaVapeur = 0;
    demarrerLesEffets([
      { nom: 'vitre', creer: () => ({ image: () => { throw new Error('boum'); } }), repli },
      { nom: 'vapeur', creer: () => ({ image: () => { imagesDeLaVapeur += 1; } }), repli: vi.fn() },
    ]);
    navigateur.image(0);
    navigateur.image(16);
    expect(repli).toHaveBeenCalledOnce();
    expect(imagesDeLaVapeur).toBe(2);
  });

  it('retombe sur le repli quand le contexte WebGL est perdu', () => {
    const navigateur = simulerLeNavigateur();
    const ecouteurs = {};
    const canvas = { addEventListener: (nom, rappel) => { ecouteurs[nom] = rappel; } };
    const repli = vi.fn();
    const image = vi.fn();
    demarrerLesEffets([{ nom: 'vitre', creer: () => ({ gl: { canvas, getExtension: () => null }, image }), repli }]);
    navigateur.image(0);
    ecouteurs.webglcontextlost();
    navigateur.image(16);
    expect(repli).toHaveBeenCalledOnce();
    expect(image).toHaveBeenCalledOnce();
  });
});

describe('demarrerLesEffets, arrêt et relance', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it('transmet les options (la composition) à chaque effet', () => {
    simulerLeNavigateur();
    const creer = vi.fn(() => ({ image: () => {} }));
    demarrerLesEffets([{ nom: 'vapeur', creer, repli: vi.fn() }], { composition: { nom: 'portrait' } });
    expect(creer.mock.calls[0][0].composition.nom).toBe('portrait');
  });

  it('arrête la boucle et chaque effet', () => {
    const navigateur = simulerLeNavigateur();
    const arreterLaVapeur = vi.fn();
    const image = vi.fn();
    const arreter = demarrerLesEffets([{ nom: 'vapeur', creer: () => ({ image, arreter: arreterLaVapeur }), repli: vi.fn() }]);
    navigateur.image(0);
    arreter();
    navigateur.image(16);
    expect(arreterLaVapeur).toHaveBeenCalledOnce();
    expect(image).toHaveBeenCalledOnce();
  });
});
