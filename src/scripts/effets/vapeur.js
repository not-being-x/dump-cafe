import { EVENEMENT_CAFE_SERVI } from '../../scene/cafes.js';
import { densiteDeLaVapeur } from '../../scene/effets/vapeur.js';
import { PALETTE } from '../../scene/palette.js';
import { compilerProgramme, libererProgramme, creerContexteGL, dessinerPleinCadre, enVec3, regler } from '../webgl/programme.js';

// Vapeur du café : un panache en bruit (fbm) qui monte, ondule, s'élargit et se dissipe ; crème, réchauffé
// d'ambre côté lampe (à droite). Alpha prémultiplié, uniquement dans la zone de la vapeur de la composition.
const FRAGMENTS = `
uniform vec2 uTaille;
uniform vec4 uZone;
uniform float uTemps;
uniform float uDensite;
uniform vec3 uCreme;
uniform vec3 uAmbre;

float hasard(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float bruit(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hasard(i), hasard(i + vec2(1.0, 0.0)), u.x), mix(hasard(i + vec2(0.0, 1.0)), hasard(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float total = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    total += amplitude * bruit(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return total;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
  if (p.x < uZone.x || p.x >= uZone.x + uZone.z || p.y < uZone.y || p.y >= uZone.y + uZone.w) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float u = (p.x - (uZone.x + uZone.z * 0.5)) / (uZone.z * 0.5);
  float v = (uZone.y + uZone.w - p.y) / uZone.w;

  float ondulation = sin(v * 4.0 - uTemps * 1.1) * 0.22 * v + (fbm(vec2(v * 2.0 - uTemps * 0.3, uTemps * 0.15)) - 0.5) * 0.6 * v;
  float largeur = 0.16 + v * 0.55;
  float panache = smoothstep(largeur, 0.0, abs(u - ondulation));
  float densite = fbm(vec2(u * 2.5 + ondulation * 2.0, v * 3.5 - uTemps * 0.9));
  float alpha = panache * smoothstep(0.0, 0.12, v) * (1.0 - v) * smoothstep(0.25, 0.75, densite) * 0.6 * uDensite;

  vec3 couleur = mix(uCreme, uAmbre, clamp(u * 0.5 + 0.5, 0.0, 1.0) * 0.35);
  gl_FragColor = vec4(couleur * alpha, alpha);
}
`;

// Mouvement réduit : la vapeur ralentit et s'éclaircit (décision 0010), et un café servi ne la ravive pas.
const VITESSE_REDUITE = 0.3;

export function creerEffetDeLaVapeur(canvas, { mouvementReduit, composition }) {
  const { taille, vapeur } = composition;
  const gl = creerContexteGL(canvas, { transparent: true });
  const programme = compilerProgramme(gl, FRAGMENTS);
  let reduit = mouvementReduit;
  let tempsDeLaVapeur = 0;
  let tempsDuDernierCafe = -Infinity;
  let tempsCourant = 0;
  const suivreLeMouvement = (nouveau) => {
    reduit = nouveau;
  };
  const raviver = () => {
    tempsDuDernierCafe = tempsCourant;
  };
  document.addEventListener(EVENEMENT_CAFE_SERVI, raviver);

  regler(gl, programme, {
    uTaille: [taille.largeur, taille.hauteur],
    uZone: [vapeur.x, vapeur.y, vapeur.largeur, vapeur.hauteur],
    uCreme: enVec3(PALETTE.creme),
    uAmbre: enVec3(PALETTE.ambre),
  });

  return {
    gl,
    image({ temps, delta }) {
      tempsCourant = temps;
      tempsDeLaVapeur += delta * (reduit ? VITESSE_REDUITE : 1);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      regler(gl, programme, { uTemps: tempsDeLaVapeur, uDensite: densiteDeLaVapeur(temps - tempsDuDernierCafe, reduit) });
      dessinerPleinCadre(gl);
    },
    changerDeMouvement: suivreLeMouvement,
    arreter() {
      document.removeEventListener(EVENEMENT_CAFE_SERVI, raviver);
      libererProgramme(gl, programme);
    },
  };
}
