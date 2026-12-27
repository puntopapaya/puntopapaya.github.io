// Equipo de audio de la banda.
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { solido } from '../nucleo/solidos.js';
import { PI } from '../nucleo/utilidades.js';
import { ESC, GIRO, lugar, malla, piso } from './lugar.js';

export function armarSonido(escena) {
  // parlantes, monitores, amplificadores y consola; va antes de anotar los sólidos
  const p = new Pieza();
  const N = '#23272a';
  const R = '#3f464b';
  const G = '#8f979b';
  const en = (x, z) => [x, 0, z];

  const cono = (r, x, y, z) => {
    p.add(new THREE.CylinderGeometry(r, r, 0.02, 18).rotateX(PI / 2), '#15181a', x, y, z);
    p.add(
      new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.03, 12).rotateX(PI / 2),
      '#59626a',
      x,
      y,
      z - 0.004,
    );
  };

  for (const s of [-1, 1]) {
    const [x, y, z] = en(s * 6.3, -1.7); // cada lado: dos subwoofers y dos cajas arriba
    for (const k of [0, 1]) {
      p.caja(1.1, 0.62, 0.8, x, y + 0.02 + k * 0.64, z, N);
      p.caja(1, 0.52, 0.02, x, y + 0.07 + k * 0.64, z - 0.41, R);
      cono(0.22, x - 0.24, y + 0.33 + k * 0.64, z - 0.425);
      cono(0.22, x + 0.24, y + 0.33 + k * 0.64, z - 0.425);
    }

    for (const k of [0, 1]) {
      p.caja(0.68, 0.78, 0.55, x, y + 1.31 + k * 0.8, z, N);
      p.caja(0.6, 0.7, 0.02, x, y + 1.35 + k * 0.8, z - 0.285, R);
      cono(0.2, x, y + 1.6 + k * 0.8, z - 0.3);
      p.caja(0.34, 0.12, 0.02, x, y + 1.88 + k * 0.8, z - 0.3, '#15181a');
    }

    solido(
      [
        [x - 0.55, z - 0.4],
        [x + 0.55, z - 0.4],
        [x + 0.55, z + 0.4],
        [x - 0.55, z + 0.4],
      ].map(q => lugar(...q)),
      piso() + 2.9,
    );
  }

  for (const X of [-3.1, -0.8, 1.1, 3.4]) {
    const [x, y, z] = en(X, X < -3 ? -2 : -3.1);
    p.caja(0.62, 0.3, 0.42, x, y, z, N, -0.5);
    p.caja(0.54, 0.24, 0.02, x, y + 0.08, z + 0.2, R, -0.5);
  } // monitores de piso

  for (const [X, w, h] of [
    [3.7, 0.72, 1.05],
    [2.1, 0.7, 0.62],
  ]) {
    const [x, y, z] = en(X, 1.3);
    p.caja(w, h, 0.38, x, y + 0.04, z, N);
    p.caja(w - 0.08, h * 0.72, 0.02, x, y + 0.08, z - 0.2, R);
    p.caja(w - 0.08, h * 0.14, 0.02, x, y + h * 0.84, z - 0.2, '#c9a24c');
  } // amplificadores

  for (const X of [-2.3, -3.2, -4.1]) {
    const [x, y, z] = en(X, X < -4 ? -1.35 : -1.1);
    p.cil(0.15, 0.17, 0.03, x, y, z, N, 12);
    p.cil(0.012, 0.012, 1.32, x, y, z, G, 6);
    p.add(new THREE.SphereGeometry(0.042, 10, 8), R, x, y + 1.34, z + 0.02);
  } // micrófonos de los bronces

  {
    const [x, y, z] = en(-7.6, 1.2);
    p.caja(1.5, 0.05, 0.75, x, y + 0.8, z, '#5b4a3c');
    for (const a of [-0.65, 0.65]) {
      for (const b of [-0.3, 0.3]) {
        p.caja(0.05, 0.8, 0.05, x + a, y, z + b, G);
      }
    }

    p.caja(1.15, 0.12, 0.6, x, y + 0.85, z, N, 0.08);
    for (let i = 0; i < 12; i++) {
      p.caja(
        0.03,
        0.03,
        0.09,
        x - 0.5 + i * 0.09,
        y + 0.97,
        z - 0.12 + ((i * 5) % 4) * 0.06,
        i % 4 ? '#e8e6df' : '#e0563a',
      );
    }
  } // consola

  {
    const [x, y, z] = en(0, 1.2);
    p.caja(2.7, 0.03, 2.3, x, y + 0.01, z, '#6d3a30');
  } // alfombra de la batería

  for (const [a, b, c, d] of [
    [-6.3, -1.2, -6.3, 1.2], [6.3, -1.2, 6.3, 1.9], [-.8, -2.8, -.8, -.3], [1.1, -2.8, 1.1, -.3],
  ]) {
    const [x, y, z] = en((a + c) / 2, (b + d) / 2);
    const l = Math.hypot(c - a, d - b);
    p.caja(a === c ? 0.035 : l, 0.02, a === c ? l : 0.035, x, y + 0.02, z, '#1b1e20');
  } // cables

  const m = malla(p, escena, 'sonido');
  m.position.set(ESC.x, piso(), ESC.z);
  m.rotation.y = GIRO;
}
