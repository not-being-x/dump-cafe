import { respirationDuHalo, scintillementDeLEcran, vacillementDeLaLampe } from '../../scene/effets/lumiere-vivante.js';
import { PALETTE } from '../../scene/palette.js';
import { compilerProgramme, libererProgramme, creerContexteGL, dessinerPleinCadre, enVec3, regler } from '../webgl/programme.js';

// Lueurs douces par-dessus le halo tramé (décision 0010) : canvas opaque en mix-blend-mode screen, le noir ne change rien.
// La lampe (aura et faisceau vers la table) vacille et respire, l'écran scintille, l'éclair pose un voile froid.
const FRAGMENTS = `
uniform vec2 uTaille;
uniform vec2 uAmpoule;
uniform float uPlateau;
uniform vec4 uDalle;
uniform vec4 uFenetre;
uniform float uLampe;
uniform float uHalo;
uniform float uEcran;
uniform float uEclair;
uniform vec3 uAmbre;
uniform vec3 uVieuxRose;
uniform vec3 uBleuAcier;
uniform vec3 uMenthe;

void main() {
  vec2 p = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);

  vec2 versAmpoule = (p - uAmpoule) * vec2(1.0, 1.4);
  float aura = exp(-dot(versAmpoule, versAmpoule) / (2.0 * 9.0 * 9.0 * uHalo * uHalo));

  float descente = p.y - uAmpoule.y;
  float demiLargeur = 5.0 + max(descente, 0.0) * 1.6;
  float faisceau = step(0.0, descente) * smoothstep(demiLargeur, demiLargeur * 0.3, abs(p.x - uAmpoule.x))
    * (1.0 - 0.45 * clamp(descente / (uPlateau - uAmpoule.y), 0.0, 1.0)) * step(p.y, uPlateau + 3.0);

  vec3 lumiere = (uAmbre * aura * 0.32 + uVieuxRose * faisceau * 0.12) * uLampe;

  vec2 centreDeLaDalle = uDalle.xy + uDalle.zw * 0.5;
  vec2 horsDeLaDalle = max(abs(p - centreDeLaDalle) - uDalle.zw * 0.5, 0.0);
  float lueurDeLEcran = exp(-dot(horsDeLaDalle, horsDeLaDalle) / (2.0 * 6.0 * 6.0));
  float devantLEcran = smoothstep(uPlateau + 8.0, uPlateau, p.y) * step(uDalle.y + uDalle.w, p.y);
  lumiere += uBleuAcier * uEcran * (lueurDeLEcran * 0.10 + devantLEcran * lueurDeLEcran * 0.10);

  // L'éclair entre par la fenêtre : le voile s'éteint avant les bords de la scène (le prolongement ne s'éclaire pas).
  vec2 horsDeLaFenetre = max(abs(p - (uFenetre.xy + uFenetre.zw * 0.5)) - uFenetre.zw * 0.5, 0.0);
  lumiere += uMenthe * uEclair * 0.18 * exp(-dot(horsDeLaFenetre, horsDeLaFenetre) / (2.0 * 14.0 * 14.0));
  gl_FragColor = vec4(lumiere, 1.0);
}
`;

export function creerEffetDesLueurs(canvas, { mouvementReduit, composition }) {
  const { fenetre, lampe, taille, yDuPlateau } = composition;
  const gl = creerContexteGL(canvas);
  const programme = compilerProgramme(gl, FRAGMENTS);
  let reduit = mouvementReduit;
  const dalle = composition.dalleDuLaptop;

  regler(gl, programme, {
    uTaille: [taille.largeur, taille.hauteur],
    uAmpoule: [lampe.x + 0.5, lampe.ampouleY],
    uPlateau: yDuPlateau,
    uDalle: [dalle.x, dalle.y, dalle.largeur, dalle.hauteur],
    uFenetre: [fenetre.x, fenetre.y, fenetre.largeur, fenetre.hauteur],
    uAmbre: enVec3(PALETTE.ambre),
    uVieuxRose: enVec3(PALETTE['vieux-rose']),
    uBleuAcier: enVec3(PALETTE['bleu-acier']),
    uMenthe: enVec3(PALETTE.menthe),
  });

  return {
    gl,
    image({ temps, eclair }) {
      regler(gl, programme, {
        uLampe: vacillementDeLaLampe(temps, reduit),
        uHalo: respirationDuHalo(temps, reduit),
        uEcran: scintillementDeLEcran(temps, reduit),
        uEclair: reduit ? 0 : eclair,
      });
      dessinerPleinCadre(gl);
    },
    arreter: () => libererProgramme(gl, programme),
    changerDeMouvement(nouveau) {
      reduit = nouveau;
    },
  };
}
