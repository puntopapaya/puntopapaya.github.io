// Texturas pintadas del suelo y los muros: vienen en gris y el juego les pone el color.
import { LIVIANO } from '../nucleo/aparato.js';
import { abrirImagen } from '../nucleo/descargas.js';
import { THREE } from '../nucleo/motor3d.js';
import { ciudad } from './datos.js';

const LADO = 512;
const TIRA = ['asfalto', 'hormigon', 'arena', 'pasto', 'estuco', 'madera']; // orden dentro de la imagen

/** Una textura de cuatro materiales, uno por canal; mientras no llega la foto es un gris parejo que no se nota. */
function lisa() {
  const t = new THREE.DataTexture(new Uint8Array(4).fill(128), 1, 1);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

const suelos = { value: lisa() };
export const muros = { value: lisa() };
const terreno = { value: null }; // altura del suelo, para saber qué tan arriba está cada punto de un muro
const extension = { value: new THREE.Vector4() };

/** Guarda la altura del terreno en una textura que leen los muros. */
export function prepararTerreno() {
  const t = new THREE.DataTexture(
    Uint16Array.from(ciudad.V, THREE.DataUtils.toHalfFloat),
    ciudad.w + 1,
    ciudad.h + 1,
    THREE.RedFormat,
    THREE.HalfFloatType,
  );
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  terreno.value = t;
  extension.value.set(ciudad.x0, ciudad.z0, ciudad.c * (ciudad.w + 1), ciudad.c * (ciudad.h + 1));
}

export async function cargarTexturas(nitidez) {
  const imagen = await abrirImagen('texturas/materiales.jpg');
  const lado = LIVIANO ? LADO / 2 : LADO;
  const c = document.createElement('canvas');
  c.width = lado;
  c.height = lado * TIRA.length;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(imagen, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const n = lado * lado;
  for (const [uniforme, desde] of [
    [suelos, 0],
    [muros, 4],
  ]) {
    const datos = new Uint8Array(n * 4).fill(128);
    for (let canal = 0; canal < 4 && desde + canal < TIRA.length; canal++) {
      for (let i = 0; i < n; i++) {
        datos[i * 4 + canal] = d[((desde + canal) * n + i) * 4];
      }
    }

    const t = lisa();
    t.image = { data: datos, width: lado, height: lado };
    t.anisotropy = Math.min(nitidez, LIVIANO ? 2 : 8);
    uniforme.value.dispose();
    uniforme.value = t;
  }
}

/** Uniforme que necesita un material para usar GLSL_SUELO. */
export function conectarSuelo(s) {
  s.uniforms.suelos = suelos;
}

// la pincelada no solo aclara u oscurece: lo oscuro se va al violeta y lo claro al dorado
const GLSL_PINCEL = `
vec3 pincel(float g) { return mix(vec3(.6, .68, .98), vec3(1.4, 1.3, 1.04), g); }`;

// elige el material del suelo por su color: pasto si es verde, arena si es cálido, asfalto si es oscuro
export const GLSL_SUELO = `${GLSL_PINCEL}
uniform sampler2D suelos;
float granoSuelo(vec3 c, vec2 p) {
  vec4 t = texture2D(suelos, p * .36);
  float claro = max(max(c.r, c.g), c.b) + .001;
  float verde = smoothstep(.02, .12, (c.g - max(c.r, c.b)) / claro);
  float calido = smoothstep(.22, .42, (c.r - c.b) / claro);
  float liso = mix(t.r, t.g, smoothstep(.07, .2, claro));
  return mix(mix(liso, t.b, calido), t.a, verde);
}
vec3 pintarSuelo(vec3 c, vec2 p) {
  float mancha = texture2D(suelos, p * .017).g; // manchones de varios metros, para que no se vea parejo
  vec3 k = pincel(granoSuelo(c, p)) * mix(vec3(.88, .92, 1.06), vec3(1.12, 1.07, .95), smoothstep(.3, .7, mancha));
  float gris = 1. - smoothstep(.08, .3, (max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b)) / (max(max(c.r, c.g), c.b) + .001));
  return mix(k, vec3(dot(k, vec3(.3, .59, .11))) * .42 + vec3(.56, .575, .61), gris * .75); // el adoquín sigue gris y con la pincelada más suave
}`;

// proyecta la textura según hacia dónde mira el muro; lo muy oscuro (vidrios, fierros) queda liso.
// La base del muro va en sombra fría y se aclara hacia arriba.
const GLSL_MURO = `${GLSL_PINCEL}
uniform sampler2D muros;
vec3 pintarMuro(vec3 c, vec3 p, vec3 n, float alto, float madera) {
  n = abs(n);
  vec2 q = n.y > .6 ? p.xz : n.x > n.z ? p.zy : p.xy;
  vec2 t = texture2D(muros, q * .376).rg;
  float g = mix(t.r, t.g, n.y > .6 ? 0. : madera);
  vec3 k = pincel(mix(.5, g, smoothstep(.02, .1, dot(c, vec3(.3, .59, .11)))));
  vec3 base = mix(vec3(.62, .64, .84), vec3(1.), smoothstep(-.1, 2.6, alto)) * mix(1., 1.1, smoothstep(3., 12., alto));
  return k * mix(base, vec3(1.), smoothstep(.5, .7, n.y));
}`;

/** Agrega grano de muro a los materiales pintados por vértice de la ciudad ya construida. */
export function texturizar(escena) {
  const hechos = new Set();
  for (const o of escena.children) {
    const m = o.material;
    const sirve = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && m?.isMeshLambertMaterial && m.vertexColors;
    if (!sirve || m.map || hechos.has(m)) {
      continue;
    }

    hechos.add(m);
    conGrano(m, m.userData.madera ? '1.' : '0.');
  }
}

/** Grano de muro; madera es la parte de tabla, en GLSL: 0 es estuco y 1 es madera. */
export const conGrano = (m, madera) =>
  pintar(m, { muros }, GLSL_MURO, `pintarMuro(diffuseColor.rgb, vSitio, vCara, vAlto, ${madera})`);

/** Grano de suelo para los pisos que ya traen su propio dibujo. */
export const conGranoSuelo = m =>
  pintar(m, { suelos }, GLSL_SUELO, 'pintarSuelo(diffuseColor.rgb, vSitio.xz)');

/** Multiplica el color del material por una expresión que puede usar el sitio, la cara y la altura sobre el suelo. */
function pintar(m, uniformes, funciones, expresion) {
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r);
    Object.assign(s.uniforms, uniformes, { terreno, extension });
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D terreno; uniform vec4 extension; varying vec3 vSitio, vCara; varying float vAlto;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvSitio = (modelMatrix * vec4(position, 1.)).xyz; vCara = mat3(modelMatrix) * normal; vAlto = vSitio.y - textureLod(terreno, (vSitio.xz - extension.xy) / extension.zw, 0.).r;',
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSitio, vCara; varying float vAlto;${funciones}`)
      .replace(
        '#include <alphamap_fragment>',
        `diffuseColor.rgb *= ${expresion};\n#include <alphamap_fragment>`,
      );
  };

  const clave = m.customProgramCacheKey();
  m.customProgramCacheKey = () => clave + expresion;
  m.needsUpdate = true;
  return m;
}
