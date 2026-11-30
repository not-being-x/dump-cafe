import { describe, expect, it } from 'vitest';
import {
  NIVEAUX_DE_VOLUME,
  NIVEAU_PAR_DEFAUT,
  baisserLeVolume,
  changerDeStation,
  estAllumee,
  bruitBlanc,
  bruitBrun,
  bruitRose,
  bouclerSansCouture,
  barresDeVolume,
  changerLeVolumeDe,
  paliersDeMolette,
  etatInitialDeLaRadio,
  gainDeLaMusique,
  gainDeLaPluie,
  gainPourNiveau,
  monterLeVolume,
} from '../src/scene/radio.js';
import { creerTirage } from '../src/scene/tirage.js';

describe('état de la radio', () => {
  it('démarre éteinte, même avec un volume retenu (jamais d’autoplay)', () => {
    expect(etatInitialDeLaRadio(4)).toEqual({ station: 'eteinte', volume: 4 });
  });

  it('revient au volume par défaut si le volume retenu est invalide', () => {
    for (const invalide of [undefined, null, 0, 6, 2.5, '3', -1]) {
      expect(etatInitialDeLaRadio(invalide).volume).toBe(NIVEAU_PAR_DEFAUT);
    }
  });

  it('passe d’une station à l’autre au clic : pluie, lofi, pluie + lofi, puis éteinte', () => {
    let etat = etatInitialDeLaRadio(3);
    const stations = [];
    for (let clic = 0; clic < 4; clic += 1) {
      etat = changerDeStation(etat);
      stations.push(etat.station);
    }
    expect(stations).toEqual(['pluie', 'lofi', 'pluie-lofi', 'eteinte']);
    expect(estAllumee({ station: 'lofi', volume: 3 })).toBe(true);
    expect(estAllumee({ station: 'eteinte', volume: 3 })).toBe(false);
  });

  it('borne le volume de 1 à 5', () => {
    let etat = etatInitialDeLaRadio(NIVEAUX_DE_VOLUME);
    etat = monterLeVolume(etat);
    expect(etat.volume).toBe(NIVEAUX_DE_VOLUME);
    for (let i = 0; i < 10; i += 1) etat = baisserLeVolume(etat);
    expect(etat.volume).toBe(1);
  });

  it('ne produit aucun son éteinte, et des gains qui croissent avec le volume', () => {
    expect(gainDeLaPluie({ station: 'eteinte', volume: 5 })).toBe(0);
    expect(gainDeLaMusique({ station: 'eteinte', volume: 5 })).toBe(0);
    for (const gain of [gainDeLaPluie, gainDeLaMusique]) {
      const gains = [1, 2, 3, 4, 5].map((volume) => gain({ station: 'pluie-lofi', volume }));
      gains.slice(1).forEach((valeur, rang) => expect(valeur).toBeGreaterThan(gains[rang]));
    }
    expect(gainPourNiveau(NIVEAUX_DE_VOLUME)).toBeLessThanOrEqual(1);
  });

  it('ne joue que ce que la station demande, sans baisser la pluie quand le lofi joue avec elle', () => {
    expect(gainDeLaMusique({ station: 'pluie', volume: 3 })).toBe(0);
    expect(gainDeLaPluie({ station: 'lofi', volume: 3 })).toBe(0);
    expect(gainDeLaPluie({ station: 'pluie-lofi', volume: 3 })).toBe(gainDeLaPluie({ station: 'pluie', volume: 3 }));
    expect(gainDeLaMusique({ station: 'lofi', volume: 3 })).toBeLessThanOrEqual(1);
  });

});

describe('bruits de la pluie', () => {
  const ecartMoyenEntreVoisins = (echantillons) =>
    echantillons.slice(1).reduce((somme, valeur, rang) => somme + Math.abs(valeur - echantillons[rang]), 0) / (echantillons.length - 1);

  for (const [nom, bruit] of [['blanc', bruitBlanc], ['rose', bruitRose], ['brun', bruitBrun]]) {
    it(`bruit ${nom} : la longueur demandée, entre -1 et 1, identique pour un même tirage`, () => {
      const echantillons = bruit(4000, creerTirage(7));
      expect(echantillons).toHaveLength(4000);
      expect(echantillons.every((v) => v >= -1 && v <= 1)).toBe(true);
      expect(bruit(4000, creerTirage(7))).toEqual(echantillons);
    });
  }

  it('va du plus granuleux au plus lisse : blanc, rose, brun', () => {
    const blanc = ecartMoyenEntreVoisins(bruitBlanc(20000, creerTirage(1)));
    const rose = ecartMoyenEntreVoisins(bruitRose(20000, creerTirage(1)));
    const brun = ecartMoyenEntreVoisins(bruitBrun(20000, creerTirage(1)));
    expect(rose).toBeLessThan(blanc);
    expect(brun).toBeLessThan(rose);
  });
});

describe('bouclerSansCouture', () => {
  it('raccourcit le tampon de la longueur du fondu', () => {
    expect(bouclerSansCouture(bruitBrun(1000, creerTirage(2)), 100)).toHaveLength(900);
  });

  it('raccorde la fin au début : le saut à la reprise de la boucle est aussi petit qu’entre deux voisins', () => {
    const brut = bruitBrun(48000, creerTirage(3));
    const boucle = bouclerSansCouture(brut, 2400);
    const sautALaReprise = Math.abs(boucle[0] - boucle.at(-1));
    const plusGrandSautEntreVoisins = Math.max(...Array.from(boucle.slice(1), (v, rang) => Math.abs(v - boucle[rang])));
    expect(sautALaReprise).toBeLessThanOrEqual(plusGrandSautEntreVoisins);
    expect(sautALaReprise).toBeLessThan(Math.abs(brut[0] - brut.at(-1)));
  });
});

describe('molette et indicateur', () => {
  it('fait un palier par cran de molette et garde le reste', () => {
    expect(paliersDeMolette(120)).toEqual({ paliers: 2, reste: 20 });
    expect(paliersDeMolette(-75)).toEqual({ paliers: -1, reste: -25 });
    expect(paliersDeMolette(30)).toEqual({ paliers: 0, reste: 30 });
  });

  it('additionne les petits mouvements de molette', () => {
    let cumul = 0;
    let total = 0;
    for (let i = 0; i < 10; i += 1) {
      const { paliers, reste } = paliersDeMolette(cumul + 10);
      cumul = reste;
      total += paliers;
    }
    expect(total).toBe(2);
  });

  it('change le volume de plusieurs paliers, toujours borné', () => {
    expect(changerLeVolumeDe({ station: 'pluie', volume: 3 }, 2).volume).toBe(5);
    expect(changerLeVolumeDe({ station: 'pluie', volume: 3 }, 9).volume).toBe(5);
    expect(changerLeVolumeDe({ station: 'pluie', volume: 3 }, -9).volume).toBe(1);
  });

  it('dessine 5 barres de plus en plus hautes, pleines jusqu’au volume', () => {
    const barres = barresDeVolume(3);
    expect(barres).toHaveLength(5);
    barres.slice(1).forEach((barre, rang) => expect(barre.hauteur).toBeGreaterThan(barres[rang].hauteur));
    expect(barres.filter((b) => b.pleine)).toHaveLength(3);
    expect(barres.slice(0, 3).every((b) => b.pleine)).toBe(true);
  });
});
