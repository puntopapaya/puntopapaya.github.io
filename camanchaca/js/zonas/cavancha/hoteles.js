// Hoteles de la península.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { arco, baranda } from '../baquedano/base.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import {
  adentro,
  alza,
  B,
  cg,
  faja,
  horario,
  libre,
  limpio,
  linea,
  pano_,
  RT,
  suma,
  tapa,
  V,
  vl,
} from './base.js';

// Terrado Cavancha: prisma de vidrio turquesa con aleta de hormigón y zócalo de piedra
export function terrado(p, W) {
  const q = marco(p, 0, 0, 0);
  const g = marco(W, 0, 0, 0);
  const a = 25;
  const d = 15;
  const H = 45;
  const gl = (h, y) => ['#3f98a0', '#4aa6ab', '#3b8c98', '#54afb0'][Math.floor(azar(h * 7.3 + y * 3.1) * 4)];
  q.caja(5, H + 1.6, d + 0.6, -a / 2 - 2.6, -2, -d / 2, '#c6c9c8');
  for (let i = 1; i < 13; i++) {
    q.caja(3, 0.9, 0.1, -a / 2 - 2.6, i * 3.4 + 1.4, 0.34, '#41525a');
  }

  q.caja(a, H - 5, d - 0.4, 0, 5, -d / 2, '#2f6f78');
  q.caja(a + 0.3, 0.9, d + 0.3, 0, H, -d / 2, '#bcc3c3');

  const cara = (Q, R, w) => {
    const n = Math.round(w / 1.65);
    const u = w / n;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 24; k++) {
        const y = 5.4 + k * 1.64;
        R.caja(u - 0.07, 1.57, 0.06, -w / 2 + (i + 0.5) * u, y, 0.1, gl(i + w, k));
        if (azar(i * 5.7 + k * 9.1 + w) < 0.035) {
          Q.add(
            new THREE.BoxGeometry(u - 0.1, 1.4, 0.06).rotateX(-0.3),
            '#d9e6e6',
            -w / 2 + (i + 0.5) * u,
            y + 0.8,
            0.4,
          );
        }
      }
    }

    for (let k = 0; k <= 12; k++) {
      Q.caja(w, 0.1, 0.14, 0, 5.3 + k * 3.28, 0.1, '#2a5960');
    }
  };

  cara(q, g, a);
  cara(marco(p, a / 2, -d / 2, PI / 2), marco(W, a / 2, -d / 2, PI / 2), d);
  cara(marco(p, 0, -d, PI), marco(W, 0, -d, PI), a);
  q.caja(a + 9, 3, d + 6, -0.5, -2, -d / 2 + 0.8, '#8d8c86');
  g.caja(a - 0.4, 4.4, 0.1, 0, 1, 0.02, '#4d7078');
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < 9; k++) {
      q.caja(3.1, 0.42, 0.25, -a / 2 + 2.6 + i * 4.95, 0.9 + k * 0.52, 2.6, k % 2 ? '#57483f' : '#6a584c');
    }
  }

  q.caja(a + 9, 1, 0.5, -0.5, 0, 3.5, '#9a9992');
  cara(marco(p, -a / 2 - 5.05, -d / 2, -PI / 2), marco(W, -a / 2 - 5.05, -d / 2, -PI / 2), d);
  cara(marco(p, -a / 2 - 2.6, -d - 0.25, PI), marco(W, -a / 2 - 2.6, -d - 0.25, PI), 5);
  for (const [w, x] of [
    [4, a / 2 - 1.6],
    [1.3, a / 2 - 6.6],
  ]) {
    q.caja(w, H - 4, 0.3, x, 5, -d - 0.2, '#eef0ee');
  }

  for (let i = 0; i < 11; i++) {
    q.caja(1.6, 0.9, 0.1, a / 2 - 1.6, 7 + i * 3.4, -d - 0.4, '#41525a');
  }

  {
    const Q = marco(p, a / 2 + 0.2, -d / 2, PI / 2);
    Q.caja(16, 0.4, 9, 0, 4.6, 4, '#7a7d7d');
    for (const x of [-7, 0, 7]) {
      Q.caja(0.35, 4.6, 0.35, x, 0, 8, '#565a5b');
    }
  }

  return H + 0.9;
}

// Hilton Garden Inn: placa curva de vidrio azul con aletas negras, sobre un primer piso negro
export function hilton(P, W, y) {
  const c = new THREE.CatmullRomCurve3(
    [
      [609, 2511], [590, 2528], [574.5, 2550], [563.5, 2576], [558, 2604],
    ].map(u => new THREE.Vector3(u[0], 0, u[1])),
  );

  const n = 48;
  const L = c.getSpacedPoints(n).map(v => [v.x, v.z]);

  const D = L.map((u, i) => {
    const a = L[Math.max(0, i - 1)];
    const b = L[Math.min(n, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });

  const par = o => L.map((u, i) => [u[0] - D[i][0] * o, u[1] - D[i][1] * o]); // D apunta a la calle (oeste)
  const planta = (a, b) => horario([...par(a), ...par(b).reverse()]);
  const H = 41;
  const f = 3.4;
  const q = planta(0, 15);
  const z = planta(3, 14);
  faja(W, z, y - 2, y + 5, '#1c2327');
  faja(P, q, y + 5, y + 5.7, '#15181b');
  tapa(P, q, y + 5, '#24282c');
  const E = par(0);
  const I = par(15);
  for (let k = 0; k < 10; k++) {
    const y0 = y + 5.7 + k * f;
    const y1 = y0 + f;
    for (const [Q, s] of [
      [E, 1],
      [I, -1],
    ]) {
      for (let i = 0; i < n; i++) {
        const a = Q[i];
        const b = Q[i + 1];
        const A = s > 0 ? b : a;
        const Z = s > 0 ? a : b;
        pano_(
          W,
          A,
          Z,
          y0,
          y1,
          ['#2f4f74', '#3b628c', '#345a80', '#456f98'][Math.floor(azar(i * 3.7 + k * 11 + s) * 4)],
        );
        if (s > 0 && (i + k) % 2 === 0) {
          const r = Math.atan2(D[i][0], D[i][1]);
          P.caja(0.16, f - 0.1, 0.5, a[0] + D[i][0] * 0.2, y0, a[1] + D[i][1] * 0.2, '#15181c', r);
        }
      }
    }

    faja(P, q, y1 - 0.09, y1 + 0.05, '#1b2024');
  }

  for (const i of [0, n]) {
    const a = E[i];
    const b = I[i];
    pano_(P, i ? b : a, i ? a : b, y + 5, y + H, '#20242a', 0.1);
    pano_(P, i ? a : b, i ? b : a, y + 5, y + H, '#20242a', 0.1);
  }

  tapa(P, q, y + H - 1.2, '#8f928f');
  faja(P, q, y + 39.7, y + H, '#1b2024');
  const m = L[n >> 1];
  const d = D[n >> 1];
  P.caja(16, 4, 7, m[0] - d[0] * 8, y + H - 1, m[1] - d[1] * 8, '#23282c', Math.atan2(d[0], d[1]));

  for (let i = 2; i < n; i += 5) {
    P.cil(0.35, 0.35, 7, E[i][0] - D[i][0] * 0.9, y - 2, E[i][1] - D[i][1] * 0.9, '#2a2e31', 10);
  }

  for (let i = 20; i < 47; i++) {
    if (i % 9) {
      const u = [E[i][0] + D[i][0] * 5.6, E[i][1] + D[i][1] * 5.6];
      for (const o of [0, 0.55]) {
        P.cil(0.1, 0.12, 1.8 + azar(i + o) * 0.7, u[0], altura(...u) - 0.2, u[1] + o, '#d2ccbe', 6);
      }
    }
  }

  solido(q, y + H);
  return { E, D, y };
}

// torres gemelas elípticas de la punta
export function gemela(P, W, x, z, a, y, n) {
  const L = 23;
  const A = 8.6;
  const f = 2.65;

  const o = (k, s = 0) =>
    Array.from({ length: 36 }, (_, i) => {
      const t = (i * PI) / 18;
      const u = Math.cos(t) * (L - s);
      const w = Math.sin(t) * (A - s);
      const e = u > k ? k : u;
      return [x + e * Math.cos(a) + w * Math.sin(a), z - e * Math.sin(a) + w * Math.cos(a)];
    });

  for (let h = 0; h <= n; h++) {
    const k = h < n - 6 ? 99 : L * Math.cos(((h - n + 7) / 8) * 1.45);
    const q = horario(o(k));
    const c = horario(o(k - 1.1, 1.1));
    const y0 = y + 3 + h * f;
    faja(P, q, y0 - 0.25, y0 + (h === n ? 1.2 : 0.95), h % 2 ? '#e4dfd2' : '#ebe7dc');
    tapa(P, q, y0, '#cfcabd');
    if (h < n) {
      faja(W, c, y0, y0 + f, '#54666c');
      for (let i = 0; i < 36; i += 4) {
        pano_(P, q[i], c[i], y0, y0 + f, '#dcd7ca');
      }
    }
  }

  faja(P, horario(o(99, 1.6)), y - 3, y + 3, '#d8d3c6');
  const q = o(99);
  solido(
    q.filter((_, i) => i % 3 === 0),
    y + 3 + n * f + 1,
  );
}

export function granaderos(p, W) {
  // Hotel Militar: tres pisos, arcos abajo y columnas arriba
  const q = marco(p, 0, 0, 0);
  const g = marco(W, 0, 0, 0);
  const L = 37;
  q.caja(L, 13, 11, 0, -2, -7, '#efece2');
  q.caja(L + 0.4, 0.7, 14, 0, 10.6, -5.7, '#d6d0bf');
  q.caja(L, 0.35, 2.4, 0, 3.8, -0.6, '#d6d0bf');
  q.caja(L, 0.3, 2.2, 0, 7.3, -0.6, '#d6d0bf');
  for (let i = 0; i <= 10; i++) {
    const x = -L / 2 + 0.35 + (i * (L - 0.7)) / 10;
    q.caja(0.55, 10.7, 0.55, x, 0, 0.3, '#f8f6ef');
    if (i < 10) {
      const m = x + (L - 0.7) / 20;
      arco(q, 2.7, 3.3, m, 0, -1.55, '#d6d0bf', 0.1);
      arco(g, 2.3, 3.1, m, 0, -1.48, V, 0.1);
      for (const y of [4.6, 8]) {
        g.caja(2, 2.1, 0.1, m, y - 0.3, -1.46, V);
      }

      for (const y of [4.1, 7.55]) {
        baranda(q, 3, m, y, 0.3, '#e9e6db', 0.8);
      }
    }
  }

  q.caja(7, 1.5, 0.5, 0, 11.3, 0.4, '#efece2');
  return 11.3;
}

export function castillo(p, W) {
  // casona de Tomás Bonilla 850: café, ventanas blancas y torre octogonal
  const q = marco(p, 0, 0, 0);
  const g = marco(W, 0, 0, 0);
  const K = '#6d574d';
  const R = '#7d4a43';

  const win = (Q, G_, x, y, z = 0, w = 1.1, h = 1.8) => {
    Q.caja(w + 0.4, h + 0.4, 0.1, x, y - 0.2, z + 0.02, B);
    G_.caja(w, h, 0.1, x, y, z + 0.05, V);
    Q.caja(0.07, h, 0.05, x, y, z + 0.12, B);
    Q.caja(w, 0.07, 0.05, x, y + h / 2, z + 0.12, B);
  };

  q.caja(15, 8, 12, 0, -1, -7, K);
  q.caja(4.6, 8, 3, -5.2, -1, 0.2, K);
  q.caja(4.6, 8, 3, 5.2, -1, 0.2, K);
  q.add(new THREE.CylinderGeometry(3, 10.7, 2.6, 4, 1).rotateY(PI / 4).scale(1, 1, 0.84), R, 0, 8.3, -7);
  for (const s of [-1, 1]) {
    q.dos(5.4, 2.4, 6, s * 5.2, 7, -1, K);
    for (const e of [-1, 1]) {
      q.add(new THREE.BoxGeometry(3.8, 0.18, 6.4).rotateZ(-e * 0.73), R, s * 5.2 + e * 1.38, 8.25, -1);
    }

    win(q, g, s * 5.2, 0.9, 1.7, 1.7, 2);
    win(q, g, s * 5.2, 4.4, 1.7, 1.5, 1.7);
  }

  q.add(new THREE.CylinderGeometry(2.7, 2.7, 13, 8).rotateY(PI / 8), K, 0, 5.5, -1.4);
  for (const y of [7.4, 11.6]) {
    q.add(new THREE.CylinderGeometry(2.95, 2.95, 0.3, 8).rotateY(PI / 8), B, 0, y, -1.4);
  }

  q.add(new THREE.CylinderGeometry(1.2, 3.3, 1.7, 8).rotateY(PI / 8), R, 0, 12.8, -1.4);
  q.cil(1, 1, 0.9, 0, 13.6, -1.4, B, 8);
  q.add(new THREE.ConeGeometry(1.3, 0.9, 8), R, 0, 14.9, -1.4);
  q.cil(0.04, 0.06, 4, 0, 15.2, -1.4, '#8a8d8f', 5);
  for (let i = -2; i <= 2; i++) {
    const a = (i * PI) / 4;
    const Q = marco(p, Math.sin(a) * 2.5, -1.4 + Math.cos(a) * 2.5, a);
    const O = marco(W, Math.sin(a) * 2.5, -1.4 + Math.cos(a) * 2.5, a);
    win(Q, O, 0, 8.6, 0, 1, 2.1);
    if (Math.abs(i) < 2) {
      win(Q, O, 0, 4.4, 0, 0.8, 1.7);
    }
  }

  q.caja(1.4, 2.6, 0.12, 0, 0.1, 1.16, '#8a5a34');
  q.caja(3.6, 0.3, 2, 0, 3, 1.6, B);
  for (const x of [-1.6, 1.6]) {
    q.cil(0.14, 0.16, 3, x, 0, 2.4, B, 8);
  }

  q.caja(3.4, 0.3, 2.4, 0, -0.2, 2, '#c9c4b8');
  for (const s of [-1, 1]) {
    const Q = marco(p, s * 7.5, -7, (s * PI) / 2);
    const O = marco(W, s * 7.5, -7, (s * PI) / 2);
    for (const x of [-3.6, 0, 3.6]) {
      for (const y of [0.9, 4.4]) {
        win(Q, O, x, y);
      }
    }
  }

  return 7;
}

/** Muro y palmeras del Hotel Cavancha. */
export function hotelCavancha() {
  for (const q of [
    [
      [383, 2408.5],
      [428, 2438.2],
    ],
    [
      [434.6, 2442.5],
      [452, 2454],
    ],
  ]) {
    linea(q, 3, (x, y, z, r, u) => {
      const q = marco(libre, x, z, r);
      q.caja(u, 1, 0.5, 0, y, 0, '#7f766a');
      q.caja(u, 2, 0.35, 0, y + 1, 0, '#efeee9');
      q.caja(u, 0.16, 0.5, 0, y + 3, 0, '#7a3f38');
    });
  }

  for (let i = 0; i < 8; i++) {
    VERDE.push([386 + i * 8.6, 2404 + i * 5.7, 'palma', 0.8 + azar(i) * 0.5]);
  }
}

/** Helipuerto. */
export function helipuerto() {
  {
    const y = alza(...RT);
    libre.cil(12.4, 12.6, 0.5, RT[0], y, RT[1], '#cfcabd', 40);
    vl.cil(11.6, 11.6, 0.04, RT[0], y + 0.5, RT[1], '#8fb9c6', 40);
    for (let i = 0; i < 9; i++) {
      for (const e of [0, 1]) {
        const o = -9 + i * 2.25;
        const L = 2 * Math.sqrt(11.4 ** 2 - o * o);
        if (e) {
          libre.caja(L, 0.07, 0.3, RT[0], y + 0.5, RT[1] + o, '#e9ecec');
        } else {
          libre.caja(0.3, 0.07, L, RT[0] + o, y + 0.5, RT[1], '#e9ecec');
        }
      }
    }

    solido(
      Array.from({ length: 14 }, (_, i) => [
        RT[0] + Math.cos((i * PI) / 7) * 12.5,
        RT[1] + Math.sin((i * PI) / 7) * 12.5,
      ]),
      y + 0.5,
    );
  }

  // helipuerto
  {
    const y = alza(905, 2030);
    libre.caja(26, 0.3, 26, 905, y, 2030, '#6f6d69', 0.75);
    for (const u of [-3, 3]) {
      const q = marco(libre, 905, 2030, 0.3);
      q.caja(1.2, 0.04, 10, u, y + 0.3, 0, '#f1f1ec');
      if (u > 0) {
        q.caja(5, 0.04, 1.2, 0, y + 0.3, 0, '#f1f1ec');
      }
    }
  }
}

/** Holiday Inn Express: cintas de hormigón entre pisos y marquesina. */
export function holidayInn() {
  const e = ciudad.edif.find(e => e.x === 724 && e.z === 2825);
  if (e) {
    const p = new Pieza();
    const q = horario(limpio(e.p, 0.9));
    const y = Math.min(...e.p.map(u => altura(...u)));
    for (let i = 1; i <= 5; i++) {
      faja(p, adentro(q, -0.18), y + 3.2 + i * 3.1 - 0.2, y + 3.2 + i * 3.1 + 0.45, '#a7a79f');
    }

    suma(cg(724, 2825), [p], 0, 0, 0, 0);
  }
}
