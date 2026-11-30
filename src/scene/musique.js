// Musique de la radio (décision 0009) : chaque morceau a sa ligne dans docs/credits.md (vérifié par tests/musique.test.js).
const CITY_NIGHTS = 'https://purrplecat.itch.io/city-nights';
const CC_BY = { licence: 'CC BY 4.0', lienDeLicence: 'https://creativecommons.org/licenses/by/4.0/deed.fr' };
const CC0 = { licence: 'CC0', lienDeLicence: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr' };

const purrpleCat = (slug, titre) => ({
  fichier: `/audio/musique/purrple-cat-${slug}.opus`, titre, artiste: 'Purrple Cat', source: CITY_NIGHTS, modifie: true, ...CC_BY,
});
const holizna = (slug, titre) => ({
  fichier: `/audio/musique/holiznacc0-${slug}.opus`,
  titre,
  artiste: 'HoliznaCC0',
  source: 'https://opengameart.org/content/chill-beats-collection',
  modifie: true,
  ...CC0,
});

export const MORCEAUX = [
  purrpleCat('crescent-moon', 'Crescent Moon'),
  purrpleCat('star-bright', 'Star Bright'),
  purrpleCat('solitude', 'Solitude'),
  purrpleCat('wish-you-were-here', 'Wish You Were Here'),
  purrpleCat('visions', 'Visions'),
  purrpleCat('cant-sleep', "Can't Sleep"),
  purrpleCat('dark-corners', 'Dark Corners'),
  purrpleCat('streetlights', 'Streetlights'),
  purrpleCat('time-to-think', 'Time to Think'),
  purrpleCat('alley-cat', 'Alley Cat'),
  purrpleCat('dancing-shadows', 'Dancing Shadows'),
  {
    fichier: '/audio/musique/marcelo-fernandez-coffee-jazz-lofi.opus',
    titre: 'Coffee Jazz Lofi',
    artiste: 'Marcelo Fernández',
    // Sa notice impose son site : le nom de l'artiste y renvoie dans le crédit visible.
    lienDeLArtiste: 'http://www.marcelofernandezmusic.com',
    source: 'https://opengameart.org/content/coffee-jazz-lofi',
    modifie: true,
    ...CC_BY,
  },
  holizna('autumn', 'Autumn'),
  holizna('families', 'Families'),
  holizna('old-age', 'Old Age'),
];

// Stations de la radio, dans l'ordre des clics.
export const STATIONS = ['eteinte', 'pluie', 'lofi', 'pluie-lofi'];
export const NOMS_DES_STATIONS = { eteinte: 'éteinte', pluie: 'pluie', lofi: 'lofi', 'pluie-lofi': 'pluie + lofi' };

export function stationSuivante(station) {
  return STATIONS[(STATIONS.indexOf(station) + 1) % STATIONS.length];
}

export function jouePluie(station) {
  return station === 'pluie' || station === 'pluie-lofi';
}

export function joueMusique(station) {
  return station === 'lofi' || station === 'pluie-lofi';
}

function melanger(elements, tirage) {
  const copie = [...elements];
  for (let rang = copie.length - 1; rang > 0; rang -= 1) {
    const autre = Math.floor(tirage() * (rang + 1));
    [copie[rang], copie[autre]] = [copie[autre], copie[rang]];
  }
  return copie;
}

// File de lecture : tous les morceaux une fois, dans un ordre aléatoire ; au bout, nouveau mélange.
export function creerFileDeLecture(tirage, morceaux = MORCEAUX) {
  return { ordre: melanger(morceaux.map((_, rang) => rang), tirage), position: 0 };
}

export function morceauEnCours(file, morceaux = MORCEAUX) {
  return morceaux[file.ordre[file.position]];
}

// Passe au morceau suivant ; en fin de file, remélange sans rejouer d'affilée le dernier morceau.
export function morceauSuivant(file, tirage) {
  if (file.position + 1 < file.ordre.length) return { ...file, position: file.position + 1 };
  const dernier = file.ordre[file.position];
  let ordre = melanger(file.ordre, tirage);
  if (ordre.length > 1 && ordre[0] === dernier) ordre = [...ordre.slice(1), ordre[0]];
  return { ordre, position: 0 };
}

// Crédit visible du morceau en cours, sur deux lignes d'interface fine : l'œuvre (titre lié à la source,
// artiste lié à son site quand sa notice le demande), puis la licence.
export function lignesDeCredit(morceau) {
  return {
    titre: morceau.titre,
    artiste: morceau.artiste,
    oeuvre: `${morceau.titre} · ${morceau.artiste}`,
    licence: [morceau.licence, morceau.modifie ? 'converti' : null].filter(Boolean).join(' · '),
  };
}
