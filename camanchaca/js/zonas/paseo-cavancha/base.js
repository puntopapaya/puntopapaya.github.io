// Herramientas del Paseo Cavancha.
import { cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { CRUCES, enVia, lejos } from './trazado.js';

export const MAD = '#9a7048';
export const MAO = '#5b3d28';
export const G = '#33373a';

// objetos, agrupados por zona para que solo se dibujen los cercanos
export const cel = new Map();

export function P(x, z) {
  const k = Math.floor(x / 160) + ',' + Math.floor(z / 160);
  if (!cel.has(k)) {
    cel.set(k, new Pieza());
  }

  return cel.get(k);
}

export function Q(x, z, r = 0) {
  const p = P(x, z);
  return Object.assign(marco(p, x, z, r), { y: altura(x, z) });
}

export const rect = (x, z, r, a, b, h) =>
  solido(
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([u, w]) => [x + u * Math.cos(r) + w * Math.sin(r), z - u * Math.sin(r) + w * Math.cos(r)]),
    altura(x, z) + h,
  );

export function banca(x, z, r) {
  if (enVia(x, z)) {
    return;
  }

  const q = Q(x, z, r);
  for (const u of [-0.75, 0.75]) {
    q.caja(0.09, 0.42, 0.5, u, q.y, 0, G);
    q.caja(0.09, 0.5, 0.07, u, q.y + 0.42, -0.24, G);
  }

  for (let i = 0; i < 4; i++) {
    q.caja(1.9, 0.05, 0.11, 0, q.y + 0.42, -0.17 + i * 0.13, MAD);
  }

  for (let i = 0; i < 3; i++) {
    q.caja(1.9, 0.11, 0.05, 0, q.y + 0.54 + i * 0.15, -0.27, MAD);
  }
}

export function lampara(x, z, r) {
  const q = Q(x, z, r);
  q.cil(0.06, 0.1, 6.4, 0, q.y, 0, '#eef0f0', 7);
  for (const s of [-1, 1]) {
    q.add(
      new THREE.TorusGeometry(0.7, 0.04, 5, 8, PI / 2).rotateZ(s > 0 ? 0 : PI / 2),
      '#eef0f0',
      s * 0,
      q.y + 6.1,
      0,
    );
    q.caja(0.6, 0.07, 0.22, s * 0.95, q.y + 6.7, 0, '#dfe6ea');
  }

  q.caja(0.9, 0.04, 0.55, 0, q.y + 7, 0, '#22364f', 0, -0.35);
}

export const estorba = (x, z, d = 3.4) => cebraCerca(x, z, 14, 2.8) || CRUCES.some(c => lejos(c, x, z) < d);
