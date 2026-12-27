// Faroles antiguos.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { B, VE } from './base.js';

const RO = '#8c3b2c';

// faroles del paseo (q: marco local con altura y)
export function farolCampana(q) {
  q.caja(0.6, 0.5, 0.6, 0, q.y - 0.1, 0, VE);
  q.caja(0.44, 0.9, 0.44, 0, q.y + 0.4, 0, RO);
  q.cil(0.11, 0.15, 4.6, 0, q.y + 1.3, 0, RO, 8);
  q.cil(0.06, 0.09, 1.7, 0, q.y + 5.9, 0, B, 7);
  q.add(new THREE.ConeGeometry(0.07, 0.7, 6), B, 0, q.y + 7.9, 0);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    q.caja(a ? 1.15 : 0.07, 0.07, b ? 1.15 : 0.07, a * 0.57, q.y + 5.9, b * 0.57, B);
    q.add(new THREE.CylinderGeometry(0.09, 0.3, 0.42, 10), '#fbfaf4', a * 1.1, q.y + 5.62, b * 1.1);
    q.cil(0.07, 0.07, 0.08, a * 1.1, q.y + 5.34, b * 1.1, '#e9d9a0', 6);
    q.add(
      new THREE.CylinderGeometry(0.016, 0.016, 1.6, 4).rotateZ(a * 0.8).rotateX(-b * 0.8),
      '#d9d9d4',
      a * 0.56,
      q.y + 6.5,
      b * 0.56,
    );
  }
}

export function farolCuatro(q) {
  q.caja(0.66, 0.35, 0.66, 0, q.y - 0.1, 0, '#6d655a');
  q.caja(0.46, 1.05, 0.46, 0, q.y + 0.25, 0, RO);
  q.caja(0.58, 0.12, 0.58, 0, q.y + 1.3, 0, '#a45a48');
  q.caja(0.26, 3.5, 0.26, 0, q.y + 1.4, 0, RO);
  q.caja(0.36, 0.3, 0.36, 0, q.y + 3.6, 0, B);
  q.caja(0.32, 0.9, 0.32, 0, q.y + 4.8, 0, B);
  q.cil(0.04, 0.05, 1, 0, q.y + 5.7, 0, B, 5);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    q.add(
      new THREE.CylinderGeometry(0.07, 0.07, 1.35, 7).rotateZ(a ? PI / 2 : 0).rotateX(b ? PI / 2 : 0),
      B,
      a * 0.75,
      q.y + 5.72,
      b * 0.75,
    );
    q.add(
      new THREE.CylinderGeometry(0.04, 0.04, 1, 5).rotateZ(-a * 0.85).rotateX(b * 0.85),
      B,
      a * 0.45,
      q.y + 5.35,
      b * 0.45,
    );
    q.caja(0.5, 0.1, 0.4, a * 1.35, q.y + 5.55, b * 1.35, '#2d3134');
    q.caja(0.42, 0.03, 0.32, a * 1.35, q.y + 5.52, b * 1.35, '#f4eec8');
  }
}
