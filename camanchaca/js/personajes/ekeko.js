// El Ekeko: bigote, chullo, poncho y todo a cuestas.
import { PI } from '../nucleo/utilidades.js';
import { INDICE_HUESO, Cuerpo, suavizar } from './modelo.js';
import { brazo, cara, pierna, tronco } from './rasgos.js';

const piel = '#d9936a';
const y = 1.585;
const RO = '#c23a2e';
const AM = '#f0b63a';
const VE = '#2f8f5b';
const AZ = '#2c5fa8';
const MO = '#8a3b7a';
const CR = '#f6ead0';
const CA = '#7a4a2c';

/** Torso, brazos y piernas. */
function cuerpoEkeko(p) {
  p.tubo(
    [
      [0, 0.82, 0, 0.06, 0.05],
      [0, 0.84, 0, 0.17, 0.15],
      [0, 0.95, 0.02, 0.2, 0.185],
    ],
    '#4a3a30',
    tronco,
    14,
  );
  p.tubo([
    [0, .92, .02, .2, .185], [0, 1.08, .03, .215, .205], [0, 1.24, .02, .195, .165],
    [0, 1.36, 0, .12, .09], [0, 1.41, 0, .05, .05],
  ], CR, tronco, 16);
  for (const s of [-1, 1]) {
    const w = pierna(s);
    const k = brazo(s);
    const P = s < 0 ? INDICE_HUESO.pieI : INDICE_HUESO.pieD;
    const M = s < 0 ? INDICE_HUESO.codI : INDICE_HUESO.codD;
    const x = s * 0.105;
    const X = s * 0.22;
    p.tubo(
      [
        [x, 0.85, 0, 0.1, 0.11],
        [x, 0.66, 0.004, 0.096, 0.1],
        [x, 0.44, 0.006, 0.084, 0.088],
        [x, 0.24, 0, 0.082, 0.086],
        [x, 0.235, 0, 0.05, 0.05],
      ],
      '#4a3a30',
      w,
    );
    p.tubo(
      [
        [x, 0.29, 0, 0.085, 0.089],
        [x, 0.25, 0, 0.086, 0.09],
      ],
      AM,
      w,
    );
    p.tubo(
      [
        [x, 0.3, 0, 0.05, 0.054],
        [x, 0.1, 0, 0.04, 0.044],
        [x, 0.05, 0, 0.036, 0.036],
      ],
      piel,
      w,
    );
    p.esf(0.06, x, 0.05, 0.045, piel, P, [0.85, 0.62, 1.7]);
    p.caja(0.115, 0.026, 0.235, x, 0.013, 0.045, '#3a2a20', P);
    p.caja(0.118, 0.016, 0.03, x, 0.075, 0.085, CA, P, [0.25, 0, 0]);
    p.caja(0.118, 0.05, 0.024, x, 0.06, -0.01, CA, P);
    p.tubo(
      [
        [X - s * 0.03, 1.35, 0, 0.05, 0.055],
        [X, 1.3, 0, 0.072, 0.074],
        [X + s * 0.025, 1.17, 0, 0.066, 0.068],
        [X + s * 0.042, 1.05, 0, 0.062, 0.064],
        [X + s * 0.055, 0.92, 0, 0.062, 0.064],
        [X + s * 0.055, 0.915, 0, 0.04, 0.04],
      ],
      CR,
      k,
    );
    p.tubo(
      [
        [X + s * 0.05, 0.95, 0, 0.064, 0.066],
        [X + s * 0.055, 0.92, 0, 0.065, 0.067],
      ],
      RO,
      k,
    );
    p.tubo(
      [
        [X + s * 0.053, 0.93, 0, 0.038, 0.04],
        [X + s * 0.06, 0.83, 0.006, 0.03, 0.032],
      ],
      piel,
      k,
    );
    p.esf(0.044, X + s * 0.063, 0.79, 0.012, piel, M, [0.78, 1.15, 1]);
    p.esf(0.017, X + s * 0.045, 0.805, 0.046, piel, M, [0.8, 1.5, 0.8], [0.4, 0, 0], 7);
  }
}

/** Poncho a rayas con flecos. */
function poncho(T_, p) {
  const N_ = [
    [1.385, .1, .085], [1.345, .2, .13], [1.29, .272, .178], [1.22, .3, .215], [1.15, .315, .24],
    [1.08, .327, .258], [1.01, .337, .272], [.94, .346, .283], [.87, .354, .292],
  ];

  const RY = [RO, RO, AM, RO, VE, CR, AZ, RO];
  const po = (x, Y) => [T_, INDICE_HUESO.raiz, suavizar(1.02, 0.8, Y) * 0.5];
  for (let i = 0; i < N_.length - 1; i++) {
    p.tubo(
      [N_[i], N_[i + 1]].map(([Y, a, b]) => [0, Y, 0.015, a, b]),
      RY[i],
      po,
      22,
    );
  }

  p.tubo(
    [
      [0, 0.87, 0.015, 0.354, 0.292],
      [0, 0.872, 0.015, 0.29, 0.24],
    ],
    '#7f241d',
    po,
    22,
  );
  for (let i = 0; i < 30; i++) {
    const t = (i / 30) * 2 * PI;
    p.caja(0.02, 0.05, 0.012, Math.cos(t) * 0.352, 0.85, 0.015 + Math.sin(t) * 0.29, i % 2 ? AM : CR, po, [
      0,
      -t + PI / 2,
      0,
    ]);
  }

  p.tubo([
    [0, 1.44, .012, .09, .085], [0, 1.4, .02, .115, .108], [0, 1.365, .02, .12, .112],
    [0, 1.345, .02, .1, .09],
  ], '#e7d8b8', T_, 14);
}

/** Cara alegre. */
function caraAlegre(p, c) {
  cara(p, { piel, pelo: '#1c1310', sinBoca: 1 });
  p.b = 0;
  for (const s of [-1, 1]) {
    p.esf(0.032, s * 0.098, y - 0.042, 0.098, '#e8705c', c, [1, 0.8, 0.45], [0, s * 0.75, 0], 10);
  }

  p.esf(0.052, 0, y - 0.092, 0.108, '#7c241f', c, [1.05, 0.56, 0.55]);
  p.caja(0.066, 0.013, 0.012, 0, y - 0.078, 0.138, '#fffaf0', c);
  p.esf(0.024, 0, y - 0.108, 0.124, '#d8605a', c, [1.1, 0.5, 0.5], [0, 0, 0], 8);
  p.esf(0.028, 0, y - 0.034, 0.155, piel, c, [1.05, 0.95, 1]);
  for (const s of [-1, 1]) {
    p.esf(0.03, s * 0.03, y - 0.058, 0.152, '#1c1310', c, [1.35, 0.58, 0.62], [0, s * 0.3, s * -0.18], 9);
    p.esf(0.02, s * 0.072, y - 0.058, 0.135, '#1c1310', c, [1.35, 0.6, 0.7], [0, s * 0.6, s * 0.35], 8);
    p.esf(0.011, s * 0.097, y - 0.046, 0.12, '#1c1310', c, [1, 1.3, 0.8], [0, 0, 0], 7);
  }

  p.b = 1;
}

/** Chullo con orejeras y pompón. */
function chullo(p, c) {
  const LANA = [RO, AM, VE, CR, AZ, AM, MO, CR];
  for (let i = 0; i < 6; i++) {
    const f = t => [
      0,
      y + 0.03 + Math.sin(t) * 0.21,
      -0.012,
      0.17 * Math.cos(t) ** 0.75,
      0.174 * Math.cos(t) ** 0.75,
    ];

    const a = 0.1 + i * 0.24;
    p.tubo([f(a), f(a + 0.12), f(Math.min(1.56, a + 0.24))], LANA[i], c, 18);
  }

  p.esf(0.045, 0, y + 0.27, -0.015, AM, c, [1, 1, 1], [0, 0, 0], 9);
  p.tubo(
    [
      [0, y + 0.025, -0.012, 0.171, 0.176],
      [0, y + 0.06, -0.012, 0.176, 0.18],
    ],
    CR,
    c,
    18,
  );
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * 2 * PI;
    p.caja(
      0.03,
      0.03,
      0.012,
      Math.cos(t) * 0.16,
      y + 0.13,
      -0.012 + Math.sin(t) * 0.165,
      i % 2 ? CR : RO,
      c,
      [0, -t + PI / 2, PI / 4],
    );
  }

  for (const s of [-1, 1]) {
    p.esf(0.07, s * 0.148, y - 0.045, -0.012, RO, c, [0.3, 1.45, 0.95], [0, 0, s * 0.06], 10);
    p.esf(0.045, s * 0.162, y - 0.045, -0.012, AM, c, [0.25, 1.3, 0.85], [0, 0, s * 0.06], 8);
    p.cil(0.008, 0.008, 0.16, s * 0.15, y - 0.21, -0.005, CR, c);
    p.esf(0.022, s * 0.15, y - 0.3, -0.005, [RO, VE][s > 0 ? 1 : 0], c, [1, 1.3, 1], [0, 0, 0], 7);
  }
}

/** Carga: aguayo, sacos, casita, charango, canasto, billetes, auto y ajíes. */
function cargaDelEkeko(p, K) {
  // carga: aguayo, sacos, casita, charango, canasto, billetes, auto, ajíes y ollita
  const ag = [RO, MO, AM, VE, RO, AZ, CR, MO];
  for (let i = 0; i < 8; i++) {
    const f = t => [
      0,
      1.18 - Math.cos(t) * 0.27,
      -0.36,
      0.31 * Math.sin(t) + 0.004,
      0.19 * Math.sin(t) + 0.004,
    ];

    const a = (i * PI) / 8;
    p.tubo([f(a), f(a + PI / 16), f(a + PI / 8)], ag[i], K, 16);
  }

  for (const s of [-1, 1]) {
    p.tubo(
      [
        [s * 0.17, 1.34, -0.2, 0.035, 0.08],
        [s * 0.15, 1.39, -0.02, 0.034, 0.06],
        [s * 0.1, 1.31, 0.185, 0.03, 0.025],
        [s * 0.03, 1.2, 0.24, 0.026, 0.02],
      ],
      MO,
      INDICE_HUESO.frente,
      8,
    );
  }

  p.esf(0.036, 0, 1.18, 0.25, AM, INDICE_HUESO.frente, [1.3, 0.9, 0.7]);
  for (const [x, Y, z, r, q] of [
    [-0.23, 1.45, -0.36, 0.105, '#d8bf8c'],
    [0.235, 1.43, -0.38, 0.1, '#e6d3a6'],
    [-0.29, 1.06, -0.36, 0.1, '#c9a86c'],
  ]) {
    p.esf(r, x, Y, z, q, K, [1, 1.2, 0.95]);
    p.cil(0.035, 0.055, 0.05, x, Y + r * 1.2, z, q, K);
    p.tubo(
      [
        [x, Y + r * 1.02, z, 0.056, 0.056],
        [x, Y + r * 1.13, z, 0.05, 0.05],
      ],
      RO,
      K,
      8,
    );
  }

  p.caja(0.23, 0.17, 0.19, 0, 1.53, -0.38, '#f4efe2', K);
  for (const s of [-1, 1]) {
    p.caja(0.17, 0.022, 0.24, s * 0.066, 1.668, -0.38, '#b8432f', K, [0, 0, s * -0.72]);
  }

  p.caja(0.05, 0.1, 0.012, 0, 1.5, -0.282, '#2f6f8c', K);
  for (const x of [-0.075, 0.075]) {
    p.caja(0.04, 0.045, 0.012, x, 1.56, -0.282, '#f0b63a', K);
  }

  p.caja(0.05, 0.09, 0.05, 0.07, 1.69, -0.43, '#8a3b2b', K);
  p.esf(0.105, 0.33, 1.17, -0.36, '#c47a3a', K, [0.42, 1.15, 0.95], [0, 0.2, 0]);
  p.caja(0.034, 0.32, 0.05, 0.35, 1.42, -0.38, CA, K, [-0.06, 0, -0.1]);
  p.caja(0.042, 0.09, 0.062, 0.366, 1.6, -0.39, '#5a331e', K, [-0.06, 0, -0.1]);
  p.esf(0.03, 0.372, 1.19, -0.35, '#2a1a12', K, [0.3, 1, 1], [0, 0.2, 0], 9);
  for (const z of [-0.012, 0, 0.012]) {
    p.caja(0.005, 0.4, 0.003, 0.38, 1.36, -0.36 + z, CR, K, [-0.04, 0, -0.1]);
  }

  p.tubo([
    [-.33, 1.2, -.2, .085, .085], [-.33, 1.28, -.2, .105, .105], [-.33, 1.285, -.2, .08, .08],
    [-.33, 1.25, -.2, .02, .02],
  ], '#b98544', K, 12);
  for (const [a, b] of [
    [-0.03, 0.03],
    [0.035, 0.01],
    [0, -0.04],
  ]) {
    p.esf(0.045, -0.33 + a, 1.3, -0.2 + b, '#dfa254', K, [1.1, 0.75, 1], [0, 0, 0], 8);
  }

  for (let i = 0; i < 4; i++) {
    p.caja(
      0.09,
      0.135,
      0.008,
      -0.12 + i * 0.075,
      1.115 - (i % 2) * 0.03,
      0.262 - Math.abs(i - 1.5) * 0.012,
      i % 2 ? '#7fb87a' : '#a9cf8e',
      INDICE_HUESO.frente,
      [-0.1, (i - 1.5) * 0.22, (i - 1.5) * -0.12],
    );
  }

  p.caja(0.13, 0.055, 0.24, 0.02, 1.02, -0.575, '#e8a52e', K, [0, PI / 2, 0]);
  p.caja(0.105, 0.045, 0.12, 0.02, 1.07, -0.575, '#2a3a44', K, [0, PI / 2, 0]);
  for (const x of [-0.06, 0.1]) {
    p.cil(0.03, 0.03, 0.14, x, 0.995, -0.575, '#1b1b1c', K, [PI / 2, 0, 0]);
  }

  for (let i = 0; i < 6; i++) {
    p.esf(
      0.018,
      -0.16 + (i % 2) * 0.03,
      1.2 - i * 0.045,
      -0.545,
      '#d1301f',
      K,
      [0.8, 1.9, 0.8],
      [0, 0, i % 2 ? 0.4 : -0.4],
      7,
    );
  }

  p.cil(0.06, 0.05, 0.075, 0.2, 1.05, -0.54, '#8f9698', K);
  p.cil(0.063, 0.063, 0.012, 0.2, 1.093, -0.54, '#c9cdce', K);
  p.esf(0.012, 0.2, 1.106, -0.54, '#2a2a2a', K);
}

export function ekeko() {
  // bigote, chullo, poncho y todo a cuestas
  const p = new Cuerpo();
  const c = INDICE_HUESO.cabeza;
  const K = INDICE_HUESO.carga;
  const T_ = INDICE_HUESO.torso;
  cuerpoEkeko(p);
  poncho(T_, p);
  caraAlegre(p, c);
  chullo(p, c);
  cargaDelEkeko(p, K);
  return { p, esc: 0.97, ancho: 1.13, cabeza: 1.13 };
}
