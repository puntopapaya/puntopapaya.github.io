// Herramientas de Playa Brava.
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { marco } from '../baquedano/marco.js';
import { puntoEn, punto } from './trazado.js';

export const B = '#f3f1ea';
export const G = '#33373a';

export const rectP = (x, z, w, d, r) =>
  [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([u, v]) => [
    x + (u * Math.cos(r) + v * Math.sin(r)) / 2,
    z + (-u * Math.sin(r) + v * Math.cos(r)) / 2,
  ]);

export const TILES = [];

// objetos por zona de 160 m
export const cel = new Map();

export function P(x, z) {
  const k = Math.floor(x / 160) + ',' + Math.floor(z / 160);
  if (!cel.has(k)) {
    cel.set(k, new Pieza());
  }

  return cel.get(k);
}

export function Q(s, d, giro = 0) {
  const [x, z] = punto(s, d);
  const [, , nx, nz] = puntoEn(s);
  const r = Math.atan2(nx, nz) + giro;
  const m = marco(P(x, z), x, z, r);
  return Object.assign(m, {
    y: altura(x, z),
    x,
    z,
    r,
    esf: (R, u, y, w, c, sy = 1, sg = 10) =>
      m.add(new THREE.SphereGeometry(R, sg, 8).scale(1, sy, 1), c, u, y, w),
    dos: (w, h, d, u, y, v, c) =>
      m.add(
        new THREE.ExtrudeGeometry(
          new THREE.Shape([
            new THREE.Vector2(-w / 2, 0),
            new THREE.Vector2(w / 2, 0),
            new THREE.Vector2(0, h),
          ]),
          { depth: d, bevelEnabled: false },
        ).translate(0, 0, -d / 2),
        c,
        u,
        y,
        v,
      ),
  });
} // en este marco +z mira al mar y +x al sur

// pileta con chorros, roca central, banderas y letras
export const chorros = [];
