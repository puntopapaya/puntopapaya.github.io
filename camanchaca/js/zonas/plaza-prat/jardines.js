// Prados, árboles y faroles.
import { azar } from '../../nucleo/motor3d.js';
import { hilerasPaseo } from '../baquedano/piso.js';
import { X0, X1, Z0, Z1 } from './medidas.js';

export const JARDINERAS = [
  [-10.7, -26.2, 1], [-8, -19, .9], [14.8, -26.4, 1], [2.4, -21.4, .8], [-15.6, -13, 1.3],
  [-10.4, -8.4, 1.3], [-14.8, 6.5, 1.3], [-18, -.6, 1.8], [-3, -13.6, 1.4], [28, -.7, 1.8],
  [23.5, 6.5, 1.3], [22.5, -11, 1.2], [18.5, -8, 1.1], [12, -24, .9],
];

export const FAROLES = [];

for (const z of [-60, -51, -42.5, -33.5, -23.5, -10.5, 7, 22, 33, 43, 52]) {
  FAROLES.push([-23.5, z, 1]);
}

for (const z of [-51, -32, -23, -10, 6.5, 21, 33, 45, 56]) {
  FAROLES.push([32.5, z, 1]);
}

for (const x of [-8, 16]) {
  FAROLES.push([x, -43, 1], [x, 42, 1]);
}

export const VERDE = []; // [x, z, tipo, escala]

for (const [x, z] of [
  [-13, -36], [-6, -38], [20, -37], [-15, -31], [23, -32], [17, -14], [-8, -28], [-16, 2], [-15, -4],
  [24, 12], [19, 20], [-13, 22],
]) {
  VERDE.push([x, z, 'arb', 0.55 + azar(x + z) * 0.3]);
}

for (const [x, z] of [
  [24, -20], [-16, 26], [25.5, 26], [36, 8], [36, -14], [36, 28], [-28, 14], [-28, -20],
]) {
  VERDE.push([x, z, 'palma', 0.55 + azar(x * z) * 0.25]);
}

export const PRADOS = [
  [
    [X0, Z0],
    [-5, Z0],
    [-5, -33],
    [-2.5, -28],
    [3.8, -25.6],
    [10, -28],
    [12.6, -33],
    [12.6, Z0],
    [X1, Z0],
    [X1, -30],
    [11.5, -14.5],
    [-1.5, -14.5],
    [X0, -31],
  ],
  [
    [X0, -24],
    [-6.5, -11],
    [-6.5, 3.5],
    [X0, 15],
  ],
  [
    [X1, -23],
    [16.5, -11],
    [16.5, 3.5],
    [X1, 15],
  ],
  [
    [X0, 22],
    [-1.8, 7.8],
    [1.4, 9.2],
    [-0.9, 29],
    [-0.9, Z1],
    [X0, Z1],
  ],
  [
    [X1, 22],
    [11.8, 7.8],
    [8.6, 9.2],
    [10.9, 29],
    [10.9, Z1],
    [X1, Z1],
  ],
];

{
  const en = (x, z) =>
    PRADOS.some(p => {
      let d = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i];
        const b = p[j];
        if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) {
          d = !d;
        }
      }

      return d;
    });

  for (let i = VERDE.length; i--; ) {
    const [x, z] = VERDE[i];
    if (
      x > X0 - 1 &&
      x < X1 + 1 &&
      z > Z0 - 1 &&
      z < Z1 + 1 &&
      ![
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].every(([a, b]) => en(x + a, z + b))
    ) {
      VERDE.splice(i, 1);
    }
  }
} // los pasillos van despejados: solo hay árboles en el pasto

// faroles y palmeras a lo largo del paseo
export const hileras = () => hilerasPaseo(FAROLES, VERDE);
