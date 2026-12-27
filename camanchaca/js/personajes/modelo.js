// Cuerpo articulado: huesos y formas básicas.
import { THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { cl } from './rasgos.js';

export function suavizar(a, b, x) {
  const t = cl((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// huesos: nombre, padre, posición de reposo
export const HUESOS = [
  ['raiz', -1, 0, .86, 0], ['torso', 0, 0, .98, 0], ['cabeza', 1, 0, 1.4, 0], ['homI', 1, -.19, 1.31, 0],
  ['codI', 3, -.235, 1.06, 0], ['homD', 1, .19, 1.31, 0], ['codD', 5, .235, 1.06, 0],
  ['cadI', 0, -.095, .84, 0], ['rodI', 7, -.1, .46, 0], ['pieI', 8, -.1, .09, 0],
  ['cadD', 0, .095, .84, 0], ['rodD', 10, .1, .46, 0], ['pieD', 11, .1, .09, 0],
  ['carga', 1, 0, 1.1, -.16], ['frente', 1, 0, 1.15, 0],
];

export const INDICE_HUESO = Object.fromEntries(HUESOS.map((h, i) => [h[0], i]));

// finura de las formas redondas: 1 es la completa
export const molde = { finura: 1 };
const lados = n => Math.max(6, Math.round(n * molde.finura));

export class Cuerpo {
  constructor() {
    this.P = [];
    this.N = [];
    this.C = [];
    this.I = [];
    this.W = [];
    this.B = [];
    this.b = 1;
  }
  // w: un hueso, o una función (x, y, z) => [hueso a, hueso b, cuánto de b]
  add(g, c, w) {
    if (g.index) {
      g = g.toNonIndexed();
    }

    const p = g.attributes.position;
    const n = g.attributes.normal;
    const k = new THREE.Color(c);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const [a, b, t] = typeof w === 'function' ? w(x, y, z) : [w, 0, 0];
      this.P.push(x, y, z);
      this.N.push(n.getX(i), n.getY(i), n.getZ(i));
      this.C.push(k.r, k.g, k.b);
      this.B.push(this.b);
      this.I.push(a, b, 0, 0);
      this.W.push(1 - t, t, 0, 0);
    }

    return this;
  }
  esf(r, x, y, z, c, w, s = [1, 1, 1], rot = [0, 0, 0], n = 12) {
    return this.add(
      new THREE.SphereGeometry(r, lados(n), Math.max(5, Math.round(n * 0.75 * molde.finura)))
        .scale(...s)
        .rotateX(rot[0])
        .rotateY(rot[1])
        .rotateZ(rot[2])
        .translate(x, y, z),
      c,
      w,
    );
  }
  caja(a, b, d, x, y, z, c, w, rot = [0, 0, 0]) {
    return this.add(
      new THREE.BoxGeometry(a, b, d).rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(x, y, z),
      c,
      w,
    );
  }
  cil(r0, r1, h, x, y, z, c, w, rot = [0, 0, 0], n = 10) {
    return this.add(
      new THREE.CylinderGeometry(r0, r1, h, lados(n))
        .rotateX(rot[0])
        .rotateY(rot[1])
        .rotateZ(rot[2])
        .translate(x, y, z),
      c,
      w,
    );
  }
  // manga continua: anillos [x, y, z, radio x, radio z]
  tubo(L, c, w, n = 12) {
    n = lados(n);
    const P = [];
    const I = [];
    for (const [x, y, z, a, b] of L) {
      for (let i = 0; i < n; i++) {
        const t = (i / n) * 2 * PI;
        P.push(x + Math.cos(t) * a, y, z + Math.sin(t) * b);
      }
    }

    for (let k = 0; k < L.length - 1; k++) {
      for (let i = 0; i < n; i++) {
        const a = k * n + i;
        const b = k * n + ((i + 1) % n);
        I.push(a, b, a + n, b, b + n, a + n);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    if (L[0][1] < L[1][1]) {
      I.reverse();
    }

    g.setIndex(I);
    g.computeVertexNormals();
    return this.add(g, c, w);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setAttribute('borde', new THREE.Float32BufferAttribute(this.B, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.I, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.W, 4));
    return g;
  }
}
