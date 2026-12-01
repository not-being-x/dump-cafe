// Suspendu seulement quand plus personne ne le retient : la radio éteinte ne coupe pas la clochette.
let contexte = null;
const utilisateurs = new Set();

export function obtenirContexteAudio() {
  contexte ??= new AudioContext();
  return contexte;
}

// Safari n'accorde l'audio que dans la pile d'un geste.
export function retenirLeContexte(nom) {
  utilisateurs.add(nom);
  return obtenirContexteAudio().resume();
}

export function libererLeContexte(nom) {
  utilisateurs.delete(nom);
  if (utilisateurs.size === 0) contexte?.suspend();
}
