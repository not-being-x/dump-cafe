// EQUPIX 15 : mêmes noms et mêmes valeurs que src/styles/_palette.scss (vérifié par tests/palette.test.js).
export const PALETTE = {
  encre: '#101024',
  ardoise: '#2a2a3a',
  prune: '#523c4e',
  mousse: '#3e5442',
  'vieux-rose': '#84545c',
  'bleu-acier': '#38607c',
  sauge: '#5c7a56',
  bois: '#b27e56',
  rouge: '#d44e52',
  sarcelle: '#55a894',
  herbe: '#80ac40',
  orange: '#ec8a4b',
  menthe: '#8bd0ba',
  ambre: '#ffcc68',
  creme: '#fff8c0',
};

export function couleur(nom) {
  const valeur = PALETTE[nom];
  if (!valeur) throw new Error(`Couleur hors de la palette EQUPIX 15 : ${nom}`);
  return valeur;
}
