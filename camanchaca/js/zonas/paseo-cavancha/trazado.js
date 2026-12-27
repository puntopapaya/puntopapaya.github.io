// Sendas, ciclovía y plazas del Paseo Cavancha.
import { v, W } from '../../ciudad/ajuste-avenida.js';
import { ciudad } from '../../ciudad/datos.js';
import { THREE } from '../../nucleo/motor3d.js';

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

export const suave = (q, n = 5) =>
  new THREE.CatmullRomCurve3(
    q.map(u => new THREE.Vector3(u[0], 0, u[1])),
    false,
    'centripetal',
  )
    .getPoints(q.length * n)
    .map(p => [p.x, p.z]);

function lista(L) {
  const q = [...L];
  for (let i = q.length - 1; i > 0; i--) {
    if (Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) < 5) {
      q.splice(i, 1);
    }
  }

  return q;
}

// línea paralela; d > 0 queda a la izquierda del que avanza (hacia el sur: el lado de la avenida)
export const par = (q, D) =>
  q.map(([x, z], i) => {
    const d = typeof D === 'function' ? D(z) : D;
    const a = q[Math.max(0, i - 1)];
    const b = q[Math.min(q.length - 1, i + 1)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x + ((b[1] - a[1]) / L) * d, z - ((b[0] - a[0]) / L) * d];
  });

export function lejos(q, x, z) {
  let m = 1e9;
  for (let i = 1; i < q.length; i++) {
    const a = q[i - 1];
    const dx = q[i][0] - a[0];
    const dz = q[i][1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }

  return m;
}

export function cada(q, d, f, ini = d / 2) {
  let r = ini;
  let n = 0;
  for (let i = 1; i < q.length; i++) {
    const a = q[i - 1];
    const b = q[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (r < L) {
      const t = r / L;
      f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1]), n++);
      r += d;
    }

    r -= L;
  }
}

export const EJE = suave(lista(W.filter(q => q[1] < 2392)), 4); // calzada junto al paseo; la vereda nunca queda a menos de 10,4 m de su eje

function aparta(q, d) {
  const orig = q;

  const peso = z =>
    z < 1835
      ? 1
      : z < 1865
        ? (1865 - z) / 30
        : z < 2165
          ? 0
          : z < 2195
            ? (z - 2165) / 30
            : z < 2255
              ? 1
              : z < 2280
                ? (2280 - z) / 25
                : 0;

  /* junto a los estacionamientos queda el trazado original */ for (let k = 0; k < 4; k++) {
    q = q.map(([x, z]) => {
      if (z < 1066 || z > 2330) {
        return [x, z];
      }

      let D = 1e9;
      let nx = 0;
      let nz = 0;
      for (let i = 1; i < EJE.length; i++) {
        const a = EJE[i - 1];
        const dx = EJE[i][0] - a[0];
        const dz = EJE[i][1] - a[1];
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
        const l = Math.sqrt(l2);
        const s = ((x - a[0]) * -dz) / l + ((z - a[1]) * dx) / l;
        const h = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
        if (h < Math.abs(D)) {
          D = s < 0 ? -h : h;
          nx = -dz / l;
          nz = dx / l;
        }
      }

      return D < d ? [x + nx * (d - D), z + nz * (d - D)] : [x, z];
    });
    if (k < 3) {
      q = q.map((u, i) =>
        i < 2 || i > q.length - 3
          ? u
          : [0, 1].map(c => (q[i - 2][c] + q[i - 1][c] * 2 + u[c] * 2 + q[i + 1][c] * 2 + q[i + 2][c]) / 8),
      );
    }
  }

  return q.map((u, i) => {
    const w = peso(orig[i][1]);
    return [orig[i][0] + (u[0] - orig[i][0]) * w, orig[i][1] + (u[1] - orig[i][1]) * w];
  });
}

export const VEREDA = aparta(
  suave(
    lista([
      [95, 1031],
      [108, 1045],
      [124, 1059],
      ...v(0, [520, 180], [610, 300], [705, 425], [790, 535], [880, 635], [960, 725]),
      ...v(1, [620, 215], [740, 350], [860, 500], [920, 580], [1000, 660], [1060, 740]),
      ...v(2, [575, 110], [640, 215], [705, 320], [765, 420], [830, 530], [890, 640], [945, 745]),
      ...v(3, [430, 150], [500, 270], [560, 350], [590, 450], [610, 550], [635, 650], [660, 720], [690, 780]),
      ...v(4, [530, 160], [630, 215], [690, 300], [760, 420], [815, 510], [840, 590], [850, 640]),
      ...v(5, [760, 0], [760, 250], [755, 400], [745, 550], [740, 690], [790, 745]),
      ...v(6, [835, 50], [830, 250], [825, 330], [810, 480], [800, 600], [770, 740]),
      ...v(7, [960, 150], [905, 310], [880, 400], [830, 540], [780, 660], [720, 859]),
    ]),
    4,
  ),
  10.4,
);

const DTAB = EJE.map(([x, z]) => {
  let D = 1e9;
  for (const u of VEREDA) {
    D = Math.min(D, Math.hypot(u[0] - x, u[1] - z));
  }

  const p = z > 1866 && z < 2060;
  return [z, p ? 8 : Math.max(5.7, D - 4.2)];
}).map((u, i, T) => {
  const L = T.slice(Math.max(0, i - 6), i + 7);
  return [u[0], L.reduce((a, b) => a + b[1], 0) / L.length];
});

export function DCI(z) {
  let a = 0;
  let b = DTAB.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (DTAB[m][0] < z) {
      a = m;
    } else {
      b = m;
    }
  }

  return DTAB[a][1];
}

export const DSE = z => (z < 2262 ? DCI(z) - 1.4 : 6.6); // distancia de la ciclovía y ancho del separador

export const CICLO = suave(
  [
    [57.6, 970.5],
    [67.3, 984],
    [80.3, 998.6],
    [95, 1016.4],
    [108.5, 1033],
    [118.5, 1045],
    ...par(EJE, z => -DCI(z)).filter((q, i) => q[1] > 1078 && q[1] < 2256 && i % 3 === 0),
    [619.2, 2262],
  ],
  4,
); // ciclovía paralela a la calzada

export const COSTA = suave(
  lista([
    [70, 1002],
    [77, 1022],
    [86, 1040],
    ...v(
      0,
      [290, 60],
      [350, 130],
      [365, 220],
      [385, 300],
      [440, 355],
      [520, 385],
      [600, 410],
      [670, 460],
      [705, 530],
      [720, 610],
      [770, 690],
      [830, 750],
      [900, 810],
    ),
    ...v(
      1,
      [480, 90],
      [530, 160],
      [545, 250],
      [560, 350],
      [600, 430],
      [670, 490],
      [750, 530],
      [790, 590],
      [785, 672],
    ),
  ]),
  5,
);

export const OESTE = suave(
  lista([
    ...v(
      4,
      [375, 95],
      [395, 150],
      [410, 220],
      [430, 310],
      [480, 375],
      [560, 445],
      [600, 500],
      [610, 600],
      [620, 680],
      [660, 740],
      [690, 800],
    ),
    ...v(
      5,
      [670, 120],
      [610, 190],
      [570, 260],
      [565, 330],
      [595, 400],
      [640, 460],
      [665, 530],
      [640, 590],
      [590, 650],
      [570, 720],
      [560, 800],
    ),
    ...v(
      6,
      [590, 110],
      [560, 180],
      [525, 240],
      [530, 330],
      [550, 390],
      [530, 450],
      [522, 500],
      [545, 580],
      [580, 660],
      [605, 720],
      [590, 770],
    ),
    ...v(7, [800, 90], [720, 160], [640, 230], [560, 320], [515, 385], [530, 430]),
    ...v(7, [460, 420], [390, 430], [320, 490], [280, 580], [235, 660], [225, 740], [215, 859]),
  ]),
  5,
);

export const ESTE = suave(
  lista([
    ...v(
      4,
      [390, 100],
      [430, 230],
      [460, 310],
      [540, 370],
      [610, 440],
      [640, 520],
      [650, 620],
      [690, 690],
      [740, 770],
    ),
    ...v(
      5,
      [715, 120],
      [660, 190],
      [620, 260],
      [605, 330],
      [620, 400],
      [690, 460],
      [715, 530],
      [690, 590],
      [630, 650],
      [600, 730],
      [600, 800],
    ),
    ...v(
      6,
      [650, 110],
      [700, 180],
      [740, 250],
      [740, 330],
      [690, 400],
      [650, 480],
      [660, 560],
      [700, 640],
      [705, 720],
      [670, 790],
    ),
    ...v(7, [880, 120], [780, 165], [710, 220], [640, 290], [590, 370], [540, 430]),
  ]),
  5,
);

export const BORDE = suave(
  lista([
    ...v(7, [540, 440], [490, 468], [440, 480], [370, 540], [340, 640], [250, 760], [200, 859]),
    ...v(8, [540, 270], [492, 370], [470, 490]),
  ]),
  5,
); // vereda junto al casino

// tramo norte: la vereda y la ciclovía salen de la Plaza 21 de Mayo y siguen sin corte hacia Cavancha
export const NOR = suave([
  [50.6, 975.2], [60.8, 989.4], [73.8, 1003.6], [85.4, 1018.4], [95, 1031],
], 5);

export const LADON = [
  [45.1, 979.5], [55.3, 994], [68.4, 1008], [83.3, 1025.6], [90, 1034],
];

export const LADOE = [
  [59.8, 969], [69.4, 982.4], [82, 996], [97.5, 1014.2], [111, 1030],
];

export const enSenda = (x, z) => enVia(x, z, 0.5) || lejos(NOR, x, z) < 3.2;
export const enVia = (x, z, m = 1.35) => lejos(CICLO, x, z) < 1.45 + m || lejos(OESTE, x, z) < 2.8 + m * 0.5; // nada de bancas sobre la ciclovía

export const TABLAS = suave(
  lista([
    [417, 1452.5],
    [422.5, 1463],
    [427.5, 1472.5],
    [434, 1482],
    [442, 1489],
    ...par(
      VEREDA.filter(q => q[1] > 1492 && q[1] < 1728),
      -9.5,
    ),
    ...v(4, [375, 95]),
  ]),
  3,
); // pasarela de madera al borde de la arena

export const CRUCES = [
  [...v(1, [930, 585], [800, 668])],
  [...v(5, [668, 110], [750, 105])],
  [...v(5, [675, 540], [742, 540])],
  [...v(6, [745, 299], [828, 299])],
  [...v(6, [605, 722], [768, 765])],
  [...v(6, [552, 388], [690, 388])],
  [...v(3, [630, 805], [690, 780])],
  [...v(3, [470, 330], [552, 316])],
];

export const MUELLE = v(7, [365, 280], [520, 422]);
export const NODOS = [...v(0, [695, 445, 4.2]), ...v(4, [375, 95, 7]), ...v(7, [530, 430, 6.5])];

export const ISLAS = [
  ...v(4, [465, 450, 9], [500, 685, 10], [360, 185, 8]),
  ...v(5, [520, 195, 10], [515, 290, 6], [525, 418, 12], [500, 640, 11], [475, 830, 10]),
  ...v(6, [515, 165, 10], [487, 362, 11], [325, 575, 13]),
];

export const LAGUNAS = [
  v(5, [662, 268], [690, 285], [694, 330], [698, 385], [672, 378], [655, 350], [645, 310]),
  v(5, [640, 688], [660, 680], [690, 712], [682, 745], [650, 778], [625, 770], [618, 730]),
];

export const ANFI = v(6, [645, 290])[0];
const ARENA = [558.5, 2205.6];
export const GI = 0.655;

export const enA = (u, w) => [
  ARENA[0] + Math.cos(GI) * u - Math.sin(GI) * w,
  ARENA[1] + Math.sin(GI) * u + Math.cos(GI) * w,
];

export const QUIOSCO = [312.5, 1299.4]; // glorieta blanca, pegada a la cancha y a la vereda

export const ATALAYA = [
  [347, 1382],
  [365, 1365],
  [402, 1399],
  [382, 1417],
]; // terreno del edificio, fuera del paseo

export const SLAVA = v(0, [480, 268])[0];
export const LOBULOS = v(0, [435, 205, 9.5], [445, 300, 8], [520, 335, 9], [545, 235, 6], [480, 268, 14]);

export const COLON = v(
  0,
  [738, 540],
  [775, 545],
  [990, 765],
  [965, 782],
  [880, 730],
  [862, 742],
  [810, 705],
  [795, 640],
);

export const JUEGOS = v(1, [570, 285], [595, 262], [628, 300], [605, 350], [578, 345]);
export const CANCHA = v(1, [675, 408], [722, 365], [777, 430], [730, 466]);
export const GIM = v(1, [742, 452], [790, 440], [890, 560], [880, 600], [800, 600], [770, 530]);
export const HEX = v(1, [800, 487], [781, 497], [812, 520], [838, 510], [838, 541], [815, 548]);

export const YAC = [
  [586, 2242], [592, 2233], [603, 2228], [611, 2224], [613, 2221.5], [625.5, 2221.5], [626, 2228],
  [621, 2242], [617, 2254], [611, 2260], [598, 2259], [590, 2252],
];

export const TERR = [
  [604, 2232], [612, 2228.5], [621, 2227], [619, 2234], [616.5, 2241], [614, 2248], [610.5, 2254],
  [603, 2254.6], [594.5, 2250.5], [590.5, 2242.5], [595, 2235.6],
];

export const DESC = [
  [612.4, 2228.3], [621, 2226.9], [623.2, 2227.4], [622.8, 2224.6], [612.8, 2225.6],
];

export const PLAT = v(7, [440, 140], [590, 262], [500, 382], [345, 235]);

// estacionamiento de la playa: puestos en diagonal, pasillo, y bocas de salida (norte) y entrada (sur) hacia la avenida
export const BVE = par(VEREDA, 2.95).filter(q => q[1] > 1872 && q[1] < 2052);
export const PSO = z => Math.max(647.8, ...BVE.filter(q => Math.abs(q[1] - z) < 3.6).map(q => q[0] + 0.75));
export const PU = [Math.cos(0.52), -Math.sin(0.52)];
export const PW = [-PU[1], PU[0]];

export const BOCAS = [
  [1879.5, 1887],
  [2034.5, 2044.5],
];

export const EJD = [];

export function bordeE(z, d) {
  let m = EJD[0];
  let D = 1e9;
  for (const q of EJD) {
    if (Math.abs(q[1] - z) < D) {
      D = Math.abs(q[1] - z);
      m = q;
    }
  }

  return m[0] - d;
}

cada(EJE, 0.5, (x, z) => {
  if (z > 1860 && z < 2062) {
    EJD.push([x, z]);
  }
});

export const DIENTES = [];

{
  let z = 1890;
  while (z < 2032) {
    const a = [PSO(z), z];
    DIENTES.push(a, [a[0] + PW[0] * 2.41, a[1] + PW[1] * 2.41]);
    z += 2.775;
  }

  DIENTES.push([PSO(z), z]);
}

export const PASEL = par(EJD, z => -(DCI(z) + 1.45)).filter(q => q[1] > 1879.5 && q[1] < 2044.5);
export const PK = [...DIENTES, [652.4, 2044.5], ...PASEL.slice().reverse(), [658, 1879.5], [653, 1884.5]];
export const enBoca = (z, m = 0) => BOCAS.some(b => z > b[0] - m && z < b[1] + m);
export const DIEN2 = [];

{
  const L = par(EJD, z => -(DCI(z) - 1.55)).filter(q => q[1] > 1890 && q[1] < 2031);
  cada(L, 4.6, (x, z) => {
    DIEN2.push([x, z], [x + 1.5, z + 0.5]);
  });
}

export const VERDEN = [...COSTA, ...VEREDA.filter(q => q[1] < 1378 && q[1] > 1052).reverse()];

export const PARQUE = [
  ...OESTE.filter(q => q[1] < 2292),
  ...VEREDA.filter(q => q[1] > 1731 && q[1] < 2292).reverse(),
];

export const PLAYA = () => [
  ...ciudad.cav.agua,
  [323.5, 2356],
  [387.4, 2322.1],
  [413, 2340],
  [435.4, 2359.2],
  [459, 2365.6],
  ...OESTE.filter(q => q[1] < 2350).reverse(),
  ...par(
    VEREDA.filter(q => q[1] > 1440 && q[1] < 1728),
    -5,
  ).reverse(),
  ...par(
    VEREDA.filter(q => q[1] > 1392 && q[1] < 1440),
    -3,
  ).reverse(),
  [402, 1399],
  [382, 1417],
  [347, 1382],
  [340, 1372],
  [326, 1366],
  [306, 1386],
  [324, 1416],
  [350, 1440],
];
