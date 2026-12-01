import { describe, expect, it } from 'vitest';
import { COMPOSITIONS } from '../src/scene/composition.js';
import { ZOOMS, cadrageSurUnObjet, calculerCadrage, calculerEchelle, choisirComposition, etapesDuZoom, zoneDuZoom } from '../src/scripts/scene/echelle.js';

const cadrageDuTableau = (largeur, hauteur, composition) => cadrageSurUnObjet('tableau', largeur, hauteur, composition);
const PIXELS_DE_CRAIE_PAR_PIXEL = ZOOMS.tableau.pixelsFinsParPixel;

describe('calculerEchelle', () => {
  it('prend le plus grand facteur entier qui tient dans la fenêtre', () => {
    expect(calculerEchelle(1920, 1080)).toBe(6);
    expect(calculerEchelle(1280, 720)).toBe(4);
  });

  it('se règle sur la dimension la plus contraignante', () => {
    expect(calculerEchelle(2560, 720)).toBe(4);
    expect(calculerEchelle(960, 1080)).toBe(3);
  });

  it('arrondit vers le bas pour garder des pixels nets', () => {
    expect(calculerEchelle(1366, 768)).toBe(4);
  });

  it('ne descend jamais sous 1', () => {
    expect(calculerEchelle(200, 100)).toBe(1);
  });
});

describe('calculerCadrage', () => {
  it('centre la scène avec des décalages entiers', () => {
    expect(calculerCadrage(1866, 892)).toEqual({ echelle: 4, echelleInterface: 2, decalageX: 293, decalageY: 86 });
    expect(calculerCadrage(1920, 1080)).toEqual({ echelle: 6, echelleInterface: 3, decalageX: 0, decalageY: 0 });
  });

  it('arrondit vers le bas un décalage impair', () => {
    expect(calculerCadrage(1281, 723)).toEqual({ echelle: 4, echelleInterface: 2, decalageX: 0, decalageY: 1 });
  });
});

describe('échelle d’interface', () => {
  it('dessine l’interface en pixels deux fois plus fins, jamais sous 1', () => {
    const echelleInterfacePour = (echelle) => calculerCadrage(320 * echelle, 180 * echelle).echelleInterface;
    expect([1, 2, 3, 4, 5, 6].map(echelleInterfacePour)).toEqual([1, 1, 1, 2, 2, 3]);
  });
});

describe('choisirComposition', () => {
  const nom = (largeur, hauteur) => choisirComposition(largeur, hauteur).nom;

  it('garde la scène de bureau sur un écran large et sur un téléphone tenu à l’horizontale', () => {
    expect(nom(1920, 1080)).toBe('paysage');
    expect(nom(1366, 768)).toBe('paysage');
    expect(nom(844, 390)).toBe('paysage');
  });

  it('passe en portrait sur un téléphone ou une tablette tenus droits', () => {
    expect(nom(390, 844)).toBe('portrait');
    expect(nom(360, 740)).toBe('portrait');
    expect(nom(820, 1180)).toBe('portrait');
  });

  it('prend la composition qui donne le plus grand facteur', () => {
    const portrait = choisirComposition(390, 844);
    expect(calculerEchelle(390, 844, portrait.taille)).toBe(2);
    expect(calculerEchelle(390, 844)).toBe(1);
  });

  it('suit le sens de l’écran à facteur égal', () => {
    expect(nom(180, 180)).toBe('paysage');
    expect(nom(180, 200)).toBe('portrait');
  });
});

describe('cadrageDuTableau', () => {
  const ecrans = [[1866, 892, 'paysage'], [1920, 1080, 'paysage'], [1366, 768, 'paysage'], [390, 844, 'portrait'], [844, 390, 'paysage']];

  it.each(ecrans)('sur %i × %i (%s), zoome à un facteur multiple de 4, craie entière, tableau centré', (largeur, hauteur, nom) => {
    const composition = COMPOSITIONS[nom];
    const tableau = composition.objets.find((o) => o.id === 'tableau');
    const { echelle, echelleFine: echelleCraie, decalageX, decalageY } = cadrageDuTableau(largeur, hauteur, composition);
    expect(echelle % PIXELS_DE_CRAIE_PAR_PIXEL).toBe(0);
    expect(Number.isInteger(echelleCraie)).toBe(true);
    expect([decalageX, decalageY].every(Number.isInteger)).toBe(true);
    const gauche = decalageX + tableau.x * echelle;
    const droite = largeur - (gauche + tableau.largeur * echelle);
    expect(Math.abs(gauche - droite)).toBeLessThanOrEqual(1);
    if (echelle > PIXELS_DE_CRAIE_PAR_PIXEL) expect((tableau.largeur + 4) * echelle).toBeLessThanOrEqual(largeur);
  });

  it('remplit l’écran : facteur 16 en 1920 × 1080, 12 en 1866 × 892, 4 sur un téléphone tenu droit', () => {
    expect(cadrageDuTableau(1920, 1080, COMPOSITIONS.paysage).echelle).toBe(16);
    expect(cadrageDuTableau(1866, 892, COMPOSITIONS.paysage).echelle).toBe(12);
    expect(cadrageDuTableau(390, 844, COMPOSITIONS.portrait).echelle).toBe(4);
  });
});

describe('cadrage sur l’écran du laptop', () => {
  const ecrans = [[1866, 892, 'paysage'], [1920, 1080, 'paysage'], [1366, 768, 'paysage'], [390, 844, 'portrait'], [844, 390, 'paysage']];

  it.each(ecrans)('sur %i × %i (%s), zoome au plus grand facteur entier, écran centré et entièrement visible', (largeur, hauteur, nom) => {
    const composition = COMPOSITIONS[nom];
    const dalle = zoneDuZoom('laptop', composition);
    const { echelle, echelleFine, decalageX, decalageY } = cadrageSurUnObjet('laptop', largeur, hauteur, composition);
    expect(Number.isInteger(echelle)).toBe(true);
    expect((dalle.largeur + 4) * (echelle + 1) > largeur || (dalle.hauteur + 4) * (echelle + 1) > hauteur).toBe(true);
    expect(Number.isInteger(echelleFine)).toBe(true);
    expect([decalageX, decalageY].every(Number.isInteger)).toBe(true);
    const gauche = decalageX + dalle.x * echelle;
    const haut = decalageY + dalle.y * echelle;
    expect(gauche).toBeGreaterThanOrEqual(0);
    expect(haut).toBeGreaterThanOrEqual(0);
    expect(gauche + dalle.largeur * echelle).toBeLessThanOrEqual(largeur);
    expect(haut + dalle.hauteur * echelle).toBeLessThanOrEqual(hauteur);
  });
});

describe('etapesDuZoom', () => {
  const composition = COMPOSITIONS.paysage;
  const tableau = composition.objets.find((o) => o.id === 'tableau');
  const centre = { x: tableau.x + tableau.largeur / 2, y: tableau.y + tableau.hauteur / 2 };
  const scene = calculerCadrage(1920, 1080);
  const zoom = cadrageDuTableau(1920, 1080, composition);

  it('passe par des facteurs et des décalages entiers, en montant sans se répéter, et finit exactement sur le zoom', () => {
    const etapes = etapesDuZoom(scene, zoom, centre);
    expect(etapes.at(-1)).toBe(zoom);
    expect(etapes.length).toBeGreaterThan(2);
    let precedente = scene.echelle;
    for (const etape of etapes) {
      expect([etape.echelle, etape.decalageX, etape.decalageY, etape.echelleInterface].every(Number.isInteger)).toBe(true);
      expect(etape.echelle).toBeGreaterThan(precedente);
      precedente = etape.echelle;
    }
  });

  it('fait glisser le centre du tableau vers le centre de l’écran', () => {
    const etapes = etapesDuZoom(scene, zoom, centre);
    const distanceAuCentre = (c) => Math.abs(c.decalageX + centre.x * c.echelle - 960);
    const distances = [scene, ...etapes].map(distanceAuCentre);
    for (let i = 1; i < distances.length; i += 1) expect(distances[i]).toBeLessThanOrEqual(distances[i - 1] + 1);
  });

  it('revient aussi par paliers, et saute directement quand les facteurs sont voisins', () => {
    const retour = etapesDuZoom(zoom, scene, centre);
    expect(retour.at(-1)).toBe(scene);
    expect(retour.every((e, i) => i === 0 || e.echelle < retour[i - 1].echelle)).toBe(true);
    const voisin = { ...scene, echelle: scene.echelle + 1 };
    expect(etapesDuZoom(scene, voisin, centre)).toEqual([voisin]);
  });
});
