// Piso continuo del paseo; los autos lo cruzan por encima.
import { calleCerca } from '../../ciudad/calles.js';
import { ciudad } from '../../ciudad/datos.js';
import { letrero } from '../../ciudad/letreros.js';
import { altura } from '../../ciudad/relieve.js';
import { azar } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';

function enCruce(x, z, m) {
  const c = calleCerca(x, z, c => !c.ped && c.hw > 2.5);
  return !!c && c.d < c.c.hw + m;
}

export function borde(z) {
  const P = ciudad.paseo;
  const i = Math.max(0, Math.min(P.length - 2, Math.floor((z - P[0][0]) / 4)));
  const a = P[i];
  const b = P[i + 1];
  const t = (z - a[0]) / 4;
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// eje de los rieles: sigue el centro del paseo con curvas largas, aunque el ancho cambie de una cuadra a otra
export function rielX(z) {
  let t = 0;
  let n = 0;
  for (const [k, a, b] of ciudad.paseo) {
    const w = 1 - Math.abs(k - z) / 90;
    if (w > 0) {
      t += ((a + b) / 2) * w;
      n += w;
    }
  }

  const u = Math.max(0, Math.min(1, (z - 62) / 60));
  const v = u * u * (3 - 2 * u);
  return 42.6 + (t / n - 2.4 - 42.6) * v;
}

const VEREDA = 4.3;
const LAJA = 358;
const palmaX = z => rielX(z) + 4.4; // al sur de Zegers la faja central es de piedra irregular

const palmas = () =>
  ciudad.paseo
    .map(q => q[0])
    .filter(z => z > 70 && z < 895 && z % 16 === 14 && z !== 206 && z !== 318 && !enCruce(palmaX(z), z, 3));

const CALLES = [
  ['ALMIRANTE LATORRE', 'Latorre'], ['GOROSTIAGA', 'Gorostiaga'], ['WILSON', 'Wilson'],
  ['ZEGERS', 'Zegers'], ["O'HIGGINS", "O'Higgins"], ['BULNES', 'Bulnes'], ['ORELLA', 'Orella'],
  ['RIQUELME', 'Riquelme'],
];

const cruces = () =>
  ciudad.calles.filter(
    c =>
      !c.ped &&
      c.hw > 2.5 &&
      CALLES.some(([k]) => c.nom.includes(k)) &&
      c.p.some(q => q[0] > 30 && q[0] < 58 && q[1] > 80 && q[1] < 890),
  );

const gris = (v, a = 0) => `rgb(${(v + a) | 0},${(v - 1) | 0},${(v - 4) | 0})`;

function camino(g, F, q, cierra = 1) {
  g.beginPath();
  q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u)));
  if (cierra) {
    g.closePath();
  }
}

// hiladas de piedras rectangulares: largo l, ancho w, tono medio v
function hiladas(g, F, s, x0, x1, z0, z1, l, w, v, dv, junta) {
  g.fillStyle = junta;
  const [X, Y] = F([x0, z0]);
  g.fillRect(X, Y, (x1 - x0) * s, (z1 - z0) * s);
  const j = Math.max(1, 0.035 * s);
  for (let i = Math.floor(x0 / w); i * w < x1; i++) {
    for (let k = Math.floor(z0 / l) - 1; k * l < z1; k++) {
      g.fillStyle = gris(v + (azar(i * 13.7 + k * 71.3) - 0.5) * dv);
      const [a, b] = F([i * w, (k + (i & 1) * 0.5) * l]);
      g.fillRect(a + j / 2, b + j / 2, w * s - j, l * s - j);
    }
  }
}

// piedra laja: polígonos irregulares sobre una malla de esquinas corridas
function lajas(g, F, s, x0, x1, z0, z1) {
  const P = 0.84;

  const E = (i, k) => [
    (i + (azar(i * 7.3 + k * 31.1) - 0.5) * 0.72) * P,
    (k + (azar(i * 17.9 + k * 5.7) - 0.5) * 0.72) * P,
  ];

  g.fillStyle = '#6f6d69';
  const [X, Y] = F([x0, z0]);
  g.fillRect(X, Y, (x1 - x0) * s, (z1 - z0) * s);

  const pieza = (q, r) => {
    const cx = q.reduce((a, u) => a + u[0], 0) / q.length;
    const cz = q.reduce((a, u) => a + u[1], 0) / q.length;
    camino(
      g,
      F,
      q.map(([x, z]) => {
        const d = Math.hypot(x - cx, z - cz) || 1;
        const m = Math.max(0, d - 0.055) / d;
        return [cx + (x - cx) * m, cz + (z - cz) * m];
      }),
    );
    g.fillStyle = gris(148 + r * 34);
    g.fill();
  };

  for (let i = Math.floor(x0 / P) - 1; i * P < x1 + P; i++) {
    for (let k = Math.floor(z0 / P) - 1; k * P < z1 + P; k++) {
      const a = E(i, k);
      const b = E(i + 1, k);
      const c = E(i + 1, k + 1);
      const d = E(i, k + 1);
      const r = azar(i * 3.1 + k * 9.7);
      if (r < 0.3) {
        pieza([a, b, c], r * 2);
        pieza([a, c, d], 1 - r);
      } else {
        pieza([a, b, c, d], (r * 7) % 1);
      }
    }
  }
}

// vereda: tablas a lo largo, juntas cada tres metros, franja de piedra y solera
function vereda(g, F, s, zs, lado) {
  const x = (k, o) => (lado < 0 ? borde(k)[0] - 0.6 + o : borde(k)[1] + 0.6 - o);
  const A = VEREDA + 0.6;
  const faja = (a, b) => [...zs.map(k => [x(k, a), k]), ...zs.map(k => [x(k, b), k]).reverse()];

  const linea = (o, c, w) => {
    camino(
      g,
      F,
      zs.map(k => [x(k, o), k]),
      0,
    );
    g.strokeStyle = c;
    g.lineWidth = Math.max(1, w * s);
    g.stroke();
  };

  camino(g, F, faja(0, A));
  g.fillStyle = '#8d8880';
  g.fill();
  for (let o = 0.1, i = 0; o < A - 1; o += 0.17, i++) {
    linea(o, azar(i * 3.3 + lado) < 0.5 ? 'rgba(62,56,50,.34)' : 'rgba(188,182,172,.3)', 0.07);
  }

  for (let k = Math.ceil(zs[0] / 3.2) * 3.2; k < zs.at(-1); k += 3.2) {
    camino(
      g,
      F,
      [
        [x(k, 0), k],
        [x(k, A - 0.95), k],
      ],
      0,
    );
    g.strokeStyle = 'rgba(48,44,40,.6)';
    g.lineWidth = 0.05 * s;
    g.stroke();
  }

  camino(g, F, faja(A - 0.95, A));
  g.fillStyle = '#a19d95';
  g.fill();
  for (let k = Math.ceil(zs[0] / 1.6) * 1.6; k < zs.at(-1); k += 1.6) {
    camino(
      g,
      F,
      [
        [x(k, A - 0.95), k],
        [x(k, A), k],
      ],
      0,
    );
    g.strokeStyle = 'rgba(70,66,60,.5)';
    g.lineWidth = 0.04 * s;
    g.stroke();
  }

  linea(A - 0.02, '#c2bdb1', 0.26);
  linea(A + 0.17, 'rgba(40,38,36,.55)', 0.1);
}

export function pisoPaseo(pano, rieles, n) {
  const C = cruces();
  const pal = palmas();
  for (let z = 60; z < 900; z += 40) {
    pano(20, z, 40, n, (g, s, F) => {
      const zs = [];
      for (let k = Math.max(62, z) - 1; k <= Math.min(905, z + 41); k += 2) {
        zs.push(k);
      }

      const a = zs[0];
      const b = zs.at(-1);
      g.save();
      camino(g, F, [
        ...zs.map(k => [borde(k)[0] - 0.6, k]),
        ...zs.map(k => [borde(k)[1] + 0.6, k]).reverse(),
      ]);
      g.clip();
      g.lineCap = 'butt';
      hiladas(g, F, s, 26, 60, a, b, 1.3, 0.62, 146, 26, '#77756f');

      const entre = (o, p, f) => {
        g.save();
        camino(g, F, [...zs.map(k => [rielX(k) + o, k]), ...zs.map(k => [rielX(k) + p, k]).reverse()]);
        g.clip();
        f();
        g.restore();
      };

      const tramo = (z0, z1, f) => {
        z0 = Math.max(a, z0);
        z1 = Math.min(b, z1);
        if (z1 > z0) {
          f(z0, z1);
        }
      };

      tramo(LAJA, 999, (u, v) => entre(2.6, 6.3, () => lajas(g, F, s, 36, 56, u, v)));
      for (const [o, p] of [
        [1.5, 2.6],
        [6.3, 7.4],
      ]) {
        entre(o, p, () => hiladas(g, F, s, 36, 60, a, b, 0.28, 0.275, 160, 30, '#605e5a'));
      }

      vereda(g, F, s, zs, -1);
      vereda(g, F, s, zs, 1);
      for (const p of pal) {
        if (p > z - 3 && p < z + 43) {
          const [X, Y] = F([palmaX(p), p]);
          for (const [r, c] of [
            [1.5, '#5f5d59'], [1.42, '#b4b1a9'], [1.2, '#5f5d59'], [1.14, '#5f8040'],
          ]) {
            g.beginPath();
            g.arc(X, Y, r * s, 0, 7);
            g.fillStyle = c;
            g.fill();
          }

          g.strokeStyle = '#6b6965';
          g.lineWidth = 0.04 * s;
          for (let i = 0; i < 26; i++) {
            const t = (i / 26) * 2 * Math.PI;
            g.beginPath();
            g.moveTo(X + Math.cos(t) * 1.2 * s, Y + Math.sin(t) * 1.2 * s);
            g.lineTo(X + Math.cos(t) * 1.42 * s, Y + Math.sin(t) * 1.42 * s);
            g.stroke();
          }
        }
      }

      // cruces: las veredas terminan en una solera y sigue el mismo adoquín gris del paseo, de lado a lado
      for (const c of C) {
        for (let i = 1; i < c.p.length; i++) {
          const [u, w] = [c.p[i - 1], c.p[i]];
          const l = Math.hypot(w[0] - u[0], w[1] - u[1]);
          const nx = -(w[1] - u[1]) / l;
          const nz = (w[0] - u[0]) / l;

          const q = h => [
            [u[0] + nx * h, u[1] + nz * h],
            [w[0] + nx * h, w[1] + nz * h],
            [w[0] - nx * h, w[1] - nz * h],
            [u[0] - nx * h, u[1] - nz * h],
          ];

          if (
            Math.max(u[0], w[0]) < 26 ||
            Math.min(u[0], w[0]) > 62 ||
            Math.min(u[1], w[1]) > b + 9 ||
            Math.max(u[1], w[1]) < a - 9
          ) {
            continue;
          }

          for (const l of [0, 1]) {
            g.save();
            const e = l ? 0.6 : -0.6;
            const h = l ? -VEREDA - 0.4 : VEREDA + 0.4;
            camino(g, F, [
              ...zs.map(k => [borde(k)[l] + e, k]),
              ...zs.map(k => [borde(k)[l] + h, k]).reverse(),
            ]);
            g.clip();
            camino(g, F, q(c.hw + 0.26));
            g.fillStyle = '#c2bdb1';
            g.fill();
            g.restore();
          }

          g.save();
          camino(g, F, q(c.hw));
          g.clip();
          hiladas(g, F, s, 26, 60, a, b, 0.56, 0.28, 141, 24, '#6c6a65');
          g.restore();
        }
      }

      rieles(
        g,
        F,
        s,
        zs.map(k => [rielX(k), k]),
      );
      g.restore();
    });
  }
}

export function hilerasPaseo(FAROLES, VERDE) {
  if (!ciudad.paseo) {
    return;
  }

  for (const z of palmas()) {
    VERDE.push([palmaX(z), z, 'palma', 0.95 + azar(z) * 0.4]);
  }

  for (const c of cruces()) {
    for (const q of [c.p[0], c.p.at(-1)]) {
      if (q[0] < 35 || q[0] > 55) {
        continue;
      }

      const n = CALLES.find(([k]) => c.nom.includes(k))[1];
      const z = q[1] + (n === 'Latorre' ? 9.5 : 7.6);
      const x = borde(z)[1] - VEREDA + 0.3;
      const y = Math.max(0.6, altura(x, z));
      if (FAROLES.some(f => Math.hypot(f[0] - x, f[1] - z) < 0.5)) {
        continue;
      }

      FAROLES.push([x, z, 0]);
      for (const l of [-1, 1]) {
        letrero({
          x: x + 0.78,
          z: z + l * 0.04,
          y: y + 2.75,
          r: l > 0 ? 0 : Math.PI,
          w: 1.35,
          h: 0.34,
          t: n,
          f: '#1f5a43',
          c: '#f3efe0',
          k: 't',
        });
      }
    }
  }

  for (const [z, a, b] of ciudad.paseo) {
    if (z % 24 === 6) {
      for (const x of [a + VEREDA - 0.3, b - VEREDA + 0.3]) {
        if (!enCruce(x, z, 2) && !FAROLES.some(f => Math.hypot(f[0] - x, f[1] - z) < 9)) {
          FAROLES.push([x, z, 0]);
        }
      }
    }
  }
}

// bancas, tótems blancos y bolardos bajos en las bocacalles
export function mueblesPaseo(p, y0, mad) {
  if (!ciudad.paseo) {
    return;
  }

  palmas().forEach((z, i) => {
    const x = palmaX(z);
    const y = y0(x, z);
    if (i % 2 === 0) {
      const w = z + 3.4;
      if (!enCruce(x, w, 2)) {
        p.caja(0.55, 0.08, 1.9, x, y + 0.45, w, mad);
        p.caja(0.08, 0.5, 1.9, x + 0.3, y + 0.55, w, mad);
        for (const o of [-0.7, 0.7]) {
          p.caja(0.45, 0.45, 0.1, x, y, w + o, '#2b2a29');
        }
      }
    }

    if (i % 5 === 2) {
      const w = z - 3.2;
      if (!enCruce(x, w, 2)) {
        p.caja(0.42, 1.15, 0.75, x, y, w, '#eceae4');
        p.caja(0.44, 0.7, 0.5, x, y + 0.22, w, '#8c9296');
      }
    }
  });

  // pileta celeste con reja verde y jardín redondo, como en el video
  const ronda = (x, z, a, n, f) => {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * Math.PI;
      f(x + Math.cos(t) * a, z + Math.sin(t) * a, -t + Math.PI / 2, t);
    }
  };

  const tope = (x, z, a, h) => {
    const q = [];
    ronda(x, z, a, 10, (u, v) => q.push([u, v]));
    solido(q, h);
  };

  {
    const z = 318;
    const x = palmaX(z);
    const y = y0(x, z);
    const V = '#2f6b52';
    const a = 2.5;
    const L = (2 * Math.PI * a) / 20;
    p.cil(a + 0.1, a + 0.15, 0.28, x, y, z, '#b9b5ab', 28);
    p.cil(a - 0.25, a - 0.25, 0.3, x, y, z, '#4fb0cf', 28);
    p.cil(0.35, 0.5, 0.7, x, y, z, '#c9c5ba', 12);
    p.cil(0.75, 0.3, 0.16, x, y + 0.7, z, '#c9c5ba', 14);
    ronda(x, z, a, 20, (u, v, r) => {
      for (const h of [0.4, 1.12]) {
        p.caja(L + 0.02, 0.05, 0.05, u, y + h, v, V, r);
      }

      for (const o of [-0.33, 0, 0.33]) {
        p.caja(0.035, 0.76, 0.035, u + Math.cos(r) * o * L, y + 0.38, v - Math.sin(r) * o * L, V);
      }
    });
    tope(x, z, a + 0.1, y + 1.2);
  }

  {
    const z = 206;
    const x = palmaX(z);
    const y = y0(x, z);
    const a = 1.9;
    p.cil(a, a + 0.06, 0.3, x, y, z, '#a9a59b', 24);
    p.cil(a - 0.22, a - 0.22, 0.33, x, y, z, '#6b5a44', 24);
    for (let i = 0; i < 26; i++) {
      const t = i * 2.4;
      const d = Math.sqrt(i / 26) * 1.45;
      const h = 0.25 + azar(i * 3.1) * 0.45;
      p.cil(
        0.02,
        0.13,
        h,
        x + Math.cos(t) * d,
        y + 0.32,
        z + Math.sin(t) * d,
        i % 3 ? '#66823f' : '#86984f',
        5,
      );
      if (i % 5 === 0) {
        p.esf(0.09, x + Math.cos(t) * d, y + 0.38 + h, z + Math.sin(t) * d, '#e6e2d4', 1, 6);
      }
    }

    tope(x, z, a, y + 0.35);
  }

  for (const c of cruces()) {
    for (const q of [c.p[0], c.p.at(-1)]) {
      if (q[0] < 35 || q[0] > 55 || Math.max(c.p[0][0], c.p.at(-1)[0]) < 60) {
        continue;
      }

      for (const s of [-1, 1]) {
        for (const o of [7.7, 9]) {
          const x0 = rielX(q[1]) + o;
          const h = calleCerca(x0, q[1], k => k === c);
          if (!h) {
            continue;
          }

          const z = h.z + s * 4.6;
          p.cil(0.13, 0.15, 0.62, x0, y0(x0, z), z, '#33413b', 9);
        }
      }
    }
  }
}
