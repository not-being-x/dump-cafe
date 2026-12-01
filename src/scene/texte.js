// Largeur des caractères de Silkscreen en 8 px, en pixels d'interface (avances relevées dans la police, sans crénage).
// Sert à vérifier qu'un texte d'interface tient dans la scène ; un caractère absent compte pour le plus large.
const LARGEURS_PAR_CARACTERE = {
  3: "!'.:Ii|·’",
  // L'espace insécable (\u00a0) a la même avance que l'espace.
  4: ' \u00a0(),;[]`',
  5: '"-/1<=>EFLTZ\\^efltz{}éèêÉ',
  6: '$&023456789?ABCDGHJKOPQRSU_abcdghjkopqrsu~àç',
  7: '#%*+@MNVWXYmnvwxy«»',
};

const LARGEUR_PAR_DEFAUT = 7;

const LARGEURS = new Map(
  Object.entries(LARGEURS_PAR_CARACTERE).flatMap(([largeur, caracteres]) => [...caracteres].map((c) => [c, Number(largeur)])),
);

export function largeurDuTexte(texte) {
  return [...texte].reduce((total, caractere) => total + (LARGEURS.get(caractere) ?? LARGEUR_PAR_DEFAUT), 0);
}
