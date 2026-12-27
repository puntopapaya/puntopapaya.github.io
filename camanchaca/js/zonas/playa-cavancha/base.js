// Herramientas de la Playa Cavancha.
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { marco } from '../baquedano/marco.js';
import { orilla } from './playa.js';

export const B = '#f1efe8';
export const G = '#33373a';
export const VIE2 = '#8b7152';
export const TAB = '#8a6a4a';
const UP = new THREE.Vector3(0, 1, 0);

export function aire(i, d) {
  const a = orilla[Math.max(0, i - 2)];
  const b = orilla[Math.min(orilla.length - 1, i + 2)];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const q = orilla[i];
  return [q[0] + ((b[1] - a[1]) / L) * d, q[1] - ((b[0] - a[0]) / L) * d];
}

export function porZ(z, d) {
  let m = 0;
  let D = 1e9;
  orilla.forEach((q, i) => {
    const e = Math.abs(q[1] - z);
    if (e < D) {
      D = e;
      m = i;
    }
  });
  return aire(m, d);
}

export const TORRES = [
  [1520, 27, .2], [1668, 30, .1], [1868, 33, 0], [2020, 34, -.1], [2150, 34, -.3],
];

export const cel = new Map();

export function P(x, z) {
  const k = Math.floor(x / 160) + ',' + Math.floor(z / 160);
  if (!cel.has(k)) {
    cel.set(k, new Pieza());
  }

  return cel.get(k);
}

export const Q = (x, z, r = 0) => Object.assign(marco(P(x, z), x, z, r), { y: altura(x, z), x, z, r });

const en = (q, u, w) => [
  q.x + u * Math.cos(q.r) + w * Math.sin(q.r),
  q.z - u * Math.sin(q.r) + w * Math.cos(q.r),
];

export const bloque = (q, a, b, h) =>
  solido(
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(u => en(q, ...u)),
    h,
  );

export function palo(q, a, b, r, c, n = 6) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const l = d.length();
  q.add(
    new THREE.CylinderGeometry(r, r, l, n)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()))
      .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2),
    c,
    0,
    0,
    0,
  );
}

export function plancha(q, V, c) {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([V[0], V[1], V[2], V[0], V[2], V[3]].flat(), 3),
  );
  q.add(g, c, 0, 0, 0);
}
