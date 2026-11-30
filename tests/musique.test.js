import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CREDITS_DE_LA_RADIO } from '../src/scene/disposition.js';
import {
  MORCEAUX,
  STATIONS,
  creerFileDeLecture,
  jouePluie,
  joueMusique,
  lignesDeCredit,
  morceauEnCours,
  morceauSuivant,
  stationSuivante,
} from '../src/scene/musique.js';
import { largeurDuTexte } from '../src/scene/texte.js';
import { creerTirage } from '../src/scene/tirage.js';

const credits = readFileSync(new URL('../docs/credits.md', import.meta.url), 'utf8');

describe('morceaux de la radio et leurs licences (décision 0009)', () => {
  it('a 15 morceaux, chacun en CC BY 4.0 ou en CC0, avec titre, artiste, source et lien de licence', () => {
    expect(MORCEAUX).toHaveLength(15);
    for (const morceau of MORCEAUX) {
      expect(['CC BY 4.0', 'CC0']).toContain(morceau.licence);
      expect(morceau.titre).toBeTruthy();
      expect(morceau.artiste).toBeTruthy();
      expect(morceau.source).toMatch(/^https:\/\//);
      expect(morceau.lienDeLicence).toMatch(/^https:\/\/creativecommons\.org\//);
    }
  });

  it('a pour chaque morceau un fichier présent et une ligne dans docs/credits.md (jamais d’ajout sans crédit)', () => {
    for (const morceau of MORCEAUX) {
      expect(existsSync(new URL(`../public${morceau.fichier}`, import.meta.url))).toBe(true);
      expect(credits).toContain(`public${morceau.fichier}`);
    }
  });

  it('tient chaque ligne de crédit dans la scène, en interface fine', () => {
    const lignes = MORCEAUX.flatMap((morceau) => [lignesDeCredit(morceau).oeuvre, lignesDeCredit(morceau).licence]);
    lignes.push('pluie : InspectorJ · Freesound · CC BY 4.0 · modifié', 'station : pluie + lofi');
    const margeInterieure = 6;
    for (const ligne of lignes) expect(largeurDuTexte(ligne) + margeInterieure).toBeLessThanOrEqual(CREDITS_DE_LA_RADIO.largeurMaximaleInterface);
  });

  it('signale la conversion dans le crédit', () => {
    expect(lignesDeCredit(MORCEAUX[0])).toEqual({
      titre: 'Crescent Moon', artiste: 'Purrple Cat', oeuvre: 'Crescent Moon · Purrple Cat', licence: 'CC BY 4.0 · converti',
    });
  });

  it('relie l’artiste à son site quand sa notice le demande (Marcelo Fernández)', () => {
    const coffeeJazz = MORCEAUX.find((m) => m.titre === 'Coffee Jazz Lofi');
    expect(coffeeJazz.lienDeLArtiste).toBe('http://www.marcelofernandezmusic.com');
  });
});

describe('stations', () => {
  it('fait le tour des stations et revient à « éteinte »', () => {
    let station = 'eteinte';
    for (let clic = 0; clic < STATIONS.length; clic += 1) station = stationSuivante(station);
    expect(station).toBe('eteinte');
  });

  it('dit ce que joue chaque station', () => {
    expect(STATIONS.map((s) => [jouePluie(s), joueMusique(s)])).toEqual([[false, false], [true, false], [false, true], [true, true]]);
  });
});

describe('file de lecture', () => {
  it('fait passer tous les morceaux avant la première répétition', () => {
    let file = creerFileDeLecture(creerTirage(1));
    const vus = new Set([morceauEnCours(file).fichier]);
    for (let i = 1; i < MORCEAUX.length; i += 1) {
      file = morceauSuivant(file, creerTirage(i));
      vus.add(morceauEnCours(file).fichier);
    }
    expect(vus.size).toBe(MORCEAUX.length);
  });

  it('ne rejoue jamais deux fois de suite le même morceau, même en remélangeant', () => {
    const tirage = creerTirage(5);
    let file = creerFileDeLecture(tirage);
    let precedent = morceauEnCours(file).fichier;
    for (let i = 0; i < MORCEAUX.length * 6; i += 1) {
      file = morceauSuivant(file, tirage);
      expect(morceauEnCours(file).fichier).not.toBe(precedent);
      precedent = morceauEnCours(file).fichier;
    }
  });

  it('donne le même ordre pour le même tirage', () => {
    expect(creerFileDeLecture(creerTirage(9))).toEqual(creerFileDeLecture(creerTirage(9)));
  });
});
