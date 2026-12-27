// Junta piezas del kit de Blender en una sola malla con huesos.
import { cargarKit, tramo } from '../nucleo/kit.js';
import { THREE } from '../nucleo/motor3d.js';
import { suavizar } from '../nucleo/utilidades.js';
import { HUESOS, INDICE_HUESO } from './esqueleto.js';

let kit;

export async function cargarPersonajes() {
  kit = await cargarKit('personajes/gente.bin');
}

// cómo ensancha cada hueso al que lo sigue: [cuánto crece, centro, corrimiento al lado]
const ENSANCHE = (() => {
  const L = Array.from({ length: 15 }, () => [0, 0, 0]);
  L[INDICE_HUESO.raiz] = L[INDICE_HUESO.torso] = [1, 0, 0];
  for (const [s, l] of [
    [-1, 'I'],
    [1, 'D'],
  ]) {
    L[INDICE_HUESO['hom' + l]] = L[INDICE_HUESO['cod' + l]] = [0.3, s * 0.21, s * 0.16];
    L[INDICE_HUESO['cad' + l]] = [0.7, s * 0.097, s * 0.03];
  }

  return L;
})();

// proporción de héroe: antebrazos, manos y botas se agrandan mientras más lejos están del codo o la rodilla
const HEROE = new Map(
  [
    ['codI', 0.45, 0.28],
    ['codD', 0.45, 0.28],
    ['rodI', 0.26, 0.34],
    ['rodD', 0.26, 0.34],
    ['pieI', 0.26, 0.34],
    ['pieD', 0.26, 0.34],
  ].map(([n, cuanto, largo]) => {
    const [, , x, y] = HUESOS[INDICE_HUESO[n.replace('pie', 'rod')]];
    return [INDICE_HUESO[n], { x, y, cuanto, largo }];
  }),
);

function agrandar(p, i, hueso) {
  const h = HEROE.get(hueso);
  if (h) {
    const k = 1 + h.cuanto * suavizar(0, h.largo, h.y - p[i + 1]);
    p[i] = h.x + (p[i] - h.x) * k;
    p[i + 2] *= k;
  }
}

/** Malla de un personaje: piezas del kit, el color de cada zona y qué tan ancho es. */
export function armar(piezas, colores, ancho = 1, nivel = 0) {
  const T = piezas.map(n => tramo(kit, n, nivel));
  const total = T.reduce((n, t) => n + t.v, 0);
  const pos = new Float32Array(total * 3);
  const nor = new Int8Array(total * 3);
  const col = new Uint16Array(total * 3);
  const hueso = new Uint8Array(total * 4);
  const peso = new Uint8Array(total * 4);
  const ind = new Uint16Array(T.reduce((n, t) => n + t.i, 0));
  const escala = kit.tope / 32767;
  const tonos = kit.zonas.map(z => new THREE.Color(colores[z] ?? (z[0] === '#' ? z : '#ff00ff')).toArray());
  const mas = ancho - 1;
  let v = 0;
  let i = 0;
  for (const t of T) {
    for (let k = 0; k < t.i; k++) {
      ind[i++] = kit.indices[t.i0 + k] + v;
    }

    nor.set(kit.normal.subarray(t.v0 * 3, (t.v0 + t.v) * 3), v * 3);
    for (let o = t.v0; o < t.v0 + t.v; o++, v++) {
      const a = kit.hueso[o * 2];
      const b = kit.hueso[o * 2 + 1];
      const p = kit.peso[o] / 255;
      const [x, y, z] = [0, 1, 2].map(k => kit.posicion[o * 3 + k] * escala);
      const A = ENSANCHE[a];
      const B = ENSANCHE[b];
      const crece = (h, q) => mas * (h[0] * (q - h[1]) + h[2]);
      pos[v * 3] = x + crece(A, x) * p + crece(B, x) * (1 - p);
      pos[v * 3 + 1] = y;
      pos[v * 3 + 2] = z * (1 + mas * (A[0] * p + B[0] * (1 - p)));
      agrandar(pos, v * 3, p > 0.5 ? a : b);
      const c = tonos[kit.zona[o] & 127]; // el bit que queda fuera era del contorno, que ya no se usa
      const s = Math.min(1, kit.sombra[o] / 170) * 65535;
      for (let k = 0; k < 3; k++) {
        col[v * 3 + k] = c[k] * s;
      }

      hueso[v * 4] = a;
      hueso[v * 4 + 1] = b;
      peso[v * 4] = kit.peso[o];
      peso[v * 4 + 1] = 255 - kit.peso[o];
    }
  }

  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(ind, 1));
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(hueso, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(peso, 4, true));
  return g;
}
