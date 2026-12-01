import { describe, expect, it } from 'vitest';
import {
  FAVORIS_PAR_DEFAUT,
  NOMBRE_MAXIMAL_DE_FAVORIS,
  ajouterFavori,
  deplacerFavori,
  formaterLHeure,
  formaterLaDate,
  ligneDeProgression,
  lireFavoris,
  normaliserFavori,
  retirerFavori,
} from '../src/scene/tableau.js';

describe('favoris du tableau', () => {
  it('commence par le GitHub de Romain', () => {
    expect(FAVORIS_PAR_DEFAUT).toEqual([{ texte: 'github', adresse: 'https://github.com/not-being-x' }]);
  });

  it('accepte une adresse http(s) et un texte court, nettoyés', () => {
    expect(normaliserFavori('  mes   mails ', ' https://mail.example.org ')).toEqual({ texte: 'mes mails', adresse: 'https://mail.example.org/' });
    expect(normaliserFavori('blog', 'http://example.org/a?b=1')).toEqual({ texte: 'blog', adresse: 'http://example.org/a?b=1' });
  });

  it('refuse les adresses dangereuses, mal formées ou trop longues, et les textes vides ou trop longs', () => {
    for (const [texte, adresse] of [
      ['piège', 'javascript:alert(1)'],
      ['piège', 'data:text/html,<b>x</b>'],
      ['piège', 'JaVaScRiPt:alert(1)'],
      ['rien', 'pas une adresse'],
      ['', 'https://example.org'],
      ['un texte bien trop long ici', 'https://example.org'],
      ['long', `https://example.org/${'a'.repeat(200)}`],
      [42, 'https://example.org'],
    ]) {
      expect(normaliserFavori(texte, adresse)).toBeNull();
    }
  });

  it('ajoute, retire et déplace sans muter la liste, avec un plafond de 12', () => {
    const depart = [{ texte: 'a', adresse: 'https://a.example/' }, { texte: 'b', adresse: 'https://b.example/' }];
    const avecC = ajouterFavori(depart, 'c', 'https://c.example');
    expect(avecC.map((f) => f.texte)).toEqual(['a', 'b', 'c']);
    expect(depart).toHaveLength(2);
    expect(ajouterFavori(depart, 'x', 'javascript:alert(1)')).toBe(depart);
    expect(retirerFavori(avecC, 1).map((f) => f.texte)).toEqual(['a', 'c']);
    expect(deplacerFavori(avecC, 2, -1).map((f) => f.texte)).toEqual(['a', 'c', 'b']);
    expect(deplacerFavori(avecC, 0, -1)).toBe(avecC);
    let plein = [];
    for (let i = 0; i < 20; i += 1) plein = ajouterFavori(plein, `f${i}`, `https://f${i}.example`);
    expect(plein).toHaveLength(NOMBRE_MAXIMAL_DE_FAVORIS);
  });

  it('relit le stockage en filtrant ce qui est abîmé, ou revient à la liste par défaut', () => {
    expect(lireFavoris(null)).toBe(FAVORIS_PAR_DEFAUT);
    expect(lireFavoris('texte')).toBe(FAVORIS_PAR_DEFAUT);
    expect(lireFavoris([{ texte: 'ok', adresse: 'https://ok.example' }, { texte: 'mal', adresse: 'javascript:x' }, null, 3])).toEqual([
      { texte: 'ok', adresse: 'https://ok.example/' },
    ]);
    expect(lireFavoris([])).toEqual([]);
  });
});

describe('heure, date et progression', () => {
  const soir = new Date(2026, 11, 1, 21, 47);

  it('écrit l’heure et la date en français', () => {
    expect(formaterLHeure(soir)).toBe('21:47');
    expect(formaterLaDate(soir)).toBe('mardi 1 décembre');
  });

  it('écrit la progression d’une série, avec ou sans total connu', () => {
    expect(ligneDeProgression({ episode: 12, total: 28 })).toBe('épisode 12 / 28');
    expect(ligneDeProgression({ episode: 3, total: null })).toBe('épisode 3');
    expect(ligneDeProgression({ episode: -1, total: 12 })).toBe('');
  });
});
