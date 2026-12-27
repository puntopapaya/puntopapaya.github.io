// Vecinos: edad, ropa, pelo y accesorios salen de su número.
import { azar, THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { INDICE_HUESO, Cuerpo, suavizar } from './modelo.js';
import { brazo, cara, pierna, tronco } from './rasgos.js';

const PIEL = ['#c98a62', '#a96f4b', '#e0a982', '#8d5a3d', '#d79a70'];
const PELO = ['#1e1613', '#2f1f18', '#4a2f20', '#6b4a30', '#9a9590'];

const ROPA = [
  '#d1553f',
  '#f0e6d2',
  '#2f7f8c',
  '#e8b23e',
  '#5c7f4f',
  '#7d4a63',
  '#3f5b8f',
  '#e08a5a',
  '#8fb8b0',
  '#c94f6d',
];

const BAJO = ['#33405a', '#5a5048', '#8b7a5e', '#2c2f36', '#6d7f8c'];
const falda = (x, y) => [
  INDICE_HUESO.raiz,
  x < 0 ? INDICE_HUESO.cadI : INDICE_HUESO.cadD,
  suavizar(0.84, 0.5, y) * 0.62,
];

function cabello(p, t, col, y = 1.585, gorra = 0) {
  const c = INDICE_HUESO.cabeza;

  const cap = (r, a, x = 0) =>
    p.add(
      new THREE.SphereGeometry(r, 16, 10, 0, PI * 2, 0, a)
        .scale(1, 1.03, 1.03)
        .rotateX(x)
        .translate(0, y + 0.018, -0.006),
      col,
      c,
    );

  if (t === 0) {
    cap(0.163, 1.45, -0.42);
    if (!gorra) {
      for (let i = 0; i < 5; i++) {
        p.esf(0.04, -0.09 + i * 0.045, y + 0.135, 0.085, col, c, [1, 0.6, 1.1], [0.5, 0, (i - 2) * -0.2], 7);
      }
    }
  } else if (t === 1) {
    cap(0.166, 1.7, -0.5);
    p.tubo(
      [
        [0, y + 0.03, -0.09, 0.125, 0.07],
        [0, y - 0.09, -0.1, 0.13, 0.065],
        [0, y - 0.22, -0.11, 0.115, 0.05],
        [0, y - 0.3, -0.115, 0.05, 0.025],
      ],
      col,
      (x, Y) => [c, INDICE_HUESO.torso, suavizar(y - 0.12, y - 0.32, Y) * 0.5],
    );
    for (const s of [-1, 1]) {
      p.esf(0.05, s * 0.125, y - 0.02, 0.045, col, c, [0.42, 1.9, 0.8], [0, 0, 0], 8);
    }
  } else if (t === 2) {
    cap(0.164, 1.6, -0.45);
    if (!gorra) {
      p.esf(0.07, 0, y + 0.15, -0.1, col, c);
      p.esf(0.03, 0, y + 0.1, -0.13, '#d1553f', c, [1.4, 0.6, 1]);
    }
  } else if (t === 3) {
    cap(0.164, 1.6, -0.5);
    p.tubo(
      [
        [0, y + 0.08, -0.16, 0.03, 0.03],
        [0, y - 0.02, -0.21, 0.046, 0.042],
        [0, y - 0.16, -0.215, 0.036, 0.034],
        [0, y - 0.29, -0.19, 0.008, 0.008],
      ],
      col,
      c,
    );
  } else if (t === 5) {
    cap(0.166, 1.42, -0.62);
    p.tubo(
      [
        [0, y + 0.05, -0.07, 0.14, 0.09],
        [0, y - 0.06, -0.075, 0.145, 0.085],
        [0, y - 0.16, -0.08, 0.13, 0.07],
        [0, y - 0.2, -0.08, 0.06, 0.03],
      ],
      col,
      c,
    );
    for (const s of [-1, 1]) {
      p.esf(0.05, s * 0.138, y - 0.01, 0.01, col, c, [0.5, 2.1, 1.1], [0.12, 0, s * 0.1], 9);
      p.esf(0.055, s * 0.075, y + 0.135, 0.055, col, c, [1.1, 0.55, 1.7], [0.35, s * 0.3, s * -0.3], 8);
    }
  } else if (t === 6) {
    cap(0.163, 1.42, -0.58);
    for (let i = 0; i < 5; i++) {
      p.esf(
        0.036,
        -0.084 + i * 0.042,
        y + 0.147 - Math.abs(i - 2) * 0.012,
        0.035,
        col,
        c,
        [0.75, 0.55, 2.6],
        [0.25, 0, 0],
        8,
      );
    }

    for (const s of [-1, 1]) {
      p.esf(0.03, s * 0.142, y + 0.035, 0.02, col, c, [0.4, 1.4, 1.1], [0, 0, 0], 7);
    }
  } else if (t === 4) {
    cap(0.166, 1.9, -0.55);
    p.esf(0.15, 0, y - 0.035, -0.04, col, c, [1.12, 0.85, 0.95]);
  }
}

function gorro(p, t, col, y = 1.585) {
  const c = INDICE_HUESO.cabeza;
  if (t === 'jockey') {
    p.add(
      new THREE.SphereGeometry(0.183, 16, 8, 0, PI * 2, 0, 1.42)
        .scale(1, 0.95, 1.05)
        .translate(0, y + 0.035, -0.004),
      col,
      c,
    );
    p.add(
      new THREE.CylinderGeometry(0.12, 0.125, 0.014, 14, 1, false, -PI / 2, PI)
        .scale(1, 1, 1.15)
        .rotateX(0.12)
        .translate(0, y + 0.055, 0.125),
      col,
      c,
    );
  }

  if (t === 'boina') {
    p.add(
      new THREE.SphereGeometry(0.185, 18, 10, 0, PI * 2, 0, 1.6)
        .scale(1.06, 0.62, 1.12)
        .rotateX(0.16)
        .translate(0, y + 0.075, 0.004),
      col,
      c,
    );
    p.add(
      new THREE.SphereGeometry(0.1, 14, 6, 0, PI * 2, 0, 1.6)
        .scale(1.15, 0.3, 0.8)
        .rotateX(0.3)
        .translate(0, y + 0.075, 0.135),
      col,
      c,
    );
  }

  if (t === 'paja') {
    p.add(
      new THREE.SphereGeometry(0.183, 16, 8, 0, PI * 2, 0, 1.4)
        .scale(1, 1.05, 1.03)
        .translate(0, y + 0.05, 0),
      '#e3c98a',
      c,
    );
    p.cil(0.3, 0.315, 0.016, 0, y + 0.075, 0, '#d9bb76', c, [-0.06, 0, 0], 20);
    p.cil(0.184, 0.187, 0.035, 0, y + 0.095, 0, '#a5402f', c, [0, 0, 0], 16);
  }

  if (t === 'gafas') {
    for (const s of [-1, 1]) {
      p.esf(0.036, s * 0.057, y + 0.008, 0.146, '#1c2226', c, [1.05, 0.85, 0.35], [0, s * 0.34, 0], 10);
    }

    p.caja(0.05, 0.008, 0.01, 0, y + 0.014, 0.162, '#1c2226', c);
  }
}

function extremidades(p, muj, piel, a, b, g, pt, larga, zap) {
  for (const s of [-1, 1]) {
    const w = pierna(s);
    const k = brazo(s);
    const P = s < 0 ? INDICE_HUESO.pieI : INDICE_HUESO.pieD;
    const M = s < 0 ? INDICE_HUESO.codI : INDICE_HUESO.codD;
    const x = s * 0.097;
    const X = s * 0.176 * (0.6 + g * 0.4);
    p.b = 0;
    p.esf(0.066, X - s * 0.008, 1.328, 0, a, INDICE_HUESO.torso, [1, 0.92, 1]);
    p.b = 1;
    p.tubo(
      [
        [x, 0.85, 0, 0.078 * g, 0.085 * g],
        [x, 0.68, 0.004, 0.073 * g, 0.078 * g],
        [x, 0.47, 0.008, 0.053, 0.057],
        [x, 0.34, -0.004, 0.051, 0.056],
        [x, 0.1, 0, 0.035, 0.038],
        [x, 0.06, 0, 0.03, 0.03],
      ],
      pt ? piel : b,
      w,
    );
    if (pt === 1 || (pt === 2 && !muj)) {
      p.tubo(
        [
          [x, 0.87, 0, 0.08 * g, 0.088 * g],
          [x, 0.7, 0, 0.088 * g, 0.09 * g],
          [x, 0.52, 0, 0.087 * g, 0.089 * g],
          [x, 0.515, 0, 0.055, 0.058],
        ],
        b,
        w,
      );
    }

    if (!pt) {
      p.tubo(
        [
          [x, 0.46, 0, 0.062, 0.066],
          [x, 0.13, -0.004, 0.056, 0.064],
          [x, 0.125, 0, 0.035, 0.036],
        ],
        b,
        w,
      );
    }

    p.esf(0.062, x, 0.055, 0.045, zap, P, [0.86, 0.74, 1.75]);
    p.caja(0.098, 0.024, 0.215, x, 0.014, 0.045, '#f7f4ec', P);
    p.tubo(
      [
        [X - s * 0.01, 1.37, 0, 0.008, 0.01],
        [X, 1.35, 0, 0.04, 0.045],
        [X + s * 0.012, 1.31, 0, 0.056, 0.06],
        [X + s * 0.03, 1.18, 0, 0.046, 0.05],
        [X + s * 0.045, 1.06, 0, 0.038, 0.041],
        [X + s * 0.055, 0.94, 0.004, 0.036, 0.038],
        [X + s * 0.06, 0.83, 0.008, 0.025, 0.028],
      ],
      larga ? a : piel,
      k,
    );
    if (!larga) {
      p.tubo(
        [
          [X - s * 0.03, 1.39, 0, 0.008, 0.01],
          [X - s * 0.02, 1.375, 0, 0.038, 0.05],
          [X + s * 0.01, 1.33, 0, 0.066, 0.068],
          [X + s * 0.032, 1.17, 0, 0.064, 0.066],
          [X + s * 0.032, 1.165, 0, 0.045, 0.047],
        ],
        a,
        k,
      );
    }

    p.esf(0.036, X + s * 0.063, 0.79, 0.012, piel, M, [0.72, 1.25, 1]);
    p.esf(0.014, X + s * 0.05, 0.8, 0.042, piel, M, [0.8, 1.5, 0.8], [0.4, 0, 0], 7);
  }
}

/** Torso y ropa de arriba. */
function torsoVecino(o, r, p, nino, muj, pelo) {
  const ac = o ? ({ jockey: 0.1, paja: 0.25, boina: 0.29 }[o.gorro] ?? 0.9) : r(16);
  cabello(
    p,
    o && o.corte !== undefined ? o.corte : muj ? 1 + Math.floor(r(14) * 4) : nino ? 0 : r(14) < 0.85 ? 0 : 4,
    pelo,
    1.585,
    ac < 0.3 || !!o.entradas,
  );
  if (o.barba === 3) {
    const q = o.cbarba || pelo;
    p.esf(0.09, 0, 1.488, 0.034, q, INDICE_HUESO.cabeza, [1.13, 0.74, 1]);
    p.esf(0.03, 0, 1.504, 0.13, '#a8584a', INDICE_HUESO.cabeza, [1.05, 0.2, 0.35]);
    for (const s of [-1, 1]) {
      p.esf(0.024, s * 0.022, 1.527, 0.128, q, INDICE_HUESO.cabeza, [1.2, 0.4, 0.5], [0, 0, s * -0.25], 8);
    }
  } else if (o.barba === 2) {
    p.esf(0.1, 0, 1.475, 0.05, pelo, INDICE_HUESO.cabeza, [1.12, 0.92, 0.92]);
    p.esf(0.03, 0, 1.504, 0.143, '#9c4a3e', INDICE_HUESO.cabeza, [1, 0.2, 0.35]);
  } else if (!muj && !nino && (o ? o.barba : r(15) < 0.28)) {
    p.esf(0.075, 0, 1.49, 0.062, pelo, INDICE_HUESO.cabeza, [1.12, 0.62, 0.95]);
    p.esf(0.03, 0, 1.502, 0.135, '#9c4a3e', INDICE_HUESO.cabeza, [1, 0.2, 0.35]);
  }

  return ac;
}

/** Pelo, lentes y barba. */
function cabezaVecino(o, e, p, ac, r, a, g, pelo) {
  if (ac < 0.2) {
    gorro(p, 'jockey', o.cap || e(ROPA, 17));
  } else if (ac < 0.3) {
    gorro(p, o.gorro === 'boina' ? 'boina' : 'paja', o.cap);
  }

  if (o.lentes) {
    for (const k of [-1, 1]) {
      p.add(
        new THREE.TorusGeometry(0.04, 0.0012, 4, 18).rotateY(k * 0.3).translate(k * 0.057, 1.593, 0.15),
        '#22282c',
        INDICE_HUESO.cabeza,
      );
      p.caja(0.03, 0.003, 0.004, 0, 1.6, 0.162, '#22282c', INDICE_HUESO.cabeza);
    }
  }

  if (o ? o.gorro === 'gafas' : r(18) < 0.2) {
    gorro(p, 'gafas');
  }

  if (o.corbata) {
    p.caja(0.085, 0.2, 0.012, 0, 1.17, 0.117 * g, o.camisa || '#f6f4ee', INDICE_HUESO.torso, [-0.05, 0, 0]);
    if (o.panuelo) {
      p.caja(0.04, 0.03, 0.012, 0.095, 1.255, 0.1 * g, o.panuelo, INDICE_HUESO.torso, [0, 0.4, 0.1]);
    }

    p.caja(0.03, 0.19, 0.012, 0, 1.165, 0.125 * g, o.corbata, INDICE_HUESO.torso, [-0.05, 0, 0]);
    for (const s of [-1, 1]) {
      p.caja(0.035, 0.2, 0.014, s * 0.055, 1.17, 0.12 * g, o.solapa || a, INDICE_HUESO.torso, [
        -0.05,
        0,
        s * -0.22,
      ]);
    }
  }

  if (o.bigote) {
    for (const s of [-1, 1]) {
      p.esf(
        0.03,
        s * 0.024,
        1.532,
        0.155,
        pelo,
        INDICE_HUESO.cabeza,
        [1.15, 0.42, 0.5],
        [0, 0, s * -0.25],
        8,
      );
    }
  }

  if (o.guantes) {
    for (const s of [-1, 1]) {
      const X = s * 0.176 * (0.6 + g * 0.4) + s * 0.062;
      p.esf(
        0.075,
        X,
        0.775,
        0.015,
        o.guantes,
        s < 0 ? INDICE_HUESO.codI : INDICE_HUESO.codD,
        [0.9, 1.15, 1.05],
        [0, 0, 0],
        12,
      );
      p.cil(
        0.045,
        0.05,
        0.06,
        X - s * 0.003,
        0.845,
        0.008,
        '#f6f4ee',
        s < 0 ? INDICE_HUESO.codI : INDICE_HUESO.codD,
      );
    }
  }

  if (o.rayas) {
    for (const s of [-1, 1]) {
      const X = s * 0.176 * (0.6 + g * 0.4);
      for (let i = -1; i < 2; i++) {
        p.caja(
          0.008,
          0.27,
          0.011,
          X + s * 0.066,
          1.2,
          i * 0.024,
          '#f4f4f0',
          s < 0 ? INDICE_HUESO.homI : INDICE_HUESO.homD,
          [0, 0, s * 0.1],
        );
      }

      p.caja(0.05, 0.08, 0.012, 0, 1.33, 0.088, '#f4f4f0', INDICE_HUESO.torso, [-0.5, 0, 0]);
    }
  }
}

function accesorios(o, p, g, r, e, muj) {
  if (o.mechas) {
    for (let i = 0; i < 4; i++) {
      p.esf(
        0.03,
        -0.075 + i * 0.05,
        1.766 - Math.abs(i - 1.5) * 0.014,
        0.045,
        o.mechas,
        INDICE_HUESO.cabeza,
        [0.5, 0.5, 2.2],
        [0.45, 0, (i - 1.5) * -0.2],
        7,
      );
    }
  }

  if (o.vendas) {
    for (const s of [-1, 1]) {
      const X = s * 0.176 * (0.6 + g * 0.4) + s * 0.062;
      const q = s < 0 ? INDICE_HUESO.codI : INDICE_HUESO.codD;
      p.esf(0.046, X, 0.795, 0.012, '#f1eee6', q, [0.8, 1.05, 1.05]);
      p.cil(0.034, 0.036, 0.075, X - s * 0.003, 0.82, 0.008, '#f1eee6', q);
    }
  }

  if (o.cinto) {
    p.tubo(
      [
        [0, 0.885, 0.004, 0.155 * g, 0.118 * g],
        [0, 0.945, 0.004, 0.152 * g, 0.116 * g],
      ],
      o.cinto,
      INDICE_HUESO.raiz,
      14,
    );
  }

  if (o.cap2) {
    p.tubo(
      [
        [0, 1.36, -0.03, 0.125, 0.1],
        [0, 1.44, -0.05, 0.12, 0.1],
        [0, 1.42, -0.05, 0.09, 0.07],
      ],
      o.cap2,
      INDICE_HUESO.torso,
      12,
    );
  }

  if (o ? o.mochila : r(19) < 0.32) {
    const c = e(ROPA, 20);
    p.esf(0.15, 0, 1.17, -0.17, c, INDICE_HUESO.carga, [0.95, 1.22, 0.62], [0, 0, 0], 12);
    p.caja(0.18, 0.12, 0.05, 0, 1.08, -0.265, '#f0e6d2', INDICE_HUESO.carga);
    for (const s of [-1, 1]) {
      p.tubo(
        [
          [s * 0.1, 1.37, -0.05, 0.02, 0.055],
          [s * 0.115, 1.3, 0.1, 0.019, 0.02],
          [s * 0.125, 1.12, 0.1, 0.019, 0.02],
          [s * 0.14, 1.03, -0.02, 0.015, 0.05],
        ],
        c,
        INDICE_HUESO.torso,
        7,
      );
    }
  } else if (!o && muj && r(21) < 0.5) {
    p.caja(0.05, 0.17, 0.2, 0.225, 0.87, 0.02, e(ROPA, 22), INDICE_HUESO.raiz);
    p.tubo(
      [
        [-0.1, 1.38, 0.02, 0.02, 0.02],
        [0.02, 1.2, 0.125, 0.02, 0.02],
        [0.17, 0.98, 0.08, 0.02, 0.02],
      ],
      '#6b4530',
      tronco,
      6,
    );
  }
}

export function gente(id, o = 0) {
  // cada vecino sale de su número: edad, ropa, pelo y accesorios
  const r = k => azar(id * 7.31 + k * 3.77);
  const e = (L, k) => L[Math.floor(r(k) * L.length) % L.length];
  const p = new Cuerpo();
  const nino = !o && id % 8 === 5;
  const viejo = o ? !!o.viejo : !nino && id % 7 === 3;
  const muj = o ? !!o.muj : r(1) < 0.5;
  const piel = o.piel || e(PIEL, 2);
  const pelo = o.pelo ? o.pelo : viejo ? PELO[4] : e(PELO.slice(0, 4), 3);
  const a = o.ropa || e(ROPA, 4);
  const b = o.pant || e(BAJO, 5);
  const g = o.g || nino ? o.g || 1.02 : 0.92 + r(6) * (viejo ? 0.34 : 0.2);
  const pt = o ? (o.corto ? 1 : 0) : Math.floor(r(7) * (muj ? 4 : 3));
  const larga = o ? !!o.larga : r(8) < 0.35;
  const zap = o.zap || e(['#f2efe8', '#d1553f', '#33405a', '#8a5a3a'], 9);
  p.tubo(
    [
      [0, 0.82, 0, 0.06, 0.05],
      [0, 0.84, 0, 0.135 * g, 0.1 * g],
      [0, 0.92, 0, 0.142 * g, 0.105 * g],
    ],
    pt === 2 && muj ? a : b,
    tronco,
    14,
  );
  const col = !o && r(10) < 0.3 ? e(ROPA, 11) : a;

  const F = [
    [0, 0.87, 0.004, 0.15 * g, 0.114 * g],
    [0, 0.96, 0.004, 0.138 * g, 0.106 * g],
    [0, 1.1, 0.008, (muj ? 0.137 : 0.15) * g, 0.108 * g],
    [0, 1.24, 0.008, 0.165 * g, 0.112 * g],
    [0, 1.33, 0, 0.158 * g, 0.09 * g],
    [0, 1.385, 0, 0.085, 0.066],
    [0, 1.4, 0, 0.05, 0.05],
  ];

  for (let i = 0; i < F.length - 1; i++) {
    p.tubo(
      [F[i], F[i + 1]],
      i === 2 && (o ? o.franja : r(12) < 0.3) ? o.franja || '#f6f1e6' : i < 5 ? a : col,
      tronco,
      14,
    );
  }

  extremidades(p, muj, piel, a, b, g, pt, larga, zap);
  if (muj && pt >= 2) {
    const y1 = pt === 3 ? 0.38 : 0.56;
    p.tubo(
      [
        [0, 0.93, 0, 0.12 * g, 0.088 * g],
        [0, 0.8, 0, 0.175 * g, 0.145 * g],
        [0, y1, 0, 0.235 * g, 0.2 * g],
        [0, y1 - 0.004, 0, 0.19, 0.16],
      ],
      pt === 3 ? a : b,
      falda,
      16,
    );
  }

  cara(p, { piel, pelo, viejo, cejas: o.cejas, ojo: e(['#4b2f1c', '#3a2416', '#5a6b3a', '#3f6178'], 13) });
  const ac = torsoVecino(o, r, p, nino, muj, pelo);
  cabezaVecino(o, e, p, ac, r, a, g, pelo);
  accesorios(o, p, g, r, e, muj);
  return { p, esc: nino ? 0.66 + r(23) * 0.1 : 0.94 + r(23) * 0.1 };
}
