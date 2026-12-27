// Instrumentos.
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { PI } from '../nucleo/utilidades.js';

export function guitarra(col, bajo) {
  const p = new Pieza();
  const L = bajo ? 0.95 : 0.78;
  p.add(new THREE.SphereGeometry(0.17, 14, 10).scale(1, 1.05, 0.22), col, 0, 0, 0);
  p.add(new THREE.SphereGeometry(0.13, 14, 10).scale(1, 1, 0.22), col, 0.17, 0.02, 0);
  if (!bajo) {
    p.add(new THREE.SphereGeometry(0.12, 12, 8).scale(1.15, 0.8, 0.2), '#e6e4dc', 0.06, -0.02, 0.018);
  }

  p.caja(L, 0.045, 0.035, 0.2 + L / 2, 0, 0.02, '#5b3a22');
  p.caja(0.15, 0.08, 0.03, 0.2 + L, -0.02, 0.015, '#2a1c12');
  p.caja(0.1, 0.09, 0.015, -0.02, -0.045, 0.045, '#17181a');
  return p;
}

export function bateria() {
  const p = new Pieza();
  const R = '#c8641e';
  const B = '#f1ede2';
  const M = '#d9b14a';
  p.add(new THREE.CylinderGeometry(0.34, 0.34, 0.42, 22).rotateX(PI / 2), R, 0, 0.36, -0.55);
  p.add(new THREE.CylinderGeometry(0.33, 0.33, 0.43, 22).rotateX(PI / 2), B, 0, 0.36, -0.555);
  for (const [x, y, z, r, h] of [
    [-.27, .74, -.5, .17, .2], [.2, .74, -.5, .18, .22], [.62, .22, -.1, .24, .4],
    [-.52, .52, -.12, .2, .14],
  ]) {
    p.cil(r, r, h, x, y, z, R, 18);
    p.cil(r * 0.97, r * 0.97, 0.012, x, y + h, z, B, 18);
  }

  for (const [x, y, z, r] of [
    [-0.85, 1.18, -0.45, 0.25],
    [0.82, 1.25, -0.4, 0.28],
    [-0.82, 0.86, -0.02, 0.18],
  ]) {
    p.cil(0.012, 0.012, y, x, 0, z, '#b9bfc2', 6);
    p.cil(r, 0.03, 0.03, x, y, z, M, 20);
  }

  p.cil(0.17, 0.17, 0.06, 0, 0.5, 0.35, '#1b1d1f', 14);
  p.cil(0.03, 0.03, 0.5, 0, 0, 0.35, '#8f979b', 8);
  return p;
}

export function micro() {
  const p = new Pieza();
  p.cil(0.16, 0.18, 0.03, 0, 0, 0, '#23272a', 14);
  p.cil(0.013, 0.013, 1.45, 0, 0, 0, '#8f979b', 6);
  p.add(new THREE.SphereGeometry(0.045, 10, 8), '#3a4045', 0, 1.47, 0.02);
  return p;
}

export function trompeta(M) {
  const p = new Pieza();
  p.add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8).rotateX(PI / 2), M, 0, 0, 0.22);
  p.add(new THREE.CylinderGeometry(0.085, 0.015, 0.16, 16).rotateX(PI / 2), M, 0, 0, 0.52);
  p.caja(0.03, 0.1, 0.16, 0, -0.05, 0.22, M);
  return p;
}

export function trombon() {
  const p = new Pieza();
  const M = '#e2b84a';
  for (const y of [0, -0.13]) {
    p.add(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 8).rotateX(PI / 2), M, 0.03, y, 0.48);
  }

  p.caja(0.024, 0.15, 0.024, 0.03, -0.14, 0.95, M);
  p.add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8).rotateX(PI / 2), M, -0.07, 0.07, 0.12);
  p.add(new THREE.CylinderGeometry(0.13, 0.02, 0.24, 18).rotateX(PI / 2), M, -0.07, 0.07, 0.46);
  p.caja(0.11, 0.02, 0.02, -0.02, 0.035, 0.1, M);
  return p;
}
