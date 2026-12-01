// Un seul AudioContext pour toute la page, partagé par la radio et l'horloge. Chacun le « retient » tant qu'il
// joue ; il n'est suspendu que lorsque plus personne ne le retient (la radio éteinte ne coupe pas la clochette).
let contexte = null;
const utilisateurs = new Set();

export function obtenirContexteAudio() {
  contexte ??= new AudioContext();
  return contexte;
}

// À appeler dans le gestionnaire d'un geste quand c'est possible : Safari n'accorde l'audio que dans sa pile.
export function retenirLeContexte(nom) {
  utilisateurs.add(nom);
  return obtenirContexteAudio().resume();
}

export function libererLeContexte(nom) {
  utilisateurs.delete(nom);
  if (utilisateurs.size === 0) contexte?.suspend();
}
