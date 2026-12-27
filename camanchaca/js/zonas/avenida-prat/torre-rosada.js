// Torre rosada y entradas a la playa.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import {
  A,
  base,
  caj,
  lad,
  mata,
  mete,
  P,
  pasto,
  pinta,
  prisma,
  Q,
  RA,
  rect,
  tramo,
  vidrio,
} from './base.js';
import { praderaDePalmas } from './pradera.js';

function pino(x, z, h) {
  const q = Q(x, z);
  q.cil(0.08, 0.32, h, 0, q.y - 0.2, 0, '#6b5440', 8);
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const r = (1 - t) * h * 0.3 + 0.4;
    const y = q.y + h * (0.2 + t * 0.78);
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3 + i * 0.5;
      q.add(
        new THREE.CylinderGeometry(0.05, 0.16, r, 5)
          .rotateZ(-1.35)
          .translate(r / 2, 0, 0)
          .rotateY(a),
        i % 2 ? '#2f5236' : '#3a6340',
        0,
        y,
        0,
      );
      mata(q, Math.cos(a) * r, y + r * 0.13, -Math.sin(a) * r, '#33583a', 0.32);
    }
  }

  caj(q, -0.3, 0.3, -0.3, 0.3, q.y + h * 0.2);
}

const CR = '#eee5d2';

/** Torre: dos alas rosadas con cuerpo crema al centro, balcones vidriados al norte y al sur (u+ = norte, w+ = avenida). */
function torreRosada() {
  const RS = '#d9a3a8';
  const C2 = '#dccdae';
  const q = Q(...A(19, 13), RA);
  const c = rect(-8.4, 8.4, -8.6, 8.6);
  const y = base(q, -10, 10, -9, 9);
  const n = 15;
  const f = 2.72;
  const y1 = y + 3.2;
  const H = n * f;
  const NE = ['#3a4248', '#4d585f', '#2c3337', '#646f74'];

  const ven = (m, u, h, a, w, k = 0) => {
    m.caja(a + 0.14, w + 0.14, 0.08, u, h - 0.07, 8.62 + k, '#f0e6e2');
    m.caja(a, w, 0.1, u, h, 8.64 + k, NE[Math.floor(azar(u * 7 + h) * 4)]);
  };

  prisma(q, c, y - 1.2, H + 5.2, RS);
  q.caja(18, 0.5, 18.4, 0, y1 - 0.4, 0, CR);
  for (const e of [0, PI]) {
    const m = lad(q, e); // frente a la avenida y frente al mar
    for (const s of [-1, 1]) {
      m.caja(1, H + 5.6, 0.3, s * 2.35, y, 8.52, '#4a4044');
      for (let h = 0; h < n; h++) {
        const Y = y1 + h * f;
        ven(m, s * 4.3, Y + 1, 1.35, 1.15);
        ven(m, s * 6.6, Y + 1.35, 0.55, 0.6);
        m.caja(0.7, 1, 0.06, s * 2.35, Y + 1.1, 8.68, NE[h % 4]);
      }

      m.caja(6, 1.5, 0.3, s * 5.6, y1 + H + 0.9, 8.5, RS);
    }

    m.caja(3.6, H + 4.4, 1.5, 0, y, 8.3, C2);
    m.dos(4.4, 1.3, 1.5, 0, y1 + H + 1.1, 8.3, C2);
    m.caja(4.2, 1.3, 1.1, 0, y1 + H - 0.1, 8.2, C2);
    m.add(
      new THREE.CylinderGeometry(0.95, 0.95, 0.1, 20, 1, false, -PI / 2, PI).rotateX(PI / 2).rotateZ(0),
      '#4a4044',
      0,
      y1 + H + 0.3,
      9.06,
    );
    if (!e) {
      m.caja(2.4, 2.5, 0.1, 0, y + 0.1, 9.08, '#33424a');
      m.caja(4.4, 0.2, 1.8, 0, y + 2.8, 9.6, CR);
    }
  }

  // balcones: norte completo; al sur, franja del mar, paño rosado con ventanas y balcones anchos hacia la avenida
  const bal = (s, a, b, h) => {
    const u0 = s * 8.3;
    const u1 = s * 10;
    const e = 0.75;

    const o =
      s > 0
        ? [
            [u0, a],
            [u1 - e, a],
            [u1, a + e],
            [u1, b - e],
            [u1 - e, b],
            [u0, b],
          ]
        : [
            [u0, b],
            [u1 + e, b],
            [u1, b - e],
            [u1, a + e],
            [u1 + e, a],
            [u0, a],
          ];

    const Y = y1 + h * f;
    prisma(q, o, Y - 0.15, 1.02, CR);
    vidrio(q, mete(o, h % 4 === 1 ? 0.75 : 0.22), Y + 0.87, 1.72, 1.5, NE, '#2a2d30', h * 7 + a, 1);
  };

  for (let h = 0; h < n; h++) {
    bal(1, -8.6, -0.2, h);
    bal(1, 0.2, 8.6, h);
    bal(-1, -8.6, -5.6, h);
    bal(-1, -0.6, 8.6, h);
    const m = lad(q, -PI / 2);
    const Y = y1 + h * f;
    ven(m, -1.9, Y + 1, 0.95, 1.05, -0.2);
    ven(m, -4.1, Y + 1, 0.95, 1.05, -0.2);
  }

  bal(-1, -0.6, 8.6, n);
  bal(1, -8.6, 8.6, n);
  q.caja(18.6, 0.35, 9.3, -0.5, y1 + H + f + 0.1, 4, CR);
  q.caja(16.8, f, 9, 0, y1 + H, 4, RS);
  prisma(q, c, y1 + H + 0.9, 0.3, CR);
  q.caja(5, 2.6, 5, 0, y1 + H + f, 1, '#cfb9b4');
  for (const [u, w] of [
    [-3, 2],
    [3, 0],
  ]) {
    q.cil(0.04, 0.05, 4, u, y1 + H + f + 2, w, '#c9c9c4', 5);
  }

  caj(q, -10, 10, -8.7, 9.2, y1 + H + 2);
}

/** Cierres de la torre rosada, con acceso y portón. */
function cierresTorreRosada() {
  // cierre: listones café sobre zócalo blanco con alambre; hacia la playa termina en muro blanco con buganvilia
  const cierre = (a, b, zoc = '#eeeae0') =>
    tramo(
      A(...a),
      A(...b),
      2.6,
      (q, l) => {
        q.caja(l + 0.04, 1.3, 0.24, 0, q.y - 0.7, 0, zoc);
        for (let i = 0; i < 11; i++) {
          q.caja(
            l / 11 - 0.05,
            1.45,
            0.06 + (i % 2) * 0.05,
            -l / 2 + ((i + 0.5) * l) / 11,
            q.y + 0.6,
            0,
            i % 3 ? '#77513f' : '#8a6350',
          );
        }

        q.caja(l, 0.08, 0.12, 0, q.y + 1.9, 0, '#5d3f31');
        for (const h of [2.15, 2.35]) {
          q.caja(l, 0.02, 0.02, 0, q.y + h, 0, '#9a9d9c');
        }

        q.caja(0.05, 0.55, 0.05, -l / 2, q.y + 1.95, 0, '#6d7070');
      },
      2.1,
    );

  cierre([0, 0], [16, 0], '#e8dfc6');
  cierre([22, 0], [50, 4.8], '#e8dfc6');
  cierre([0, 0], [0, 25]);
  cierre([0, 25], [49, 26.5]);
  cierre([50, 12], [49, 26.5]);
  tramo(
    A(50, 4.8),
    A(50, 12),
    3.2,
    (q, l, i) => {
      q.caja(l + 0.04, 2.9, 0.3, 0, q.y - 0.8, 0, '#e9e6dc');
      q.caja(l + 0.04, 0.12, 0.4, 0, q.y + 2.1, 0, '#cfcabd');
      for (let k = 0; k < 9; k++) {
        mata(
          q,
          (azar(i + k) - 0.5) * l,
          q.y + 1.9 + azar(k) * 0.5,
          (i ? 1 : -0.2) * 0.2,
          k % 4 ? '#4f7434' : '#c0397a',
          0.3,
        );
      }
    },
    2.2,
  );
  {
    const q = Q(...A(19, 0), RA);
    const y = q.y;
    for (const u of [-3, 3]) {
      q.caja(0.6, 2.6, 0.6, u, y - 0.3, 0, CR);
      caj(q, u - 0.3, u + 0.3, -0.3, 0.3, y + 2.3);
    }

    for (let i = 0; i < 18; i++) {
      q.caja(0.06, 1.9, 0.06, -2.6 + i * 0.306, y + 0.1, 0, '#5d3f31');
    }

    for (const h of [0.2, 1.85]) {
      q.caja(5.4, 0.08, 0.08, 0, y + h, 0, '#5d3f31');
    }

    caj(q, -2.7, 2.7, -0.1, 0.1, y + 2);
  }

  pino(...A(27, 2.6), 21);
  pino(...A(3, 11), 19);
  const g = Q(...A(-2.4, 2), RA);
  for (const u of [-1.4, 1.4]) {
    mata(g, u, g.y + 0.3, 0, '#4f7434', 0.5);
  }

  for (let i = 0; i < 16; i++) {
    const [x, z] = A(51.2, 5.4 + i * 0.9);
    const y = altura(x, z);
    mata(
      P(x, z),
      x,
      y + 0.35 + azar(i) * 0.4,
      z,
      ['#4f7434', '#5f8a3e', '#446a2e', '#c0397a'][i % 9 === 4 ? 3 : i % 3],
      0.45 + azar(i + 0.4) * 0.5,
    );
  }
}

/** Franja de pasto al pie del cierre y explanada de hormigón que baja a la playa. */
function explanadaDeHormigon() {
  pasto([A(50.3, 5), A(53.4, 5.2), A(52.8, 21), A(50, 26)], 41);

  const EX = [
    A(53.4, 5.3),
    A(61, 7.3),
    A(71, 9.5),
    [414.2, 1426],
    [410, 1431.5],
    [404.5, 1431.5],
    [394, 1431],
    [381, 1429.5],
    [365, 1429.5],
    [364, 1424],
    [370, 1419],
    A(52.8, 21),
  ];

  pinta(EX, '#c4bdb0');
  for (let i = 0; i < 6; i++) {
    pinta([A(54 + i * 3, 6 + i * 0.7), [368 + i * 8, 1429]], '#a39c8f', 0.06);
  }

  for (let i = 1; i < 5; i++) {
    pinta([A(53, 6 + i * 4), A(62 + i * 1.5, 5 + i * 4)], '#a39c8f', 0.06);
  }

  for (const [s, d] of [
    [55, 9],
    [56.5, 14],
    [60, 6],
  ]) {
    pinta([A(s, d), A(s + 1.6, d), A(s + 1.6, d + 1), A(s, d + 1)], '#8f8b83');
  }
}

/** Sendero norte: huinchas rojizas y agaves; toldos invertidos junto a la explanada. */
function senderoNorte() {
  const a = [368.5, 1355.6];
  const b = [336.5, 1374.6];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n = [-t[1], t[0]];
  const g = (s, d) => [a[0] + t[0] * s + n[0] * d, a[1] + t[1] * s + n[1] * d];
  pinta([g(0, -2.8), g(L, -2.8), g(L, 2.8), g(0, 2.8)], '#d3c8b6');
  for (const d of [-2.5, -1.3, 1.3, 2.5]) {
    pinta([g(0, d), g(L, d)], '#b98a7c', 0.34);
  }

  for (let i = 0; i <= L / 4.4; i++) {
    pinta([g(i * 4.4, -2.7), g(i * 4.4, 2.7)], '#b98a7c', 0.34);
  }

  for (let i = 0; i < L; i += 0.6) {
    pinta([g(i, -2.7), g(i, 2.7)], 'rgba(120,105,90,.35)', 0.03);
  }

  for (let i = 0; i < 7; i++) {
    const [x, z] = g(9 + i * 3.4, 3.7);
    const m = Q(x, z);
    const m2 = Q(...g(9 + i * 3.4, -3.7));
    for (const o of i % 2 ? [m] : [m, m2]) {
      for (let j = 0; j < 7; j++) {
        o.add(
          new THREE.ConeGeometry(0.11, 1.1, 4)
            .translate(0, 0.5, 0)
            .rotateX(0.7)
            .rotateY(j * 0.9 + i),
          j % 2 ? '#6d9a48' : '#4f7a35',
          0,
          o.y,
          0,
        );
      }
    }
  }

  for (let i = 0; i < 4; i++) {
    const m = Q(343.5 + i * 0.5, 1361 - i * 6.4, 0.1);
    const y = m.y;
    m.cil(0.08, 0.11, 4.6, 0, y - 0.1, 0, '#8b8f90', 7);
    for (const [u, w] of [
      [-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6],
    ]) {
      m.add(
        new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(3.67, 1.1), 5)
          .rotateZ(-Math.atan2(3.67, 1.1))
          .rotateY(-Math.atan2(w, u)),
        '#8b8f90',
        u / 2,
        y + 4,
        w / 2,
      );
    }

    m.add(
      new THREE.CylinderGeometry(3.7, 0.3, 0.9, 4, 1, true).rotateY(PI / 4),
      i % 2 ? '#d8c7a0' : '#cbb88e',
      0,
      y + 4.15,
      0,
    );
    caj(m, -0.13, 0.13, -0.13, 0.13, y + 4.4);
  }
}

/** Torre rosada del norte de Cavancha y las entradas a la playa. */
export function torreRosadaYEntradas() {
  torreRosada();
  cierresTorreRosada();
  explanadaDeHormigon();
  praderaDePalmas();
  senderoNorte();
}
