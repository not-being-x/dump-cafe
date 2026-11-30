import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DELTA_MAXIMAL_EN_SECONDES, borneDelta, demarrerBoucle } from '../src/scripts/scene/boucle.js';

describe('borneDelta', () => {
  it('laisse passer un delta normal', () => {
    expect(borneDelta(1 / 60)).toBeCloseTo(1 / 60);
  });

  it('borne un grand delta, après une image très lente', () => {
    expect(borneDelta(3)).toBe(DELTA_MAXIMAL_EN_SECONDES);
  });

  it('ramène un delta négatif à zéro', () => {
    expect(borneDelta(-0.5)).toBe(0);
  });
});

// Faux navigateur : on fait avancer les images à la main, à l'instant voulu.
function simulerLeNavigateur() {
  const ecouteurs = {};
  let prochaineImage = null;
  const document = {
    hidden: false,
    addEventListener: (type, ecouteur) => { ecouteurs[type] = ecouteur; },
    removeEventListener: (type) => { delete ecouteurs[type]; },
  };
  vi.stubGlobal('document', document);
  vi.stubGlobal('requestAnimationFrame', (rappel) => { prochaineImage = rappel; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { prochaineImage = null; });
  return {
    document,
    image: (instantEnMillisecondes) => {
      const rappel = prochaineImage;
      prochaineImage = null;
      rappel?.(instantEnMillisecondes);
    },
    aUneImagePrevue: () => prochaineImage !== null,
    changerLaVisibilite: (cache) => {
      document.hidden = cache;
      ecouteurs.visibilitychange?.();
    },
    aUnEcouteur: () => 'visibilitychange' in ecouteurs,
  };
}

describe('demarrerBoucle', () => {
  let navigateur;
  beforeEach(() => { navigateur = simulerLeNavigateur(); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('passe le temps écoulé en secondes, à partir de 0 pour la première image', () => {
    const deltas = [];
    demarrerBoucle((delta) => deltas.push(delta));
    navigateur.image(1000);
    navigateur.image(1016);
    navigateur.image(1032);
    expect(deltas[0]).toBe(0);
    expect(deltas[1]).toBeCloseTo(0.016);
    expect(deltas[2]).toBeCloseTo(0.016);
  });

  it('se suspend quand l’onglet est caché et reprend sans saut', () => {
    const deltas = [];
    demarrerBoucle((delta) => deltas.push(delta));
    navigateur.image(1000);
    navigateur.image(1016);
    navigateur.changerLaVisibilite(true);
    expect(navigateur.aUneImagePrevue()).toBe(false);
    navigateur.changerLaVisibilite(false);
    navigateur.image(60000);
    navigateur.image(60016);
    expect(deltas.slice(2)).toEqual([0, expect.closeTo(0.016)]);
  });

  it('ne démarre pas si l’onglet est déjà caché', () => {
    navigateur.document.hidden = true;
    demarrerBoucle(() => {});
    expect(navigateur.aUneImagePrevue()).toBe(false);
  });

  it('s’arrête pour de bon et retire son écouteur', () => {
    const arreter = demarrerBoucle(() => {});
    arreter();
    expect(navigateur.aUneImagePrevue()).toBe(false);
    expect(navigateur.aUnEcouteur()).toBe(false);
  });
});
