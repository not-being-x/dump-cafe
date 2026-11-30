// Préférences du visiteur dans localStorage : jamais rien d'important, et aucune erreur ne remonte
// (navigation privée, stockage plein ou désactivé, JSON abîmé) : on retombe sur la valeur par défaut.
export const PREFIXE_DES_PREFERENCES = 'dump-cafe:';

function stockageDisponible() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function lirePreference(cle, valeurParDefaut, stockage = stockageDisponible()) {
  try {
    const brut = stockage?.getItem(PREFIXE_DES_PREFERENCES + cle);
    return brut === null || brut === undefined ? valeurParDefaut : JSON.parse(brut);
  } catch {
    return valeurParDefaut;
  }
}

export function ecrirePreference(cle, valeur, stockage = stockageDisponible()) {
  try {
    stockage?.setItem(PREFIXE_DES_PREFERENCES + cle, JSON.stringify(valeur));
    return true;
  } catch {
    return false;
  }
}
