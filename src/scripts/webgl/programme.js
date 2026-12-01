// WebGL 1, sans bibliothèque (décision 0010) : un rectangle plein cadre, un shader de fragments, des uniformes.
// Toute erreur (pas de WebGL, shader qui ne compile pas) remonte : l'appelant garde alors le rendu de repli.

const SOMMETS_PLEIN_CADRE = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// highp quand le GPU l'offre : en vraie demi-précision, le bruit à base de sin(...) * 43758 dégénère en blocs.
const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

// Rend le contexte au navigateur (effet abandonné) : le nombre de contextes WebGL ouverts est limité.
export function libererContexteGL(gl) {
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}

export function creerContexteGL(canvas, { transparent = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: transparent, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) throw new Error('WebGL indisponible');
  return gl;
}

function compilerShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader non compilé : ${message}`);
  }
  return shader;
}

const tampons = new WeakMap();

// Rend au GPU un programme, son tampon et ses textures : un effet arrêté (rotation du téléphone) ne laisse rien derrière lui.
export function libererProgramme(gl, programme, textures = []) {
  for (const texture of textures) gl.deleteTexture(texture);
  const tampon = tampons.get(programme);
  if (tampon) gl.deleteBuffer(tampon);
  gl.deleteProgram(programme);
}

export function compilerProgramme(gl, sourceDesFragments) {
  const programme = gl.createProgram();
  const shaders = [compilerShader(gl, gl.VERTEX_SHADER, SOMMETS_PLEIN_CADRE), compilerShader(gl, gl.FRAGMENT_SHADER, PRECISION + sourceDesFragments)];
  for (const shader of shaders) gl.attachShader(programme, shader);
  gl.linkProgram(programme);
  for (const shader of shaders) {
    gl.detachShader(programme, shader);
    gl.deleteShader(shader);
  }
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) throw new Error(`Programme non lié : ${gl.getProgramInfoLog(programme)}`);
  gl.useProgram(programme);

  const tampon = gl.createBuffer();
  tampons.set(programme, tampon);
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(programme, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return programme;
}

const emplacements = new WeakMap();

function emplacement(gl, programme, nom) {
  let parNom = emplacements.get(programme);
  if (!parNom) emplacements.set(programme, (parNom = new Map()));
  if (!parNom.has(nom)) parNom.set(nom, gl.getUniformLocation(programme, nom));
  return parNom.get(nom);
}

// Uniformes : nombre → float, tableau de 2/3/4 nombres → vec, { vec3 | vec4: Float32Array } → tableau de vec3 ou vec4, { entier } → int.
export function regler(gl, programme, uniformes) {
  for (const [nom, valeur] of Object.entries(uniformes)) {
    const lieu = emplacement(gl, programme, nom);
    if (lieu === null) continue;
    if (typeof valeur === 'number') gl.uniform1f(lieu, valeur);
    else if (valeur.entier !== undefined) gl.uniform1i(lieu, valeur.entier);
    else if (valeur.vec3) gl.uniform3fv(lieu, valeur.vec3);
    else if (valeur.vec4) gl.uniform4fv(lieu, valeur.vec4);
    else if (valeur.length === 2) gl.uniform2fv(lieu, valeur);
    else if (valeur.length === 3) gl.uniform3fv(lieu, valeur);
    else if (valeur.length === 4) gl.uniform4fv(lieu, valeur);
  }
}

// Texture « pixel art » : pas de lissage, pas de mipmap ; mise à jour depuis un canvas 2D.
export function creerTexture(gl, unite = 0) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unite);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export function mettreAJourLaTexture(gl, texture, canvas, unite = 0) {
  gl.activeTexture(gl.TEXTURE0 + unite);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
}

export function dessinerPleinCadre(gl) {
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

// Couleur de la palette (#rrggbb) en vec3 entre 0 et 1, pour les uniformes.
export function enVec3(hexadecimal) {
  const valeur = Number.parseInt(hexadecimal.slice(1), 16);
  return [((valeur >> 16) & 255) / 255, ((valeur >> 8) & 255) / 255, (valeur & 255) / 255];
}
