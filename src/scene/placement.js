import { COMPOSITIONS } from './composition.js';

// Un seul élément par objet, placé par variables CSS : son état et son focus survivent quand on tourne le téléphone.
export function placer(positionDans, compositions = COMPOSITIONS) {
  return Object.entries(compositions)
    .map(([nom, composition]) => {
      const { x, y } = positionDans(composition);
      return `--x-${nom}: ${x}px; --y-${nom}: ${y}px;`;
    })
    .join(' ');
}

export function variablesParComposition(nom, valeurDans, compositions = COMPOSITIONS) {
  return Object.entries(compositions)
    .map(([nomDeLaComposition, composition]) => `--${nom}-${nomDeLaComposition}: ${valeurDans(composition)};`)
    .join(' ');
}

export function objetDans(composition, id) {
  const objet = composition.objets.find((o) => o.id === id);
  if (!objet) throw new Error(`objet « ${id} » absent de la composition ${composition.nom}`);
  return objet;
}
