import {
  changementDePage,
  FORCE_DE_L_AURA_DE_LA_LAMPE,
  LUEUR_DE_L_ECRAN,
  respirationDuHalo,
  scintillementDeLEcran,
  vacillementDeLaLampe,
} from '../../scene/effets/lumiere-vivante.js';
import { PALETTE } from '../../scene/palette.js';
import { compilerProgramme, libererProgramme, creerContexteGL, dessinerPleinCadre, enVec3, regler } from '../webgl/programme.js';

// Canvas opaque en mix-blend-mode screen : le noir ne change rien.
const FRAGMENTS = `
uniform vec2 uTaille;
uniform vec2 uAmpoule;
uniform float uPlateau;
uniform vec4 uDalle;
uniform vec4 uFenetre;
uniform float uLampe;
uniform float uHalo;
uniform float uEcran;
uniform vec4 uLueurDeLEcran;
uniform float uAura;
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

  vec3 lumiere = (uAmbre * aura * uAura + uVieuxRose * faisceau * 0.12) * uLampe;

  vec2 centreDeLaDalle = uDalle.xy + uDalle.zw * 0.5;
  vec2 horsDeLaDalle = max(abs(p - centreDeLaDalle) - uDalle.zw * 0.5, 0.0);
  float rayon = uLueurDeLEcran.x;
  float halo = exp(-dot(horsDeLaDalle, horsDeLaDalle) / (2.0 * rayon * rayon));

  vec2 versLaFlaque = (p - vec2(centreDeLaDalle.x, uPlateau + 1.0)) / vec2(uDalle.z * 0.6, 5.0);
  float flaque = exp(-dot(versLaFlaque, versLaFlaque)) * step(uDalle.y + uDalle.w, p.y);

  vec2 horsDeLaFenetre = max(abs(p - (uFenetre.xy + uFenetre.zw * 0.5)) - uFenetre.zw * 0.5, 0.0);
  float surLaVitre = step(dot(horsDeLaFenetre, horsDeLaFenetre), 0.0);
  float reflet = surLaVitre * exp(-dot(horsDeLaDalle, horsDeLaDalle) / (2.0 * 2.0 * rayon * rayon));

  lumiere += uBleuAcier * uEcran * (halo * uLueurDeLEcran.y + flaque * uLueurDeLEcran.z + reflet * uLueurDeLEcran.w);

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
    uAura: FORCE_DE_L_AURA_DE_LA_LAMPE,
    uLueurDeLEcran: [LUEUR_DE_L_ECRAN.rayon, LUEUR_DE_L_ECRAN.halo, LUEUR_DE_L_ECRAN.flaque, LUEUR_DE_L_ECRAN.reflet],
  });

  return {
    gl,
    image({ temps, eclair }) {
      regler(gl, programme, {
        uLampe: vacillementDeLaLampe(temps, reduit),
        uHalo: respirationDuHalo(temps, reduit),
        uEcran: scintillementDeLEcran(temps, reduit) * changementDePage(temps, reduit),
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
