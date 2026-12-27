// Pradera de palmas.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { A, B, caj, en, mata, P, pasto, pinta, Q, RA, rot, tramo } from './base.js';

const RJ = '#a8402f';

function ba(pts, k = RJ, hf = altura) {
  for (let i = 1; i < pts.length; i++) {
    tramo(
      pts[i - 1],
      pts[i],
      1.9,
      (q, l) => {
        const y0 = hf(...en(q, -l / 2, 0));
        const y1 = hf(...en(q, l / 2, 0));
        const a = (y0 + y1) / 2;

        const vara = (r, d, h) =>
          q.add(
            new THREE.CylinderGeometry(r, r, Math.hypot(l, d) + 0.05, 6).rotateZ(PI / 2 + Math.atan2(d, l)),
            k,
            0,
            a + h,
            0,
          );

        vara(0.055, y1 - y0, 0.45);
        vara(0.055, y1 - y0, 1.05);
        vara(0.045, y1 - y0 + 0.6, 0.75);
        vara(0.045, y1 - y0 - 0.6, 0.75);
        q.cil(0.075, 0.075, 1.25, -l / 2, y0 - 0.05, 0, k, 6);
      },
      1.1,
      0.08,
    );
  }
}

const HG = ['#c3beb3', '#b7b2a7'];
const HO = '#aaa69c';

/** Escalera ancha de hormigón entre muros inclinados. */
function escalinataPradera() {
  const PR = [
    [414.6, 1424.5], [419, 1431], [430, 1451], [436, 1462.5], [430.6, 1464], [422.8, 1449.8],
    [414.5, 1434],
  ];

  const rampa = (x, z, l, ya, yb, g) => {
    P(399, 1433).add(
      new THREE.ExtrudeGeometry(
        new THREE.Shape(
          [
            [0, ya - 3.4],
            [l, yb - 1.6],
            [l, yb],
            [0, ya],
          ].map(u => new THREE.Vector2(...u)),
        ),
        { depth: g, bevelEnabled: false },
      ).rotateY(-PI / 2),
      HO,
      x + g / 2,
      0,
      z,
    );
    for (let i = 0; i < 6; i++) {
      solido(
        [
          [x - g / 2, z + (i * l) / 6],
          [x + g / 2, z + (i * l) / 6],
          [x + g / 2, z + ((i + 1) * l) / 6],
          [x - g / 2, z + ((i + 1) * l) / 6],
        ],
        ya + ((yb - ya) * (i + 0.5)) / 6,
      );
    }
  };

  pasto(PR, 77);
  pinta([...PR, PR[0]], '#bdb7ab', 0.3);
  for (const [x, z, e] of [
    [418, 1435, 1.25], [421, 1446.5, 1.1], [427, 1454, 1.3], [416, 1429, 1.05],
  ]) {
    VERDE.push([x, z, 'palma', e]);
  }

  ba([
    [392.2, 1431.6],
    [383.2, 1430.6],
  ]);
  // escalera ancha de hormigón entre muros inclinados
  const y0 = altura(399, 1430) + 0.04;
  for (let i = 0; i < 12; i++) {
    const z = 1430.6 + i * 0.82;
    const Y = y0 + 0.1 - i * 0.275;
    P(399, 1433).caja(10, 2.8, 0.84, 399, Y - 2.8, z + 0.41, HG[i % 2]);
    P(399, 1433).caja(10, 0.05, 0.06, 399, Y - 0.05, z + 0.82, '#8f8b82');
    solido(
      [
        [394, z],
        [404, z],
        [404, z + 0.83],
        [394, z + 0.83],
      ],
      Y,
    );
  }

  rampa(393.7, 1430.4, 11, y0 + 0.75, y0 - 2.5, 0.5);
  rampa(404.3, 1430.4, 11, y0 + 0.75, y0 - 2.5, 0.5);
  rampa(409.2, 1431, 8.4, y0 + 0.75, y0 - 1.9, 0.4);
  return y0;
}

/** Taludes verdes a los dos lados. */
function jardinerasPradera(y0) {
  const TI = '#6b543c';

  const hoja = (x, z, y, i) => {
    for (let j = 0; j < 6; j++) {
      P(399, 1433).add(
        new THREE.ConeGeometry(0.1, 1.05, 4)
          .translate(0, 0.5, 0)
          .rotateX(0.55 + azar(i + j) * 0.35)
          .rotateY(j * 1.05 + i),
        j % 2 ? '#7fb03f' : '#5f9236',
        x,
        y,
        z,
      );
    }
  };

  const tapiz = (a, b, c, d, n, hf) => {
    for (let i = 0; i < n; i++) {
      const x = a + azar(i + a) * (b - a);
      const z = c + azar(i + 0.5 + c) * (d - c);
      mata(
        P(399, 1433),
        x,
        hf(x, z) + 0.08,
        z,
        ['#5c8a33', '#6f9c3e', '#4d7a2c'][i % 3],
        0.22 + azar(i + 0.3) * 0.22,
      );
      if (i % 7 === 0) {
        hoja(x, z, hf(x, z), i);
      }
    }
  };

  pinta([
    [383, 1431.4], [393.4, 1431.4], [393.4, 1441], [383, 1438.4],
  ], TI);
  tapiz(383.6, 393.2, 1432.4, 1438, 95, altura);
  tramo([393.5, 1441.2], [382, 1438.6], 2.4, (q, l) => q.caja(l + 0.04, 1.5, 0.3, 0, q.y - 0.7, 0, HO), 0.8);
  for (const [z, d, Y] of [
    [1432.6, 3.6, y0 + 0.1],
    [1436.2, 3.4, y0 - 1.05],
  ]) {
    P(399, 1433).caja(4.5, 3.4, d, 406.8, Y - 3.4, z, HO);
    P(399, 1433).caja(4.1, 0.1, d - 0.5, 406.8, Y - 0.04, z, TI);
    solido(
      [
        [404.5, z - d / 2],
        [409, z - d / 2],
        [409, z + d / 2],
        [404.5, z + d / 2],
      ],
      Y,
    );
    tapiz(405, 408.6, z - d / 2 + 0.5, z + d / 2 - 0.5, 26, () => Y);
    hoja(405.6, z, Y, 3);
    hoja(407.6, z + 0.4, Y, 8);
  }

  pinta([
    [404.6, 1437.8], [409.4, 1437.8], [409, 1441], [404.6, 1441.4],
  ], '#a58a66');
  tapiz(405, 408.6, 1438.4, 1440.8, 22, altura);
}

/** Gradas curvas al borde del pasto. */
function gradasPradera() {
  // gradas curvas de hormigón al borde del pasto
  const gradas = (G, n, a) => {
    const L = [];
    for (let i = 1; i < G.length; i++) {
      for (let j = 0; j < 4; j++) {
        const t = j / 4;
        L.push([G[i - 1][0] + (G[i][0] - G[i - 1][0]) * t, G[i - 1][1] + (G[i][1] - G[i - 1][1]) * t]);
      }
    }

    L.push(G.at(-1));
    for (let i = 1; i < L.length; i++) {
      const A1 = L[i - 1];
      const B1 = L[i];
      const l = Math.hypot(B1[0] - A1[0], B1[1] - A1[1]);
      const q = Q((A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2, -Math.atan2(B1[1] - A1[1], B1[0] - A1[0]));

      const alto = () => {
        const m = G[0];
        const f = G.at(-1);
        const t = (q.z - m[1]) / (f[1] - m[1]);
        return (
          (altura(m[0] + 2.4, m[1] - 0.8) + 0.25) * (1 - t) + (altura(f[0] + 2.4, f[1] - 0.8) + 0.25) * t
        );
      };

      const Y = alto();
      const pie = altura(...en(q, 0, n * a)) + 0.1;
      const h = Math.max(0.24, (Y - pie) / n);
      q.caja(l + 0.3, 2.2, 1.9, 0, Y - 2.25, -1, '#688a3f');
      for (let k = 0; k < n; k++) {
        const y = Y - k * h;
        q.caja(l + 0.22, 3, a + 0.02, 0, y - 3, (k + 0.5) * a, HG[k % 2]);
        q.caja(l + 0.22, 0.05, 0.05, 0, y - 0.06, (k + 1) * a, '#8f8b82');
        caj(q, -l / 2 - 0.1, l / 2 + 0.1, k * a, (k + 1) * a, y);
      }

      caj(q, -l / 2, l / 2, -1.9, 0, Y);
    }
  };

  gradas([
    [413.8, 1433.6], [416, 1438.4], [418.8, 1444], [422.3, 1450],
  ], 7, 0.7);
  gradas(
    [
      [433, 1465.6],
      [436.4, 1471.4],
      [440.4, 1477.6],
    ],
    4,
    1,
  );
  pinta([
    [434, 1465], [437, 1463.6], [448, 1480], [441, 1479],
  ], '#c4bdb0');
  pinta([
    [394, 1441.6], [408, 1441.6], [414, 1449], [421, 1461],
  ], '#c4bdb0', 3.4);
  {
    // pasamanos verde oscuro en la segunda gradería
    const q = Q(436.4, 1471.4, -Math.atan2(12, 7.4));
    const VO = '#24423a';
    const a = altura(...en(q, 0, -1.6)) + 0.25;
    const b = altura(...en(q, 0, 4.2)) + 0.1;
    const l = 4.6;
    for (const u of [-1, 1]) {
      q.add(
        new THREE.CylinderGeometry(0.045, 0.045, Math.hypot(l, a - b), 6).rotateX(
          PI / 2 + Math.atan2(a - b, l),
        ),
        VO,
        u,
        (a + b) / 2 + 1,
        l / 2 - 0.2,
      );
      q.cil(0.045, 0.045, 1, u, a, -0.2, VO, 6);
      q.cil(0.045, 0.045, 1, u, b, l - 0.2, VO, 6);
    }
  }
}

/** Rampa con doble baranda roja. */
function rampaPradera() {
  {
    // rampa con doble baranda roja entre el pasto y el sendero de tablas
    const a = [422.5, 1450.4];
    const b = [429.6, 1463.6];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const nn = [-t[1], t[0]];
    const ya = altura(a[0] + 2, a[1] - 1) + 0.2;
    const yb = altura(b[0] + nn[0] * 1.2, b[1] + nn[1] * 1.2) + 0.08;

    const h = (x, z) => {
      const s = ((x - a[0]) * t[0] + (z - a[1]) * t[1]) / L;
      return ya + (yb - ya) * Math.max(0, Math.min(1, s));
    };

    const g = (s, d) => [a[0] + t[0] * s + nn[0] * d, a[1] + t[1] * s + nn[1] * d];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const c = g(((i + 0.5) * L) / n, 1.2);
      const q = Q(...c, -Math.atan2(t[1], t[0]));
      const y = h(...c);
      q.add(
        new THREE.BoxGeometry(L / n + 0.1, 2.6, 2.6).rotateZ(Math.atan2(yb - ya, L)),
        i % 2 ? '#bdb8ad' : '#c1bcb1',
        0,
        y - 1.3,
        0,
      );
      caj(q, -L / n / 2, L / n / 2, -1.3, 1.3, y);
    }

    ba([g(0, 0), g(L, 0)], RJ, h);
    ba([g(1.6, 2.4), g(L, 2.4)], RJ, h);
  }

  {
    // muro pintado bajo la terraza de los baños
    const q = Q(379.2, 1437.9);
    const y = q.y;
    q.caja(3.8, 2.1, 0.1, 0, y + 0.1, 0, '#efe6c8');
    for (let i = 0; i < 16; i++) {
      const g = 0.22 + azar(i) * 0.3;
      q.add(
        new THREE.CylinderGeometry(g, g, 0.05, 10).rotateX(PI / 2).scale(1, 1.4, 1),
        ['#6d4a86', '#6d4a86', '#8d64a6', '#f0cf6a', '#a8d4e0'][i % 5],
        (azar(i + 0.3) - 0.5) * 3,
        y + 0.6 + azar(i + 0.6) * 1.1,
        0.08 + i * 0.003,
      );
    }
  }
}

/** Caja de hormigón bajo la explanada, con terraza. */
function serviciosHigienicos() {
  const x0 = 366;
  const x1 = 381.4;
  const z0 = 1429.6;
  const z1 = 1438;
  const y = altura(374, 1429) + 0.06;
  const q = Q((x0 + x1) / 2, (z0 + z1) / 2);
  const a = (x1 - x0) / 2;
  const b = (z1 - z0) / 2;
  const OCR = '#c69435';
  q.caja(a * 2, 0.35, b * 2, 0, y - 0.35, 0, '#b3afa6');
  q.caja(a * 2 - 0.5, 6, b * 2 - 0.5, 0, y - 6.3, 0, '#9c9a94');
  solido(
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    y,
  );
  for (const [u, k] of [
    [-4.5, '#2f6f9a'],
    [0, '#8c3b2c'],
    [4.5, '#2f6f9a'],
  ]) {
    q.caja(1.4, 2.2, 0.1, u, y - 2.9, b - 0.2, k);
    q.caja(1.8, 0.15, 0.7, u, y - 0.6, b, '#c9c4b8');
  }

  const oc = p => {
    for (let i = 1; i < p.length; i++) {
      const [A1, B1] = [p[i - 1], p[i]];
      const L = Math.hypot(B1[0] - A1[0], B1[1] - A1[1]);
      const n = Math.round(L / 1.6);
      const r = Math.atan2(-(B1[1] - A1[1]), B1[0] - A1[0]);
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n;
        const u = A1[0] + (B1[0] - A1[0]) * t;
        const w = A1[1] + (B1[1] - A1[1]) * t;
        const l = L / n;
        for (const h of [0.3, 0.7, 1.1]) {
          q.caja(l + 0.06, 0.1, 0.07, u, y + h, w, OCR, r);
        }

        for (let k = 0; k < 5; k++) {
          q.caja(
            0.07,
            1.15,
            0.05,
            u + Math.cos(r) * (k / 5 - 0.5) * l,
            y,
            w - Math.sin(r) * (k / 5 - 0.5) * l,
            '#b98728',
            r,
          );
        }
      }

      const e = 0.08;
      const X = [Math.min(A1[0], B1[0]) - e, Math.max(A1[0], B1[0]) + e];
      const Zz = [Math.min(A1[1], B1[1]) - e, Math.max(A1[1], B1[1]) + e];
      caj(q, X[0], X[1], Zz[0], Zz[1], y + 1.15);
    }
  };

  oc([
    [-a, -b + 0.1],
    [-a, b - 0.1],
    [a, b - 0.1],
    [a, -b + 1],
  ]);
  for (let i = 0; i < 4; i++) {
    for (const w of [-2.4, 2.6]) {
      q.cil(0.07, 0.07, 2.7, -a + 1 + i * 3, y, w, '#8f5c2e', 6);
    }
  }

  for (let i = 0; i < 12; i++) {
    q.caja(0.14, 0.08, 6, -a + 0.7 + i * 0.86, y + 2.7, 0.1, '#b98728');
  }

  for (const w of [-2.4, 2.6]) {
    q.caja(10.4, 0.14, 0.12, -a + 5.4, y + 2.58, w, '#8f5c2e');
  }

  const T1 = Q(383, 1428.6, 0.35);
  const t = T1.y;
  T1.caja(1.1, 4.1, 0.24, 0, t - 0.1, 0, '#8d3427');
  for (let i = 0; i < 6; i++) {
    T1.caja(0.03, 4.1, 0.27, -0.5 + i * 0.2, t - 0.1, 0, '#6e261c');
  }

  T1.caja(1.2, 0.14, 0.34, 0, t + 3.95, 0, '#6e261c');
  for (const s of [-1, 1]) {
    T1.cil(0.1, 0.1, 0.04, s * 0.27, t + 1.5, 0.15, B, 10);
    T1.caja(s > 0 ? 0.3 : 0.22, 0.5, 0.04, s * 0.27, t + 0.85, 0.14, B);
    T1.caja(0.14, 0.55, 0.04, s * 0.27, t + 0.32, 0.14, B);
  }

  rot(T1, 0, 0.15, t + 1.85, {
    w: 1.02,
    h: 1.9,
    caja: 0.04,
    t: 'Servicios',
    s: 'higiénicos',
    f: '#8d3427',
    c: '#fff',
    k: 's',
  });
  caj(T1, -0.55, 0.55, -0.14, 0.14, t + 4);
  const J = Q(379.6, 1427.6);
  const j = J.y;
  for (const u of [-1.9, 0, 1.9]) {
    J.caja(0.12, 2.5, 0.12, u, j, 0, OCR);
  }

  for (const h of [0.1, 2.4]) {
    J.caja(3.9, 0.12, 0.1, 0, j + h, 0, OCR);
  }

  for (let i = 0; i < 10; i++) {
    J.caja(0.06, 2.4, 0.05, -1.8 + i * 0.2, j, 0, '#d9a94a');
  }

  J.caja(1.7, 2.35, 0.07, 1, j + 0.05, 0, '#cf9a38');
  caj(J, -2, 2, -0.1, 0.1, j + 2.4);
}

/** Asiento de piedra blanca, guardias y carrito de helados. */
function descansoPradera() {
  const p = Q(...A(51.8, 17));
  p.caja(1.5, 0.9, 0.8, 0, p.y - 0.1, 0, '#e4e1d8');
  p.add(new THREE.TorusGeometry(0.45, 0.16, 7, 16).scale(1.3, 1, 1.4), '#efece4', 0, p.y + 0.95, 0);
  caj(p, -0.75, 0.75, -0.4, 0.4, p.y + 1.1);
  for (const [s, d] of [
    [51.6, 11.2],
    [51.6, 12.6],
  ]) {
    const m = Q(...A(s, d), RA + PI / 2 + PI);
    const y = m.y;
    const PI_ = '#a8744f';
    const NV = '#24304e';
    for (const u of [-0.1, 0.1]) {
      m.caja(0.15, 0.82, 0.17, u, y + 0.04, 0, NV);
      m.caja(0.15, 0.08, 0.28, u, y, 0.04, '#17181a');
    }

    m.caja(0.42, 0.6, 0.25, 0, y + 0.84, 0, '#2c3b62');
    for (const u of [-0.27, 0.27]) {
      m.caja(0.12, 0.56, 0.14, u, y + 0.86, 0, '#2c3b62');
      m.caja(0.1, 0.12, 0.1, u, y + 0.76, 0, PI_);
    }

    m.cil(0.06, 0.06, 0.1, 0, y + 1.42, 0, PI_, 8);
    m.add(new THREE.SphereGeometry(0.15, 12, 10).scale(0.95, 1.12, 1), PI_, 0, y + 1.63, 0);
    m.cil(0.17, 0.17, 0.1, 0, y + 1.7, 0, NV, 12);
    m.caja(0.24, 0.03, 0.16, 0, y + 1.7, 0.19, NV);
    caj(m, -0.25, 0.25, -0.2, 0.2, y + 1.7);
  }

  const c = Q(...A(60, 9.6), RA + 0.4);
  const y = c.y;
  c.caja(1.5, 0.75, 0.85, 0, y + 0.35, 0, '#c9271f');
  c.caja(1.56, 0.08, 0.92, 0, y + 1.08, 0, B);
  rot(c, 0, 0.45, y + 0.45, {
    w: 1.2,
    h: 0.5,
    caja: 0.03,
    t: 'Helados',
    f: '#c9271f',
    c: '#fff',
    k: 's',
  });
  for (const [u, w] of [
    [-0.55, 0.48],
    [-0.55, -0.48],
    [1.5, 0],
  ]) {
    c.add(new THREE.TorusGeometry(0.32, 0.04, 6, 16), '#1f2123', u, y + 0.36, w);
  }

  c.caja(1.2, 0.06, 0.06, 1.1, y + 0.7, 0, '#8a1c16');
  c.caja(0.3, 0.07, 0.22, 1.35, y + 1, 0, '#1f2123');
  c.cil(0.03, 0.03, 1.5, -0.3, y + 1.1, 0, B, 6);
  for (let i = 0; i < 10; i++) {
    c.add(
      new THREE.ConeGeometry(1.3, 0.5, 4, 1, true, (i * PI) / 5, PI / 5),
      i % 2 ? '#f6f4ee' : '#d22f27',
      -0.3,
      y + 2.75,
      0,
    );
  }

  caj(c, -0.8, 1.8, -0.5, 0.5, y + 1.2);
  for (const [x, z] of [
    [406.5, 1445.4],
    [414.5, 1455],
    [372, 1440],
  ]) {
    const m = Q(x, z);
    m.cil(0.06, 0.09, 7.5, 0, m.y - 0.2, 0, '#eceded', 7);
    m.caja(0.9, 0.1, 0.22, 0.4, m.y + 7.2, 0, '#e2e4e4');
    m.cil(0.3, 0.25, 0.85, 0.65, m.y + 0.1, 0, '#2f9a48', 10);
    m.cil(0.32, 0.32, 0.08, 0.65, m.y + 0.93, 0, '#247a39', 10);
    caj(m, -0.12, 0.9, -0.25, 0.25, m.y + 1);
  }

  // vestidores de colores y estacas a lo largo de la baranda
  for (let i = 0; i < 6; i++) {
    const m = Q(414.6 + i * 0.9, 1466 + i * 1.75, 1.1);
    const y = m.y;
    const k = ['#e6b93a', '#c9392f', '#3f9a52', '#e6b93a', '#3f9a52', '#c9392f'][i];
    m.caja(1.3, 2.1, 1.2, 0, y, 0, k);
    m.caja(0.7, 1.8, 0.05, 0, y + 0.1, 0.61, B);
    m.caja(1.45, 0.1, 1.4, 0, y + 2.1, 0, '#f3f1ea');
    caj(m, -0.65, 0.65, -0.6, 0.6, y + 2.1);
  }
}

/** Pradera con palmas entre la vereda y la baranda, con solera y sendero en diagonal. */
export function praderaDePalmas() {
  const y0 = escalinataPradera();
  jardinerasPradera(y0);
  gradasPradera();
  rampaPradera();
  serviciosHigienicos();
  descansoPradera();
}
