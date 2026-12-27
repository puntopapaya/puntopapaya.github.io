// Suelo pintado de la península.
import { E as CE, W as CW, enZ } from '../../ciudad/ajuste-avenida.js';
import { ciudad } from '../../ciudad/datos.js';
import { azar } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { bocaEnt, enCas, ES, horario, med, RT } from './base.js';

// contorno amplio y redondeado: envolvente de círculos en cada vértice
function envolver(q, r) {
  const L = q
    .flatMap(([x, z]) =>
      Array.from({ length: 10 }, (_, i) => [x + Math.cos((i * PI) / 5) * r, z + Math.sin((i * PI) / 5) * r]),
    )
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

  const m = P => {
    const h = [];
    for (const p of P) {
      while (h.length > 1 && c(h.at(-2), h.at(-1), p) <= 0) {
        h.pop();
      }

      h.push(p);
    }

    h.pop();
    return h;
  };

  return [...m(L), ...m([...L].reverse())];
}

function tz(g, q, F, ce = 1) {
  g.beginPath();
  q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u)));
  if (ce) {
    g.closePath();
  }
}

function pasto(g, q, F, s, c = '#546f35') {
  g.save();
  tz(g, q, F);
  g.fillStyle = c;
  g.fill();
  g.clip();
  const X = q.map(u => u[0]);
  const Z = q.map(u => u[1]);
  const x0 = Math.min(...X);
  const z0 = Math.min(...Z);
  const w = Math.max(...X) - x0;
  const d = Math.max(...Z) - z0;
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = ['rgba(125,155,78,.35)', 'rgba(60,88,40,.35)', 'rgba(150,140,90,.18)'][i % 3];
    g.fillRect(...F([x0 + azar(i + x0) * w, z0 + azar(i * 1.7 + z0) * d]), 2 + (i % 7), 2 + (i % 4));
  }

  g.restore();
}

/** Césped del bandejón, por baldosas de 100 m. */
export function pintarBandejon(pano) {
  for (let z = 1036; z < 2770; z += 100) {
    const t = med.filter(u => u[0] > z - 6 && u[0] < z + 106);
    if (t.length < 2) {
      continue;
    }

    const x = Math.min(...t.map(u => u[1])) - 4;
    const an = Math.max(100, Math.max(...t.map(u => u[2])) - x + 4);
    pano(x, z, an, 1024, (g, s, F) => {
      for (let i = 1; i < t.length; i++) {
        if (t[i][0] - t[i - 1][0] < 5 && !(t[i][0] > 1084 && t[i][0] < 2376)) {
          const a = t[i - 1];
          const b = t[i];
          pasto(
            g,
            [
              [a[1], a[0]],
              [a[2], a[0]],
              [b[2], b[0]],
              [b[1], b[0]],
            ],
            F,
            s,
          );
          g.strokeStyle = '#d6ab35';
          g.lineWidth = 0.28 * s;
          for (const k of [1, 2]) {
            tz(
              g,
              [
                [a[k], a[0]],
                [b[k], b[0]],
              ],
              F,
              0,
            );
            g.stroke();
          }
        }
      }

      const Z0 = Math.max(1080, z - 6);
      const Z1 = Math.min(2376, z + 106);
      if (Z1 > Z0) {
        const q = [];
        const w = [];
        for (let k = Z0; k <= Z1; k += 2) {
          q.push([enZ(CW, k), k]);
          w.unshift([enZ(CE, k), k]);
        }

        g.save();
        tz(g, [...q, ...w], F);
        g.clip();
        pasto(g, [...q, ...w], F, s);
        g.lineCap = 'butt';
        g.lineJoin = 'round';

        const C = ciudad.calles.filter(c =>
          c.p.some(u => u[0] > x - 90 && u[0] < x + an + 90 && u[1] > z - 90 && u[1] < z + 190),
        );

        for (const [e, k] of [
          [1.2, 'y'],
          [0.5, ''],
        ]) {
          g.globalCompositeOperation = k ? 'source-atop' : 'destination-out';
          g.strokeStyle = '#d6ab35';
          for (const c of C) {
            g.lineWidth = (c.hw * 2 + e) * s;
            tz(g, c.p, F, 0);
            g.stroke();
          }
        }

        g.restore();
      }
    });
  }
}

/** Veredas propias alrededor de las torres, recortadas por las calles. */
export function pintarVeredas(pano) {
  const L = ciudad.edif.filter(e => e.torre && e.x > -60 && e.x < 920 && e.z > 1050);

  const Q = L.map(e => envolver(e.p, 4.5))
    .concat(
      Array.from({ length: 34 }, (_, i) => {
        const z = 1040 + i * 40;
        return [
          ...[0, 10, 20, 30, 40.5].map(d => [enZ(CE, z + d) + 3, z + d]),
          ...[40.5, 30, 20, 10, 0].map(d => [
            enZ(CE, z + d) + (z > 2240 ? 7.6 : z > 1590 && z < 1690 ? 30 : z > 1690 && z < 1860 ? 18 : 13),
            z + d,
          ]),
        ];
      }),
    )
    .concat([
      horario([
        [538, 1594], [560, 1546], [578, 1552], [556, 1604],
      ]),
      horario([
        [618, 1696], [668, 1660], [676, 1784], [656, 1774], [634, 1735],
      ]),
      horario([
        [711, 1972], [798, 1972], [798, 2063], [711, 2063],
      ]),
      horario([
        [596, 2745], [640, 2718], [694, 2738], [698, 2790], [676, 2816], [618, 2796],
      ]),
      horario([
        [588, 2436], [634, 2436], [634, 2470], [600, 2480],
      ]),
      horario([
        [552, 2620], [566, 2570], [592, 2528], [612, 2510], [634, 2528], [612, 2560], [590, 2620],
      ]),
    ]);

  const D = 130;
  const ox = ciudad.x0;
  const oz = ciudad.z0;
  const S = new Map();
  Q.forEach(q => {
    const X = q.map(u => Math.floor((u[0] - ox) / D));
    const Z = q.map(u => Math.floor((u[1] - oz) / D));
    for (let i = Math.min(...X); i <= Math.max(...X); i++) {
      for (let j = Math.min(...Z); j <= Math.max(...Z); j++) {
        const k = i + ',' + j;
        S.set(k, [...(S.get(k) || []), q]);
      }
    }
  });
  for (const [k, qs] of S) {
    const [i, j] = k.split(',').map(Number);
    const X0 = ox + i * D;
    const Z0 = oz + j * D;
    pano(X0, Z0, D, 512, (g, s, F) => {
      for (const q of qs) {
        g.save();
        tz(g, q, F);
        g.fillStyle = '#a9a497';
        g.fill();
        g.clip();
        for (let a = 0; a < 90; a++) {
          for (let b = 0; b < 90; b++) {
            const v = 186 + azar(a * 3.7 + b * 9.1 + i) * 14;
            g.fillStyle = `rgb(${v | 0},${(v - 5) | 0},${(v - 15) | 0})`;
            g.fillRect(a * 1.5 * s, b * 1.5 * s, 1.5 * s - 0.7, 1.5 * s - 0.7);
          }
        }

        g.restore();
      }

      g.globalCompositeOperation = 'destination-out';
      g.lineCap = g.lineJoin = 'round';
      for (const c of ciudad.calles) {
        if (!c.p.some(u => u[0] > X0 - 90 && u[0] < X0 + D + 90 && u[1] > Z0 - 90 && u[1] < Z0 + D + 90)) {
          continue;
        }

        g.lineWidth = (c.hw * 2 + 3.4) * s;
        tz(g, c.p, F, 0);
        g.stroke();
      }

      g.globalCompositeOperation = 'source-over';
    });
  }
}

export function pintarEstadio(pano) {
  pano(545, 2240, 80, 2048, (g, s, F) => {
    tz(g, ES, F);
    g.fillStyle = '#7d756a';
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 900; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)';
      g.fillRect(azar(i) * 2048, azar(i + 0.4) * 2048, 20 + azar(i + 0.2) * 60, 8 + azar(i + 0.7) * 30);
    }

    g.strokeStyle = 'rgba(230,227,216,.5)';
    g.lineWidth = 0.13 * s;
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 20; i++) {
        const a = enCas(-26 + i * 2.7, 7 + k * 13);
        const b = enCas(-26 + i * 2.7, 12 + k * 13);
        if (bocaEnt(...a) || bocaEnt(...b)) {
          continue;
        }

        tz(g, [a, b], F, 0);
        g.stroke();
      }
    }

    g.restore();
    tz(g, ES, F);
    g.strokeStyle = '#d5d0c4';
    g.lineWidth = 1.1 * s;
    g.stroke();
    tz(g, [enCas(-30, 1), enCas(30, 1), enCas(30, 6.6), enCas(-30, 6.6)], F);
    g.fillStyle = '#c4beb1';
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = 'rgba(110,104,95,.6)';
    g.lineWidth = 0.06 * s;
    for (let i = -30; i < 31; i += 1.5) {
      tz(g, [enCas(i, 0), enCas(i, 8)], F, 0);
      g.stroke();
    }

    for (let i = 0; i < 8; i += 1.5) {
      tz(g, [enCas(-31, i), enCas(31, i)], F, 0);
      g.stroke();
    }

    g.restore();
    // boca de la entrada: asfalto gastado que se abre hacia la avenida, césped a los lados con solera amarilla fina
    const o = (S, d) => [615.3 - 0.939 * S - 0.344 * d, 2296.7 - 0.344 * S + 0.939 * d];

    const poli = (q, col) => {
      tz(
        g,
        q.map(u => o(...u)),
        F,
      );
      g.fillStyle = col;
      g.fill();
    };

    const li = (q, w, col) => {
      tz(
        g,
        q.map(u => o(...u)),
        F,
        0,
      );
      g.lineWidth = w * s;
      g.strokeStyle = col;
      g.stroke();
    };

    g.lineCap = g.lineJoin = 'round';

    const boca = [
      [2.5, -10], [3.4, -8.2], [4.3, -7.1], [5.6, -6.6], [5.6, 6.6], [4.3, 7.1], [3.4, 8.2], [2.5, 10],
    ];

    poli(boca, '#8b8275');
    poli([
      [10.9, -8.9], [23, -9.5], [23, 9], [13.6, 7.4], [10.9, 7],
    ], '#7d756a');
    g.save();
    tz(
      g,
      [...boca, [10.9, 7], [23, 9], [23, -9.5], [10.9, -8.9]].map(u => o(...u)),
      F,
    );
    g.clip();
    for (let i = 0; i < 160; i++) {
      const S = 2 + azar(i * 1.3) * 21;
      const d = -10 + azar(i * 2.1 + 0.3) * 20;
      if (S > 5.4 && S < 11) {
        continue;
      }

      const [x, y] = F(o(S, d));
      g.fillStyle = i % 2 ? 'rgba(255,240,215,.07)' : 'rgba(40,34,28,.09)';
      g.beginPath();
      g.ellipse(x, y, (0.3 + azar(i) * 1.3) * s, (0.2 + azar(i + 0.4) * 0.6) * s, azar(i) * 3, 0, 7);
      g.fill();
    }

    g.restore();
    li(boca.slice(0, 4), 0.22, '#d3a932');
    li(boca.slice(4), 0.22, '#d3a932');
    poli([
      [11.6, -8.4], [11.4, -4.6], [12.2, -3.6], [18.6, -3.4], [19.4, -4.2], [19.4, -8.4],
    ], '#9b9183');
    poli([
      [11.4, 3.7], [15, 4.7], [18.4, 6.9], [18.6, 9], [11.2, 7.4],
    ], '#97866a');
    for (let i = 0; i < 4; i++) {
      li(
        [
          [11.7 + i * 1.1, 4.1 + i * 0.3],
          [11.3 + i * 1.1, 5.6 + i * 0.3],
        ],
        0.3,
        'rgba(212,170,58,.55)',
      );
    }
  });
}

/** Entrada y estacionamiento del casino. */
export function pintarEntradaCasino(pano) {
  pano(610, 2240, 175, 2048, (g, s, F) => {
    const S0 = [688, 2256];
    const sd = [-0.273, 0.962];
    const pt = (a, n) => [S0[0] + sd[0] * a + sd[1] * n, S0[1] + sd[1] * a - sd[0] * n];
    const z1 = 2378;
    const L = [];
    for (let z = 2244; z <= z1; z += 6) {
      L.push([enZ(CE, z) + 7.6, z]);
    }

    g.save();
    tz(g, [...L, pt(112, 96), pt(-2, 96)], F);
    g.fillStyle = '#a58c6d';
    g.fill();
    g.clip();
    for (let i = 0; i < 1600; i++) {
      const [x, y] = F([600 + azar(i) * 190, 2240 + azar(i * 1.7) * 150]);
      g.fillStyle = i % 2 ? 'rgba(214,186,146,.25)' : 'rgba(92,66,44,.18)';
      g.fillRect(x, y, 6 + azar(i + 0.2) * 40, 4 + azar(i + 0.4) * 16);
    }

    tz(g, [pt(-1, -8), pt(111, -8), pt(111, 0), pt(-1, 0)], F);
    g.fillStyle = 'rgba(150,92,62,.55)';
    g.fill();
    tz(g, [pt(0, 0), pt(110, 0), pt(110, 80), pt(0, 80)], F);
    g.fillStyle = '#7d8a4c';
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 2600; i++) {
      const [x, y] = F(pt(azar(i * 1.3) * 110, azar(i * 2.1 + 0.3) * 80));
      g.fillStyle = [
        'rgba(176,160,96,.4)',
        'rgba(86,116,54,.35)',
        'rgba(150,126,84,.3)',
        'rgba(110,132,66,.35)',
      ][i % 4];
      g.beginPath();
      g.ellipse(x, y, 6 + azar(i + 0.2) * 34, 4 + azar(i + 0.6) * 18, azar(i) * 3, 0, 7);
      g.fill();
    }

    for (const [a, n, r] of [
      [10, 40, 7],
      [100, 40, 7],
      [55, 40, 6],
    ]) {
      const [x, y] = F(pt(a, n));
      const q = g.createRadialGradient(x, y, 0, x, y, r * s);
      q.addColorStop(0, 'rgba(178,150,106,.8)');
      q.addColorStop(1, 'rgba(178,150,106,0)');
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, r * s, 0, 7);
      g.fill();
    }

    g.restore();
    g.strokeStyle = 'rgba(238,240,234,.62)';
    g.lineWidth = 0.14 * s;

    const caj = (a0, a1, n0, n1) => {
      tz(g, [pt(a0, n0), pt(a1, n0), pt(a1, n1), pt(a0, n1)], F);
      g.stroke();
    };

    caj(8, 102, 9, 71);
    caj(8, 24.5, 20, 60);
    caj(85.5, 102, 20, 60);
    caj(8, 13.5, 31, 49);
    caj(96.5, 102, 31, 49);
    tz(g, [pt(55, 9), pt(55, 71)], F, 0);
    g.stroke();
    {
      const [x, y] = F(pt(55, 40));
      g.beginPath();
      g.arc(x, y, 9.15 * s, 0, 7);
      g.stroke();
    }

    g.restore();
  });
}

/** Rotonda. */
export function pintarRotonda(pano) {
  pano(545, 2456, 54, 1024, (g, s, F) => {
    const [x, y] = F(RT);
    for (const [r, c] of [
      [21.6, '#d6ab35'],
      [21.2, '#546f35'],
      [14.6, '#bdb6a8'],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r * s, 0, 7);
      g.fill();
    }
  });
}

/** Pasto junto a la avenida. */
export function pintarPastoAvenida(pano) {
  for (const z of [1800, 1900]) {
    pano(690, z, 100, 1024, (g, s, F) => {
      pasto(g, [
        [706.5, 1802], [713, 1802], [713, 1918], [706.5, 1918],
      ], F, s);
      tz(g, [
        [694, 1862], [705.5, 1862], [705.5, 1962], [694, 1962],
      ], F);
      g.fillStyle = '#b9b3a8';
      g.fill();
      tz(g, [
        [694, 1918], [727, 1918], [727, 1962], [706.5, 1962],
      ], F);
      g.fillStyle = '#8f8a82';
      g.fill();
    });
  }

  for (let i = 0; i < 9; i++) {
    VERDE.push([709.5, 1806 + i * 13, 'palma', 1 + azar(i) * 0.35]);
  }

  for (let i = 0; i < 4; i++) {
    VERDE.push([714 + (i % 2) * 8, 1924 + i * 11, 'palma', 1.05]);
  }
}
