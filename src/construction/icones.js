import { COTE_DU_FAVICON, pixelsDuFavicon } from '../scene/favicon.js';
import { couleur } from '../scene/palette.js';

const rvb = (nom) => [1, 3, 5].map((rang) => parseInt(couleur(nom).slice(rang, rang + 2), 16));

function assembler(morceaux) {
  const total = new Uint8Array(morceaux.reduce((somme, m) => somme + m.length, 0));
  let position = 0;
  for (const m of morceaux) {
    total.set(m, position);
    position += m.length;
  }
  return total;
}

function entier32(valeur, petitBoutiste = false) {
  const octets = new Uint8Array(4);
  new DataView(octets.buffer).setUint32(0, valeur, petitBoutiste);
  return octets;
}

function entier16(valeur) {
  const octets = new Uint8Array(2);
  new DataView(octets.buffer).setUint16(0, valeur, true);
  return octets;
}

function crc32(octets) {
  let crc = -1;
  for (const octet of octets) {
    crc ^= octet;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}

function morceau(type, donnees) {
  const corps = assembler([new TextEncoder().encode(type), donnees]);
  return assembler([entier32(donnees.length), corps, entier32(crc32(corps))]);
}

// Format « deflate » de CompressionStream : le flux zlib que demande un PNG.
async function compresser(octets) {
  const flux = new Blob([octets]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(flux).arrayBuffer());
}

/** @param {number} facteur @param {{ marge?: number, fond?: string }} [reglages] */
export async function pngDuFavicon(facteur, { marge = 0, fond } = {}) {
  const pixels = pixelsDuFavicon();
  const cote = COTE_DU_FAVICON * facteur + 2 * marge;
  const largeurDeLigne = cote * 4 + 1;
  const lignes = new Uint8Array(cote * largeurDeLigne);
  const couleurDuFond = fond ? [...rvb(fond), 255] : [0, 0, 0, 0];
  for (let y = 0; y < cote; y++) {
    for (let x = 0; x < cote; x++) {
      const px = Math.floor((x - marge) / facteur);
      const py = Math.floor((y - marge) / facteur);
      const nom = px >= 0 && py >= 0 && px < COTE_DU_FAVICON && py < COTE_DU_FAVICON ? pixels[py][px] : null;
      lignes.set(nom ? [...rvb(nom), 255] : couleurDuFond, y * largeurDeLigne + 1 + x * 4);
    }
  }
  const entete = assembler([entier32(cote), entier32(cote), new Uint8Array([8, 6, 0, 0, 0])]);
  return assembler([
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    morceau('IHDR', entete),
    morceau('IDAT', await compresser(lignes)),
    morceau('IEND', new Uint8Array(0)),
  ]);
}

// Un .ico peut contenir des images PNG (Windows Vista et après, tous les navigateurs actuels).
export async function icoDuFavicon(facteurs = [1, 2, 3]) {
  const images = await Promise.all(facteurs.map((facteur) => pngDuFavicon(facteur)));
  let position = 6 + 16 * images.length;
  const entrees = images.map((image, rang) => {
    const cote = (COTE_DU_FAVICON * facteurs[rang]) % 256;
    const entree = assembler([new Uint8Array([cote, cote, 0, 0]), entier16(1), entier16(32), entier32(image.length, true), entier32(position, true)]);
    position += image.length;
    return entree;
  });
  return assembler([entier16(0), entier16(1), entier16(images.length), ...entrees, ...images]);
}

export function svgDuFavicon() {
  const rectangles = pixelsDuFavicon().flatMap((ligne, y) => {
    const suites = [];
    ligne.forEach((nom, x) => {
      const derniere = suites.at(-1);
      if (nom && derniere?.nom === nom && derniere.x + derniere.largeur === x) derniere.largeur += 1;
      else if (nom) suites.push({ nom, x, largeur: 1 });
    });
    return suites.map(({ nom, x, largeur }) => `<rect x="${x}" y="${y}" width="${largeur}" height="1" fill="${couleur(nom)}"/>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${COTE_DU_FAVICON} ${COTE_DU_FAVICON}" shape-rendering="crispEdges">${rectangles.join('')}</svg>\n`;
}
