import { REGLAGES_DES_GOUTTES, allongementDeLaGoutte, avancerVitre, creerVitre, reglagesDesGouttes } from '../../scene/effets/gouttes.js';
import { avancerVille, creerVilleVivante, eclairEnCours, lampadaireAllume } from '../../scene/effets/ville.js';
import { genererExterieur, rectanglesDansLOrdre } from '../../scene/exterieur.js';
import { couleur, PALETTE } from '../../scene/palette.js';
import { creerLaPluie } from '../scene/pluie.js';
import { compilerProgramme, libererProgramme, creerContexteGL, creerTexture, dessinerPleinCadre, enVec3, mettreAJourLaTexture, regler } from '../webgl/programme.js';

const MAXIMUM_DE_GOUTTES = 32;

// La vitre : la ville (texture) vue à travers des gouttes qui la réfractent, un peu de buée en bas, l'éclair.
// Coordonnées en pixels de la scène, origine en haut à gauche (la texture d'un canvas garde la ligne 0 en haut).
const FRAGMENTS = `
uniform sampler2D uVille;
uniform sampler2D uCiel;
uniform vec2 uTaille;
uniform vec4 uVitre;
uniform vec4 uGouttes[${MAXIMUM_DE_GOUTTES}];
uniform float uNombre;
uniform float uEclair;
uniform vec3 uReflet;
uniform vec3 uBuee;
uniform vec3 uEclairDuCiel;

vec3 lire(vec2 p) {
  p = clamp(p, uVitre.xy, uVitre.xy + uVitre.zw - 1.0);
  return texture2D(uVille, (floor(p) + 0.5) / uTaille).rgb;
}

float hasard(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
  vec3 couleur = lire(p);
  float ciel = texture2D(uCiel, (floor(p) + 0.5) / uTaille).r;
  float mouille = 0.0;
  bool dansUneGoutte = false;

  for (int i = 0; i < ${MAXIMUM_DE_GOUTTES}; i++) {
    if (float(i) >= uNombre) break;
    vec4 goutte = uGouttes[i];
    float rayon = goutte.z;
    float allongement = goutte.w;
    vec2 ecart = p - goutte.xy;

    // Une goutte qui coule : tête ronde en bas, queue effilée au-dessus.
    float hauteurDeLaQueue = rayon * (1.0 + allongement);
    float montee = clamp(-ecart.y / hauteurDeLaQueue, 0.0, 1.0);
    vec2 forme = ecart;
    if (ecart.y < 0.0) forme = vec2(ecart.x / (1.0 - 0.65 * montee), ecart.y / (1.0 + allongement));
    float distance = length(forme) / rayon;

    if (distance < 1.0) {
      // L'eau est transparente : la ville voisine, un peu décalée et inversée, un peu plus claire, jamais assombrie.
      // De nuit, une goutte se repère à la lumière qu'elle accroche : un croissant clair en bas, un point de reflet en haut.
      vec3 eau = lire(goutte.xy - ecart * 0.8 - vec2(0.0, 1.0)) * 1.15 + uBuee * 0.14;
      if (ecart.y > 0.0 && distance > 0.5) eau = mix(eau, uReflet, 0.22);
      vec2 coinDuReflet = floor(goutte.xy - vec2(rayon * 0.45));
      if (rayon >= 0.8 && floor(p) == coinDuReflet) eau = mix(eau, uReflet, 0.6);
      couleur = eau;
      ciel = 0.0;
      dansUneGoutte = true;
    } else if (allongement > 0.0 && ecart.y < -hauteurDeLaQueue * 0.8 && ecart.y > -hauteurDeLaQueue - 4.0 * rayon && abs(ecart.x) < 0.6) {
      // Traînée mouillée laissée par la goutte : à peine visible, elle emporte la bruine.
      mouille = 1.0;
    }
  }

  if (!dansUneGoutte) {
    if (mouille > 0.0) couleur = mix(couleur, uBuee, 0.07);
    else if (hasard(floor(p)) < 0.012) couleur = couleur * 1.1 + uBuee * 0.07;
  }

  float basDeLaVitre = uVitre.y + uVitre.w;
  float buee = smoothstep(20.0, 0.0, basDeLaVitre - p.y) * 0.2;
  couleur = mix(couleur, uBuee, buee);

  // Le ciel s'éclaire franchement, les immeubles à peine : ils se découpent un instant.
  couleur += uEclair * mix(uBuee * 0.3, uEclairDuCiel * 0.85, clamp(ciel, 0.0, 1.0));
  gl_FragColor = vec4(couleur, 1.0);
}
`;

// Canvas 2D hors écran à la taille de la scène ; sans contexte 2D, l'effet échoue et la scène garde son repli.
function canvasHorsEcran({ largeur, hauteur }) {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: largeur, height: hauteur });
  const contexte = canvas.getContext('2d');
  if (!contexte) throw new Error('canvas 2D indisponible');
  return { canvas, contexte };
}

const dansLeRectangle = (point, r) => point.x >= r.x && point.x < r.x + r.largeur && point.y >= r.y && point.y < r.y + r.hauteur;

// Ville statique dessinée une fois ; les fenêtres vivantes et le lampadaire sont repeints par-dessus à chaque image.
function preparerLaVille(exterieur, taille) {
  const { canvas: fond, contexte } = canvasHorsEcran(taille);
  for (const r of rectanglesDansLOrdre(exterieur)) {
    contexte.fillStyle = couleur(r.couleur);
    contexte.fillRect(r.x, r.y, r.largeur, r.hauteur);
  }
  const fenetres = exterieur.rangees.flatMap(({ immeubles, fenetresAllumees }) =>
    fenetresAllumees.map((fenetre) => ({ ...fenetre, couleurEteinte: immeubles.find((i) => dansLeRectangle(fenetre, i))?.couleur ?? 'encre' })),
  );
  const teteDuLampadaire = exterieur.rue.find((r) => r.couleur === 'ambre');

  // Masque du ciel (blanc) : seul ce qui reste visible du ciel s'éclaire franchement pendant un éclair.
  const { canvas: ciel, contexte: contexteDuCiel } = canvasHorsEcran(taille);
  contexteDuCiel.fillStyle = couleur('creme');
  for (const r of exterieur.ciel) contexteDuCiel.fillRect(r.x, r.y, r.largeur, r.hauteur);
  contexteDuCiel.fillStyle = couleur('encre');
  for (const r of rectanglesDansLOrdre({ ...exterieur, ciel: [] })) contexteDuCiel.fillRect(r.x, r.y, r.largeur, r.hauteur);
  return { fond, fenetres, teteDuLampadaire, ciel };
}

export function creerEffetDeLaVitre(canvas, { tirage, mouvementReduit, composition }) {
  const { fenetre: vitreDeLaScene, taille } = composition;
  const gl = creerContexteGL(canvas);
  const programme = compilerProgramme(gl, FRAGMENTS);
  const texture = creerTexture(gl, 0);
  const ville = preparerLaVille(genererExterieur(undefined, vitreDeLaScene), taille);
  const textureDuCiel = creerTexture(gl, 1);
  mettreAJourLaTexture(gl, textureDuCiel, ville.ciel, 1);
  const { canvas: peinture, contexte } = canvasHorsEcran(taille);

  let reglagesDesGouttesEnCours = reglagesDesGouttes(mouvementReduit, REGLAGES_DES_GOUTTES);
  const vitre = creerVitre(tirage, { vitre: vitreDeLaScene, reglages: reglagesDesGouttesEnCours });
  let vie = creerVilleVivante(ville.fenetres.length, ville.fenetres.map(() => true), tirage, { mouvementReduit });
  const pluie = creerLaPluie(tirage, mouvementReduit, vitreDeLaScene);
  const gouttesEnUniforme = new Float32Array(MAXIMUM_DE_GOUTTES * 4);

  regler(gl, programme, {
    uVille: { entier: 0 },
    uCiel: { entier: 1 },
    uTaille: [taille.largeur, taille.hauteur],
    uVitre: [vitreDeLaScene.x, vitreDeLaScene.y, vitreDeLaScene.largeur, vitreDeLaScene.hauteur],
    uReflet: enVec3(PALETTE.creme),
    uBuee: enVec3(PALETTE['bleu-acier']),
    uEclairDuCiel: enVec3(PALETTE.menthe),
  });

  const peindreLaVille = (temps) => {
    contexte.drawImage(ville.fond, 0, 0);
    ville.fenetres.forEach((fenetre, rang) => {
      if (vie.allumees[rang]) return;
      contexte.fillStyle = couleur(fenetre.couleurEteinte);
      contexte.fillRect(fenetre.x, fenetre.y, fenetre.largeur, fenetre.hauteur);
    });
    if (!lampadaireAllume(vie, temps)) {
      const tete = ville.teteDuLampadaire;
      contexte.fillStyle = couleur('encre');
      contexte.fillRect(tete.x, tete.y, tete.largeur, tete.hauteur);
    }
    pluie.peindre(contexte);
  };

  return {
    gl,
    image({ temps, delta }) {
      avancerVille(vie, temps, tirage);
      pluie.avancer(delta);
      avancerVitre(vitre, delta, { tirage, vitre: vitreDeLaScene, reglages: reglagesDesGouttesEnCours });
      peindreLaVille(temps);
      mettreAJourLaTexture(gl, texture, peinture);

      const nombre = Math.min(MAXIMUM_DE_GOUTTES, vitre.gouttes.length);
      for (let rang = 0; rang < nombre; rang += 1) {
        const goutte = vitre.gouttes[rang];
        gouttesEnUniforme[rang * 4] = goutte.x;
        gouttesEnUniforme[rang * 4 + 1] = goutte.y;
        gouttesEnUniforme[rang * 4 + 2] = goutte.rayon;
        gouttesEnUniforme[rang * 4 + 3] = allongementDeLaGoutte(goutte);
      }
      const eclair = eclairEnCours(vie, temps);
      regler(gl, programme, { uGouttes: { vec4: gouttesEnUniforme }, uNombre: nombre, uEclair: eclair });
      dessinerPleinCadre(gl);
      return { eclair };
    },
    arreter: () => libererProgramme(gl, programme, [texture, textureDuCiel]),
    changerDeMouvement(reduit, temps) {
      reglagesDesGouttesEnCours = reglagesDesGouttes(reduit, REGLAGES_DES_GOUTTES);
      pluie.changerDeMouvement(reduit);
      vie = creerVilleVivante(ville.fenetres.length, vie.allumees, tirage, { mouvementReduit: reduit, maintenant: temps });
    },
  };
}
