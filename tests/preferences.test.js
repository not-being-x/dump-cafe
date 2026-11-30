import { describe, expect, it } from 'vitest';
import { PREFIXE_DES_PREFERENCES, ecrirePreference, lirePreference } from '../src/scripts/preferences.js';

function fauxStockage() {
  const valeurs = new Map();
  return {
    getItem: (cle) => (valeurs.has(cle) ? valeurs.get(cle) : null),
    setItem: (cle, valeur) => valeurs.set(cle, String(valeur)),
    valeurs,
  };
}

const stockageQuiEchoue = {
  getItem: () => {
    throw new Error('stockage désactivé');
  },
  setItem: () => {
    throw new Error('stockage plein');
  },
};

describe('préférences', () => {
  it('écrit et relit une valeur, sous le préfixe du site', () => {
    const stockage = fauxStockage();
    expect(ecrirePreference('radio:volume', 4, stockage)).toBe(true);
    expect(stockage.valeurs.get(`${PREFIXE_DES_PREFERENCES}radio:volume`)).toBe('4');
    expect(lirePreference('radio:volume', 3, stockage)).toBe(4);
  });

  it('donne la valeur par défaut si rien n’est enregistré', () => {
    expect(lirePreference('radio:volume', 3, fauxStockage())).toBe(3);
  });

  it('ne lève jamais d’erreur : stockage indisponible, plein ou JSON abîmé', () => {
    expect(lirePreference('radio:volume', 3, stockageQuiEchoue)).toBe(3);
    expect(ecrirePreference('radio:volume', 4, stockageQuiEchoue)).toBe(false);
    const abime = fauxStockage();
    abime.setItem(`${PREFIXE_DES_PREFERENCES}radio:volume`, '{pas du json');
    expect(lirePreference('radio:volume', 3, abime)).toBe(3);
    expect(lirePreference('radio:volume', 3, null)).toBe(3);
  });
});
