// Herramientas de la Plaza 21 de Mayo.
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';

export const B = '#f5f3ec';
export const V = '#2f3f47';
export const ROJO = '#a5402f';
export const CR = '#e9dfc2';
export const AZ = '#2a3f8f';
export const MAD = '#8a5a34';
export const GB = [new Pieza(), new Pieza()];
export const alza = (x, z) => Math.max(0.6, altura(x, z));

export const suma = (G, P, x, y, z, r) =>
  P.forEach((Q, i) => {
    if (!Q.P.length) {
      return;
    }

    const v = Q.geo().applyMatrix4(new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z)).attributes;
    for (const [d, s] of [
      [G[i].P, v.position.array],
      [G[i].N, v.normal.array],
      [G[i].C, v.color.array],
    ]) {
      for (let j = 0; j < s.length; j++) {
        d.push(s[j]);
      }
    }
  });
