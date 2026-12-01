import { describe, expect, it } from 'vitest';
import {
  avancerLeCode,
  codeDeDepart,
  ligneDeCode,
  positionDuCurseur,
  rectanglesDuCode,
  ZONE_DU_CODE,
} from '../src/scene/code-du-laptop.js';
import { DALLE_DU_LAPTOP } from '../src/scene/composition.js';
import { creerTirage } from '../src/scene/tirage.js';

const dansLaDalle = (r) =>
  r.x >= DALLE_DU_LAPTOP.x + 2 &&
  r.y >= DALLE_DU_LAPTOP.y + 2 &&
  r.x + r.largeur <= DALLE_DU_LAPTOP.x + DALLE_DU_LAPTOP.largeur - 2 &&
  r.y + r.hauteur <= DALLE_DU_LAPTOP.y + DALLE_DU_LAPTOP.hauteur - 2;

function derouler(nombreDePas, graine = 7) {
  const tirage = creerTirage(graine);
  const etats = [codeDeDepart()];
  for (let pas = 0; pas < nombreDePas; pas++) etats.push(avancerLeCode(etats[etats.length - 1], tirage));
  return etats;
}

describe('code qui s’écrit sur l’écran du laptop', () => {
  it('commence par le dessin fixe d’aujourd’hui, curseur après la dernière ligne', () => {
    expect(rectanglesDuCode(codeDeDepart())).toHaveLength(7);
    expect(positionDuCurseur(codeDeDepart())).toEqual({ x: 17, y: 22, largeur: 1, hauteur: 2 });
  });

  it('tire des lignes qui tiennent dans la zone, mots séparés de 2 px', () => {
    const tirage = creerTirage(3);
    for (let rang = 0; rang < 500; rang++) {
      const { mots } = ligneDeCode(tirage, ZONE_DU_CODE.derniereLigne);
      expect(mots[mots.length - 1].x + mots[mots.length - 1].largeur).toBeLessThanOrEqual(ZONE_DU_CODE.droite);
      if (mots.length === 2) expect(mots[1].x - (mots[0].x + mots[0].largeur)).toBe(2);
    }
  });

  it('reste dans la dalle, en pixels entiers, sans jamais dépasser 7 lignes', () => {
    for (const etat of derouler(800)) {
      expect(etat.lignes.length).toBeLessThanOrEqual(7);
      for (const r of [...rectanglesDuCode(etat), positionDuCurseur(etat)]) {
        expect([r.x, r.y, r.largeur, r.hauteur].every(Number.isInteger)).toBe(true);
        expect(dansLaDalle(r)).toBe(true);
      }
    }
  });

  it('fait remonter les lignes de 3 px quand l’écran est plein', () => {
    const etats = derouler(800);
    const remontee = etats.findIndex((etat, rang) => rang > 0 && etat.lignes[0].y === etats[rang - 1].lignes[1].y - 3);
    expect(remontee).toBeGreaterThan(0);
  });

  it('laisse la place du curseur après la ligne la plus longue possible', () => {
    const ligneLaPlusLongue = { lignes: [{ y: ZONE_DU_CODE.derniereLigne, mots: [{ x: 9, largeur: ZONE_DU_CODE.droite - 9, couleur: 'menthe' }] }], pixelsTapes: ZONE_DU_CODE.droite - 9 };
    expect(dansLaDalle(positionDuCurseur(ligneLaPlusLongue))).toBe(true);
  });

  it('donne la même suite pour une même graine', () => {
    expect(derouler(200, 11)).toEqual(derouler(200, 11));
  });
});
