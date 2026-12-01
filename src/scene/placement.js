import { COMPOSITIONS } from './composition.js';

// Un élément placé dans la scène porte sa position dans chaque composition en variables CSS (--x-paysage,
// --y-portrait…) ; la classe .place choisit selon [data-composition]. Un seul élément dans la page : son état,
// son focus et ses écouteurs survivent quand on tourne le téléphone.
// positionDans(composition) → { x, y } en pixels de la scène.
export function placer(positionDans, compositions = COMPOSITIONS) {
  return Object.entries(compositions)
    .map(([nom, composition]) => {
      const { x, y } = positionDans(composition);
      return `--x-${nom}: ${x}px; --y-${nom}: ${y}px;`;
    })
    .join(' ');
}

// Une valeur par composition, en variable CSS nommée --{nom}-{composition} (taille de la scène, découpe de la vitre…).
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
