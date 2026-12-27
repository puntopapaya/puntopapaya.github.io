// Hotel, juzgado y edificios vecinos.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { baranda, puerta, ventana } from '../baquedano/base.js';
import { casa } from '../baquedano/casona.js';
import { marco } from '../baquedano/marco.js';
import { AZ, B, MAD, V } from './base.js';
import { mastil } from './monumentos.js';

// Hotel Gavina: torre blanca de 12 pisos, aleta azul, cilindro gris con ventanales curvos y balcones escalonados
export function gavina(p) {
  const P = 3.1;
  const H = 12 * P;
  const W = '#ecebe6';
  const G = '#8e8b86';
  const q = marco(p, 0, 0, 0);
  q.caja(9.5, H + 1.2, 15, 7.4, 0, -8.2, W);
  q.caja(9.9, 0.5, 15.4, 7.4, H + 1.2, -8.2, '#d8d6cf');
  q.caja(8, H - 4, 13, -6.4, 0, -8.5, W);
  q.caja(8.3, 0.5, 13.3, -6.4, H - 4, -8.5, '#d8d6cf');
  q.caja(2.2, H + 5.5, 12, 1.6, 0, -5.4, AZ);
  p.cil(3.5, 3.5, H + 3.6, -1.9, 0, -2.6, G, 26);
  p.cil(3.7, 3.7, 0.5, -1.9, H + 3.6, -2.6, AZ, 26);
  p.cil(0.06, 0.1, 7, 1.6, H + 5.5, -6, '#777', 6);
  for (let i = 1; i <= 12; i++) {
    const y = i * P - 0.2;
    p.add(
      new THREE.CylinderGeometry(3.56, 3.56, 1.45, 22, 1, true, -1.35, 2.7),
      '#55788c',
      -1.9,
      y + 0.75,
      -2.6,
    );
    for (let k = 0; k <= 6; k++) {
      const a = -1.35 + k * 0.45;
      p.caja(0.09, 1.45, 0.09, -1.9 + Math.sin(a) * 3.58, y, -2.6 + Math.cos(a) * 3.58, W, a);
    }
  }

  for (let i = 0; i < 12; i++) {
    const y = i * P + 0.9;
    if (i > 9) {
      q.caja(6, 1.1, 0.1, 7, y + 0.3, -0.66, '#4f6f82');
    } else if (i) {
      q.caja(1.1, 1, 0.1, 5, y + 0.3, -0.66, '#4f6f82');
    } // frente casi ciego

    if (i) {
      for (let k = 0; k < 4; k++) {
        const z = -2.4 - k * 3.7;
        const R = marco(p, 12.15, z, PI / 2);
        R.caja(2.6, 2.1, 0.1, 0, y - 0.6, 0.04, V);
        const o = 1.3 + (k % 2) * 0.5;
        R.caja(3.1, 0.18, o, 0, y - 0.8, o / 2, '#dddcd6');
        R.caja(3.1, 0.95, 0.12, 0, y - 0.7, o, W);
        for (const s of [-1, 1]) {
          R.caja(0.12, 0.95, o, s * 1.5, y - 0.7, o / 2, W);
        }
      }
    }

    if (i && i < 11) {
      for (let k = 0; k < 3; k++) {
        const z = -4 - k * 3.9;
        const R = marco(p, -10.4, z, -PI / 2);
        R.caja(2.4, 2, 0.1, 0, y - 0.5, 0.04, V);
        R.caja(3, 0.95, 1.1, 0, y - 0.75, 0.6, W);
      }
    }

    const A = marco(p, 0, -15.8, PI);
    for (const x of [-10, -5, 4, 8]) {
      if (i) {
        A.caja(2.6, 2, 0.1, x, y - 0.5, 0.04, V);
        A.caja(3.2, 0.95, 1.1, x, y - 0.75, 0.6, W);
      }
    }
  }

  // recepción baja con cenefa azul y puertas azules, y salón de dos pisos a la izquierda
  q.caja(24, 4.4, 9, 7, 0, 3.2, W);
  q.caja(24.4, 0.7, 9.4, 7, 4.4, 3.2, AZ);
  for (let i = 0; i < 7; i++) {
    q.caja(0.6, 3.4, 0.5, -2 + i * 1.5, 0, 7.9, i % 2 ? AZ : W);
  }

  q.caja(8, 2.8, 0.1, 13, 0.3, 7.75, '#3b4f5a');
  q.caja(9, 0.35, 6, 14, 3.6, 10.6, AZ);
  for (const x of [10, 18]) {
    q.caja(0.45, 3.6, 0.45, x, 0, 13.2, AZ);
  }

  q.caja(16, 8, 14, -13, 0, -4, W);
  q.caja(36, 6, 22, -3, -6, -5, '#b5ada0');
  q.caja(16.4, 0.7, 14.4, -13, 8, -4, AZ);
  for (let i = 0; i < 5; i++) {
    q.caja(1.2, 1.7, 0.1, -19 + i * 2, 5.4, 3.05, V);
  }

  return H + 1.5;
}

// casas y edificios de J. J. Pérez y Patricio Lynch
export function juzgado(m, p, W, f) {
  // galería alta corrida que da la vuelta a la esquina
  const h = casa(m, p, W, {
    bajo: 'por',
    alto: 'gal',
    c: '#7186a6',
    t: B,
    m: B,
    g: B,
    k: '#5d7499',
    b: 'vvPv',
    s: 'vvPv',
    n: 5,
    f,
    lado: 'd',
    reja: '#e9e7df',
    ct: '#8c3b30',
    tt: '#8c3b30',
  });

  const Q = marco(p, W / 2, -8.5, PI / 2);
  Q.caja(17, 0.3, 2, 0, 4.3, 0.95, B);
  baranda(Q, 17, 0, 4.7, 1.8, B);
  for (let i = 0; i <= 5; i++) {
    Q.caja(0.18, 3.4, 0.18, -8.4 + i * 3.36, 4.7, 1.8, B);
  }

  Q.caja(17.4, 0.2, 2.5, 0, 8.1, 1, '#8c3b30');
  mastil(p, W / 2 - 3, h, -3, 5, 1);
  return h;
}

export function esq330(p) {
  // portal café oscuro que mira a la plaza, delante de la casona de la esquina
  const K = '#40343a';
  const W = 14.6;
  const q = marco(p, 0, 0, 0);
  q.caja(W, 0.35, 2.4, 0, 0, -1, '#b5623f');
  for (let i = 0; i <= 5; i++) {
    const x = -W / 2 + 0.2 + (i * (W - 0.4)) / 5;
    q.caja(0.24, 4, 0.24, x, 0.3, -0.1, K);
    q.caja(0.5, 0.2, 0.5, x, 4, -0.1, K);
    if (i < 5 && i !== 2) {
      baranda(q, (W - 0.4) / 5 - 0.3, x + (W - 0.4) / 10, 0.4, -0.1, K);
    }
  }

  q.caja(W + 0.4, 0.3, 2.7, 0, 4.25, -1.05, '#dcd6c8');
  q.caja(W + 0.5, 0.14, 2.9, 0, 4.55, -1.05, '#5a4334');
  for (const x of [-5.6, -3, 3.4, 6]) {
    ventana(q, x, 1, -2.02, 1.2, 2.3, MAD, { reja: '#22201f' });
    q.caja(1.9, 0.2, 0.35, x, 3.55, -1.9, K);
  }

  puerta(q, 0, 0.35, -2.02, 1.3, 2.9, MAD, '#6e3a24');
  q.caja(1.9, 0.22, 0.4, 0, 3.75, -1.9, K);
  return 4.7;
}

export function hormigon(p) {
  // edificio de hormigón visto, volumen saliente y cuatro portones
  const G = '#a3a19c';
  const C = '#5f8f8c';
  const q = marco(p, 0, 0, 0);
  q.caja(16, 13.6, 14, 0, 0, -7, '#b1afaa');
  q.caja(16.2, 0.3, 14.2, 0, 13.6, -7, '#8d8b87');
  q.caja(9.4, 13, 2, 0, 3.4, 0.9, G);
  for (let i = 0; i < 4; i++) {
    q.caja(3.4, 2.6, 0.1, -5.9 + i * 3.93, 0.05, 0.04, '#5a5a58');
    for (let k = 1; k < 6; k++) {
      q.caja(3.4, 0.04, 0.05, -5.9 + i * 3.93, k * 0.43, 0.1, '#777');
    }
  }

  [
    [-2.6, 4, 1.8], [2.3, 4, 1.8], [-1.6, 7.2, 3.2], [3, 7.2, 2.2], [-3.6, 10.6, 1.4], [1, 10.6, 2],
  ].forEach(([x, y, w]) => {
    q.caja(w, 2.6, 0.1, x, y, 1.9, '#5a3d30');
    q.caja(w - 0.2, 2.4, 0.1, x, y + 0.1, 1.94, C);
  });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      q.caja(1.8, 2.3, 0.1, s * 6.4, 4 + i * 3.3, 0.04, '#5a3d30');
      q.caja(1.6, 2.1, 0.1, s * 6.4, 4.1 + i * 3.3, 0.08, C);
    }
  }

  return 13.9;
}

export function reticula(p) {
  // edificio beige con paños de ladrillo
  const q = marco(p, 0, 0, 0);
  const H = 14.4;
  q.caja(17, H, 13, 0, 0, -6.5, '#d8c4a4');
  for (let y = 0; y < 4; y++) {
    for (let i = 0; i < 5; i++) {
      q.caja(2.5, 2.7, 0.1, -6.6 + i * 3.3, 0.5 + y * 3.5, 0.03, y ? '#b8715a' : '#c8bda8');
      q.caja(2.5, 1.1, 0.1, -6.6 + i * 3.3, 1.6 + y * 3.5, 0.07, V);
    }
  }

  q.caja(17.4, 0.5, 13.4, 0, H, -6.5, '#cbb591');
  return H + 0.5;
}

export function azulLynch(m, p, W) {
  const h = casa(m, p, W, {
    alto: 'gal',
    c: '#5d7fc0',
    d: '#2f4f9e',
    t: '#e6dcc4',
    m: '#efece2',
    b: 'vPv',
    s: 'vvv',
    n: 2,
    k: '#5a4a3a',
    f: 13,
  });

  return h;
}

export function deptoGris(p) {
  const q = marco(p, 0, 0, 0);
  q.caja(9, 11.6, 12, 0, 0, -9, '#a5a29b');
  for (let i = 0; i < 4; i++) {
    q.caja(3.4, 1.7, 0.1, 0, 1 + i * 2.9, -2.96, V);
    if (i) {
      q.caja(4, 0.9, 1.1, 0, 0.5 + i * 2.9, -2.4, '#d9c8b8');
    }

    for (const s of [-3.2, 3.4]) {
      q.caja(1, 0.8, 0.1, s, 1.6 + i * 2.9, -2.96, V);
    }
  }

  for (let i = 0; i < 20; i++) {
    q.caja(0.08, 2, 0.08, -4.4 + i * 0.46, 0, 0, i < 9 ? '#4a2c28' : '#b79a4a');
  }

  q.caja(9.2, 0.3, 12.2, 0, 11.6, -9, '#8e8b86');
  return 11.9;
}

export function esquinaCeleste(m, p) {
  // J. J. Pérez 440: celeste y gris oscuro, segundo piso vidriado
  const W = 19;
  const f = 20;
  const q = marco(p, 0, 0, 0);
  const C = '#6fa6cf';
  const w = marco(m, 0, 0, 0);
  w.caja(10, 4.6, f, -4.5, 0, -f / 2, C);
  q.caja(9, 4.6, f, 5, 0, -f / 2, '#5c5a5e');
  q.caja(W + 0.3, 0.3, f + 0.4, 0, 4.5, -f / 2, B);
  q.caja(W, 1.1, f, 0, 4.8, -f / 2, '#56698f');
  q.caja(W - 0.3, 1.8, f - 0.3, 0, 5.9, -f / 2, '#6d8c9c');
  q.caja(W + 0.5, 0.25, f + 0.7, 0, 7.7, -f / 2, '#4c4a4a');
  for (const [L, X, Z, r, n] of [
    [W, 0, 0, 0, 6],
    [f, -W / 2, -f / 2, -PI / 2, 6],
  ]) {
    const Q = marco(p, X, Z, r);
    for (let i = 0; i <= n; i++) {
      Q.caja(0.2, 1.9, 0.2, -L / 2 + 0.1 + (i * (L - 0.2)) / n, 5.8, 0.02, B);
    }
  }

  for (const x of [-8, -5, -2]) {
    ventana(q, x, 1, 0, 1.1, 2.2, B, {});
  }

  const S = marco(p, -W / 2, -f / 2, -PI / 2);
  for (const x of [-7.5, -4, 0, 4, 7.5]) {
    ventana(S, x, 1, 0, 1.1, 2.2, B, {});
  }

  q.caja(1.5, 3, 0.14, 1.9, 0.05, 0.04, MAD);
  q.caja(1.2, 2.7, 0.14, 1.9, 0.05, 0.09, '#c07a34');
  q.caja(3.2, 2.7, 0.14, 6.2, 0.05, 0.06, '#c07a34');
  for (let i = 1; i < 8; i++) {
    q.caja(0.04, 2.7, 0.05, 4.6 + i * 0.4, 0.05, 0.14, MAD);
  }

  q.caja(1.6, 0.9, 0.1, 5.6, 3.3, 0.04, MAD);
  q.caja(1.3, 0.7, 0.1, 5.6, 3.4, 0.08, V);
  return 7.95;
}

export function torreCeleste(p) {
  // diez pisos, balcones curvos celestes
  const q = marco(p, 0, 0, 0);
  const H = 29;
  const D = 18;
  q.caja(13, H, D, 0, 0, -D / 2, '#e3e4e4');
  q.caja(6, 13, 0.6, -3.5, 0, 0.2, '#d2d4d6');
  for (let i = 1; i < 10; i++) {
    const y = i * 2.9;
    q.caja(1.6, 1.2, 0.1, -4.6, y + 0.8, i < 5 ? 0.5 : 0.03, V);
    q.caja(1.2, 0.5, 0.1, -2.1, y + 1.4, i < 5 ? 0.5 : 0.03, V);
    q.caja(4.6, 2.1, 0.1, 3.6, y + 0.3, 0.03, '#4a3f3a');
    for (const [h, k, o] of [
      [0.2, '#e9eaea', 0],
      [0.95, '#5ba7d6', 0.18],
    ]) {
      const g = new THREE.CylinderGeometry(2.9, 2.9, h, 16, 1, h > 0.5, -PI / 2, PI);
      g.scale(1, 1, 0.62);
      p.add(g, k, 3.6, y + o + h / 2, 0);
    }

    for (const s of [-1, 1]) {
      for (const z of [-4, -9, -14]) {
        q.caja(0.1, 1.2, 1.5, s * 6.5, y + 0.8, z, V);
      }
    }
  }

  q.caja(5.4, 2.4, 0.1, -3.6, 0, 0.52, '#b8ab98');
  q.caja(4.6, 2.4, 0.1, 3.6, 0, 0.03, '#54413a');
  q.caja(5, 3, 6, 0, H, -8, '#cfd2d4');
  return H;
}

export function torreLadrillo(p) {
  // J. J. Pérez 464
  const q = marco(p, 0, 0, 0);
  const L = '#b96a48';
  const H = 26;
  q.caja(12, H, 14, 0, 0, -8, L);
  for (let i = 1; i < 9; i++) {
    const y = i * 2.9;
    q.caja(6, 0.95, 1.9, -3.2, y, -0.2, '#c4714d');
    q.caja(5.4, 1.9, 0.1, -3.2, y + 0.9, -0.94, V);
    q.caja(3.6, 0.95, 2.1, 4.6, y, -0.1, '#c4714d');
    q.caja(3, 1.9, 0.1, 4.6, y + 0.9, -0.94, '#4a3a34');
    for (const s of [-1, 1]) {
      q.caja(0.1, 1.3, 2.4, s * 6, y + 0.8, -9, V);
    }
  }

  q.add(new THREE.BoxGeometry(2.2, H + 3, 3).rotateX(0), '#a85c3d', 1.2, H / 2 + 1.5, -1.6);
  q.caja(2.6, 2, 0.1, -2.4, 0.7, -0.94, V);
  q.caja(18, 0.5, 0.3, 0, 0, 3, '#8f8a80');
  for (const s of [-1, 1]) {
    q.caja(3.4, 3, 0.3, s * 8, 0, -2, '#c0683f');
  }

  return H;
}
