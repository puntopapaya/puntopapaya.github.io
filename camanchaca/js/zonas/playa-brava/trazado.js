// Coordenadas a lo largo de la costa y orillas de Playa Brava.
import { calleCerca, cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';

export function dentro(q, x, z) {
  let r = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    if (
      q[i][1] > z !== q[j][1] > z &&
      x < ((q[j][0] - q[i][0]) * (z - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]
    ) {
      r = !r;
    }
  }

  return r;
}

// eje: calzada poniente de Arturo Prat, de sur a norte
const EJE = (() => {
  const X = [
    565, 585, 608, 643.7, 679.3, 714.9, 750.5, 786.1, 821.6, 855.5, 888, 924, 971, 1010, 1041.7, 1069.5, 1096,
    1121, 1146.1, 1170.8, 1194.3, 1217.4, 1240.1, 1262.8, 1284.8, 1306, 1326.7, 1347, 1366.9, 1385.6, 1404.3,
    1422.7, 1440.2, 1457.8, 1475.3, 1492.8, 1509.7, 1524, 1541, 1558, 1574.9, 1591.4, 1607.6, 1623.9, 1640.1,
    1656.4, 1672.7, 1689.4, 1706.1, 1722.8, 1739.4, 1756, 1772.6, 1789.2, 1806.1, 1823.3, 1840.6, 1857.8,
    1873.4, 1886, 1896,
  ];

  const P = X.map((x, i) => [x, 2740 + i * 30]).reverse();
  const R = [P[0]];
  let r = 4;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1];
    const b = P[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; r < L; r += 4) {
      R.push([mezclar(a[0], b[0], r / L), mezclar(a[1], b[1], r / L)]);
    }

    r -= L;
  }

  const S = R.map((_, i) => {
    const k = Math.min(4, i, R.length - 1 - i);
    const L = R.slice(i - k, i + k + 1);
    return [L.reduce((a, u) => a + u[0], 0) / L.length, L.reduce((a, u) => a + u[1], 0) / L.length];
  });

  let s = 0;

  const o = S.map((u, i) => {
    if (i) {
      s += Math.hypot(u[0] - S[i - 1][0], u[1] - S[i - 1][1]);
    }

    const a = S[Math.max(0, i - 5)];
    const b = S[Math.min(S.length - 1, i + 5)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x: u[0], z: u[1], s, nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l };
  });

  const c = o.reduce((a, u) => (Math.abs(u.z - 3505) < Math.abs(a.z - 3505) ? u : a)).s;
  for (const u of o) {
    u.s -= c;
  }

  return o;
})();

export const S0 = EJE[0].s;
export const S1 = EJE.at(-1).s;

export function puntoEn(s) {
  let a = 0;
  let b = EJE.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (EJE[m].s <= s) {
      a = m;
    } else {
      b = m;
    }
  }

  const p = EJE[a];
  const q = EJE[b];
  const t = (s - p.s) / (q.s - p.s);
  return [mezclar(p.x, q.x, t), mezclar(p.z, q.z, t), mezclar(p.nx, q.nx, t), mezclar(p.nz, q.nz, t)];
}

export function punto(s, d) {
  const [x, z, nx, nz] = puntoEn(s);
  return [x + nx * d, z + nz * d];
}

export function inv(x, z) {
  let D = 1e9;
  let m = null;
  for (const u of EJE) {
    const e = (u.x - x) ** 2 + (u.z - z) ** 2;
    if (e < D) {
      D = e;
      m = u;
    }
  }

  return [m.s + (x - m.x) * m.nz - (z - m.z) * m.nx, (x - m.x) * m.nx + (z - m.z) * m.nz];
}

const tabla = K => s => {
  let i = 1;
  while (i < K.length - 1 && K[i][0] < s) {
    i++;
  }

  const a = K[i - 1];
  const b = K[i];
  const t = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])));
  const u = t * t * (3 - 2 * t);
  return mezclar(a[1], b[1], u);
};

const onda = (s, f = 0) => Math.sin((s * 2 * PI) / 125 + f);

const sur = tabla([
  [-560, 0],
  [-490, 1],
  [-70, 1],
  [20, 0],
]);

const base = tabla([
  [-1240, 13], [-880, 15], [-800, 25], [-740, 34], [-560, 36], [40, 41], [85, 57], [150, 60], [215, 61],
  [272, 59], [325, 47], [372, 58], [405, 83], [440, 83], [478, 58], [530, 46], [690, 35], [765, 38],
  [815, 48], [880, 49], [960, 43], [1040, 30],
]);

export const orillaArena = s => base(s) + sur(s) * onda(s) * 6.5; // caminata junto a la arena
export const sendaMedia = s => 25.5 + onda(s, 0.55) * 4.6;
export const sendaExterior = s => 16.6 + onda(s, 1.1) * 1.9; // los dos senderos que serpentean entre el pasto
export const sendaPlaya = s => 17.4 + Math.sin(s / 34) * 0.9; // paseo de baldosas grises del norte
export const PILA = inv(1030, 3215);
export const TURQ = [244, 33];
export const SKATE = [160, 35];
export const VERDEP = [-290, 24];
export const LILA = [-132, 25.5];
export const JUEG = [-12, 27];
export const ESTRELLA = [1004, 24];

export function orilla(s) {
  let d = 40;
  for (; d < 240; d += 2) {
    if (altura(...punto(s, d)) < 0.05) {
      break;
    }
  }

  return d;
}

// calles: dos calzadas limpias, cruces propios y sentidos chilenos (se va por la derecha: al sur junto al mar, al norte por el lado de la ciudad)
export const SEP = 13; // metros entre ejes de las dos calzadas
export const REV = { cruces: [], fuera: 0 };
export const OBRA = { x: 1567, z: 3850, w: 32, d: 25, r: 0.58, n: 17, f: 3.05 };

export const TENIS = [
  [1692, 4078], [1735, 4066], [1764, 4182], [1741, 4196], [1721, 4166],
];

export const UNAP = [
  [1130, 3180], [1160, 3150], [1235, 3170], [1390, 3375], [1322, 3462], [1275, 3440],
];

// suelo pintado, por baldosas de 100 m que se detallan al acercarse
export function seg(a, b, f, p = 3) {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / p));
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = mezclar(a, b, i / n);
    return punto(s, typeof f === 'function' ? f(s) : f);
  });
}

export const banda = (a, b, f, g) => [...seg(a, b, f), ...seg(a, b, g).reverse()];

export const mancha = (s, d, r, k = 1, w = 0.16) =>
  Array.from({ length: 40 }, (_, i) => {
    const t = (i * PI) / 20;
    const R = r * (1 + w * Math.sin(t * 3 + s) + w * 0.6 * Math.sin(t * 5 + d));
    return punto(s + Math.cos(t) * R * k, d + Math.sin(t) * R);
  });

export const oval = (s, d, a, b) =>
  Array.from({ length: 44 }, (_, i) =>
    punto(s + Math.cos((i * PI) / 22) * a, d + Math.sin((i * PI) / 22) * b),
  );

export const estrella = (s, d, r, giro = 0) =>
  Array.from({ length: 40 }, (_, i) => {
    const t = (i * PI) / 20 + giro;
    const R = r * (0.46 + 0.54 * Math.pow(Math.abs(Math.cos(t * 2.5)), 1.6));
    return punto(s + Math.cos(t) * R, d + Math.sin(t) * R);
  });

// tramos de la avenida donde cruza otra calle
export function libre(x, z, m = 5) {
  const c = calleCerca(x, z, c => !c.ped && !/ARTURO PRAT/.test(c.nom));
  return (!c || c.d > c.c.hw + m) && !cebraCerca(x, z, 6, 2.6);
}

export const ESTAC = [];
export const AREAS = {};
