const MATRICE_DE_BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function seuilDeBayer(x, y) {
  return (MATRICE_DE_BAYER[((y % 4) + 4) % 4][((x % 4) + 4) % 4] + 0.5) / 16;
}

export function couleurTramee(niveau, rampe, x, y) {
  const niveauBorne = Math.min(1, Math.max(0, niveau));
  const position = niveauBorne * (rampe.length - 1);
  const rang = Math.floor(position);
  if (rang >= rampe.length - 1) return rampe.at(-1);
  return position - rang > seuilDeBayer(x, y) ? rampe[rang + 1] : rampe[rang];
}

// Zones pleines et une seule frange en damier : un dégradé de Bayer étalé donnerait des points épars, comme du grain.
export function couleurEnZones(distance, zones, x, y, largeurDeFrange = 2) {
  const rang = zones.findIndex((zone) => distance < zone.jusqua);
  if (rang === -1) return null;
  const zone = zones[rang];
  const estDansLaFrange = distance >= zone.jusqua - largeurDeFrange;
  if (!estDansLaFrange || (x + y) % 2 === 0) return zone.couleur;
  return zones[rang + 1]?.couleur ?? null;
}

// Les rangées sont horizontales, donc prolongeables hors de la scène sans couture (décision 0004).
export function rangeesTramees({ debut, fin, depuis, vers }) {
  const hauteur = fin - debut;
  return Array.from({ length: hauteur }, (_, rang) => {
    const niveau = (rang + 0.5) / hauteur;
    const seuil = [0.125, 0.625, 0.375, 0.875][rang % 4];
    return { y: debut + rang, hauteur: 1, couleur: niveau > seuil ? vers : depuis };
  });
}

export function regrouperLesRangees(rangees) {
  return rangees.reduce((regroupees, rangee) => {
    const precedente = regroupees.at(-1);
    if (precedente && precedente.couleur === rangee.couleur && precedente.y + precedente.hauteur === rangee.y) {
      precedente.hauteur += rangee.hauteur;
    } else {
      regroupees.push({ ...rangee });
    }
    return regroupees;
  }, []);
}
