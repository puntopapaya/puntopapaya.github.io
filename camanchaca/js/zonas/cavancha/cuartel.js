// Cuartel y su reja.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { arco } from '../baquedano/base.js';
import { marco } from '../baquedano/marco.js';
import { B, libre, linea } from './base.js';

// Cuartel General de la VI División: dos pisos blancos con cinta azul, torreón central con arco y cubierta de pizarra
export function cuartel(p, W) {
  const q = marco(p, 0, 0, 0);
  const g = marco(W, 0, 0, 0);
  const A = '#8fa7c6';
  const L = 91;
  q.caja(L, 8.6, 13.4, 0, 0, -6.7, '#f1f1ee');
  q.caja(L, 3, 13.4, 0, -3, -6.7, A);
  q.caja(L + 0.1, 1, 0.14, 0, 0, 0.04, A);
  q.caja(L + 0.2, 0.3, 0.3, 0, 4.2, 0.08, '#dfe3e8');
  q.caja(L + 0.6, 0.5, 14, 0, 8.6, -6.7, '#e6e9ec');
  q.caja(L + 0.7, 0.16, 14.2, 0, 9.05, -6.7, A);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const x = s * (6 + i * 3.4);
      for (const y of [1.3, 5.3]) {
        q.caja(1.6, 2.4, 0.1, x, y - 0.2, 0.04, '#c9d3df');
        g.caja(1.15, 2, 0.1, x, y, 0.08, '#5a4638');
        q.caja(0.07, 2, 0.06, x, y, 0.15, B);
        q.caja(1.15, 0.07, 0.06, x, y + 1.25, 0.15, B);
      }
    }
  }

  for (const s of [-1, 1]) {
    q.caja(0.5, 8.6, 0.3, s * (L / 2 - 0.4), 0, 0.1, '#dfe3e8');
  }

  q.caja(8.4, 11.4, 15, 0, 0, -6.4, '#f4f4f1');
  q.caja(9, 0.5, 15.6, 0, 11.4, -6.4, '#dfe3e8');
  q.caja(8.5, 1, 0.1, 0, 0, 1.14, A);
  arco(q, 3.4, 3.7, 0, 0.1, 1.05, A, 0.16);
  arco(g, 2.8, 3.3, 0, 0.1, 1.18, '#39475a', 0.08);
  arco(q, 5.2, 4.5, 0, 5.3, 1.05, A, 0.16);
  arco(g, 4.6, 4.1, 0, 5.4, 1.18, '#4c5a68', 0.08);
  for (const x of [-1.2, 0, 1.2]) {
    q.caja(0.1, 3.6, 0.08, x, 5.4, 1.32, B);
  }

  q.caja(4.6, 0.1, 0.08, 0, 7.4, 1.32, B);
  q.add(new THREE.CylinderGeometry(2, 6.4, 2.6, 4, 1).rotateY(PI / 4), '#59606a', 0, 13.2, -3);
  q.caja(2.9, 1.2, 2.9, 0, 14.4, -3, B);
  q.add(new THREE.ConeGeometry(2.6, 1.5, 4).rotateY(PI / 4), '#59606a', 0, 16.3, -3);
  mastil(p, 0, 16.8, -3, 6, 1);
  mastil(p, -3, 9, 1.6, 6, 1);
  for (let x = -45; x <= 45; x += 1.5) {
    if (Math.abs(x) > 4.6) {
      q.caja(0.85, 0.75, 0.4, x, 9.2, 0.05, '#f1f1ee');
    }
  }

  for (let i = 0; i < 6; i++) {
    q.caja(0.9, 0.9, 0.4, -3.9 + i * 1.56, 11.9, 1.2, '#f4f4f1');
    for (const s of [-1, 1]) {
      q.caja(0.4, 0.9, 0.9, s * 4.3, 11.9, 0.4 - i * 2.4, '#f4f4f1');
    }
  }

  for (const s of [-1, 1]) {
    q.caja(4, 10.6, 1, s * 42, 0, 0.3, '#f4f4f1');
    arco(g, 1.6, 2.6, s * 42, 5.2, 0.82, '#5a4638', 0.08);
    for (const u of [-1.6, 0, 1.6]) {
      q.caja(0.8, 0.7, 1, s * 42 + u, 10.6, 0.3, '#f4f4f1');
    }

    q.caja(1.3, 2.6, 1.3, s * 6.2, -0.2, 2.6, '#f4f4f1');
    q.caja(0.8, 1.9, 0.1, s * 6.2, 0, 3.26, '#39475a');
    q.add(new THREE.ConeGeometry(1.15, 0.8, 4).rotateY(PI / 4), A, s * 6.2, 2.8, 2.6);
    q.add(new THREE.CylinderGeometry(0.13, 0.19, 2.1, 9).rotateX(1.35), '#2f3338', s * 9.5, 0.95, 3.4);
    for (const u of [-0.45, 0.45]) {
      q.add(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 12).rotateZ(PI / 2), '#5a4636', s * 9.5 + u, 0.5, 2.8);
    }
  }

  return 9.2;
}

function mastil(p, x, y, z, h, c) {
  p.cil(0.06, 0.09, h, x, y, z, '#e8e8e4', 7);
  if (c) {
    p.caja(1.9, 0.62, 0.05, x + 1, y + h - 0.7, z, '#f4f3ee');
    p.caja(1.9, 0.62, 0.05, x + 1, y + h - 1.3, z, '#cf3527');
    p.caja(0.64, 0.62, 0.06, x + 0.35, y + h - 0.7, z, '#26488f');
  }
}

/** Cuartel: murete blanco bajo y barrotes altos en punta, que dejan ver el jardín. */
export function rejaDelCuartel() {
  // cuartel: murete blanco bajo y barrotes altos en punta, que dejan ver el jardín
  const K = '#71849c';

  const alta = (x, y, z, r, u) => {
    const q = marco(libre, x, z, r);
    q.caja(u + 0.02, 0.75, 0.24, 0, y - 0.3, 0, '#e9e7e0');
    q.caja(0.11, 3.05, 0.11, -u / 2, y + 0.4, 0, K);
    for (const h of [0.75, 2.75]) {
      q.caja(u, 0.06, 0.05, 0, y + h, 0, K);
    }

    for (let i = 0; i < 11; i++) {
      q.caja(0.028, 2.75, 0.028, -u / 2 + ((i + 1) * u) / 12, y + 0.5, 0, K);
    }
  };

  linea(
    [
      [684.6, 1791],
      [685, 1824],
      [693, 1862],
    ],
    3.2,
    alta,
  );
  linea(
    [
      [693, 1862],
      [693, 1918],
    ],
    3.2,
    alta,
  );
}
