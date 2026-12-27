// Torres reales de Cavancha: planta, altura y color.
import { ciudad } from '../../ciudad/datos.js';
import { azar } from '../../nucleo/motor3d.js';
import { area } from './base.js';

const TORRES = [
  // [x, z, datos]
  [
    588,
    1485,
    {
      n: 14,
      w: '#f4f3ef',
      muro: 1,
      u: 3.4,
      an: 2.5,
      al: 1.35,
      alf: 0.95,
      t: 2,
      tinte: (h, j) => ['#e9b9b4', '#f1d58a', '#e3a9a5', '#f4f3ef', '#efc98c'][(j + (h >> 2)) % 5],
    },
  ],
  [589, 1441, { n: 8, w: '#3a7f97', p: '#2f8fae', p2: '#3f9db9', curva: 2 }],
  [
    591,
    1558,
    {
      n: 20,
      w: '#f3f2ee',
      p: '#e7e5df',
      d: [
        [-0.8, -0.6],
        [-1, 0],
      ],
    },
  ],
  [
    163,
    1034,
    {
      n: 17,
      w: '#ebe8e0',
      p: '#f3f0e8',
      v: '#4a4744',
      d: [
        [-1, 0],
        [-0.7, 0.7],
      ],
      t: 2,
    },
  ],
  [556, 1338, { n: 8, w: '#ebe9e4', muro: 1, u: 4.2, an: 1.1, al: 1 }],
  [
    864,
    1518,
    {
      n: 11,
      w: '#e9e8e4',
      p: '#dbe4ec',
      cr: '#a9c4d6',
      d: [
        [-1, 0],
        [1, 0],
      ],
    },
  ],
  [
    908,
    1446,
    {
      n: 21,
      w: '#eeede8',
      p: '#f8f7f4',
      d: [
        [1, 0],
        [-1, 0],
        [0, 1],
      ],
    },
  ],
  [
    250,
    2413,
    {
      n: 15,
      w: '#9a5a45',
      p: '#dccdb8',
      d: [
        [0, 1],
        [1, 0],
      ],
      v: '#3f7f7c',
    },
  ],
  [
    362,
    2470,
    {
      n: 22,
      w: '#e2d3b4',
      p: '#efe4cc',
      d: [
        [-1, 0],
        [1, 0],
      ],
    },
  ],
  [
    224,
    2489,
    {
      n: 10,
      w: '#8c3f38',
      p: '#efeae1',
      d: [
        [0, -1],
        [-1, 0],
      ],
    },
  ],
  [342, 2519, { n: 8, w: '#e6e6e4', p: '#f5f5f3', curva: 2 }],
  [
    323,
    2560,
    {
      n: 25,
      w: '#c08850',
      p: '#f3f1eb',
      cr: '#8fa9b4',
      d: [
        [-1, 0],
        [-0.6, 0.8],
      ],
    },
  ],
  [
    255,
    2610,
    {
      n: 27,
      w: '#cdbfa8',
      p: '#e6dccb',
      d: [
        [-1, 0],
        [1, 0],
      ],
    },
  ],
  [853, 2956, { n: 30, w: '#f0efeb', p: '#fbfbf8', curva: 1 }],
  [
    291,
    2634,
    {
      n: 14,
      w: '#e6e4de',
      p: '#f5f3ee',
      d: [
        [-1, 0],
        [0, 1],
      ],
    },
  ],
  [721, 1493, { n: 15, w: '#8f4a40', p: '#6a7078', p2: '#9a5448' }],
  [688, 1489, { n: 17, w: '#e9e6de', p: '#cfd2d2' }],
  [795, 1544, { n: 24, w: '#8d9894', p: '#a7b0ab', cr: '#7f97a0' }],
  [846, 1564, { n: 22, w: '#c9cfd0', p: '#e8ebea', cr: '#8fb0ba', curva: 1 }],
  [761, 1645, { n: 19, w: '#e9eef0', p: '#f4f6f6', cr: '#6fa3c4' }],
  [771, 1656, { n: 19, w: '#dfe7ea', p: '#f4f6f6', cr: '#6fa3c4' }],
  [635, 1656, { n: 15, w: '#c79c9f', p: '#d8ccc8', v: '#433f42', u: 3.2, an: 1.1, al: 1.1 }],
  [728, 1985, { n: 24, w: '#b8a87f', p: '#e4dcc8', p2: '#ddd3bb', curva: 2, v: '#3f4a4c' }],
  [782, 1988, { n: 22, w: '#b8a87f', p: '#e4dcc8', p2: '#ddd3bb', curva: 2, v: '#3f4a4c' }],
  [727, 2043, { n: 24, w: '#b8a87f', p: '#e4dcc8', p2: '#ddd3bb', curva: 2, v: '#3f4a4c' }],
  [783, 2045, { n: 22, w: '#b8a87f', p: '#e4dcc8', p2: '#ddd3bb', curva: 2, v: '#3f4a4c' }],
  [
    358,
    1108,
    {
      n: 18,
      w: '#e9e2c8',
      p: '#efe3a6',
      p2: '#e6dcc0',
      v: '#3b4a52',
      d: [
        [-1, 0],
        [0, 1],
      ],
    },
  ],
  [735, 2181, { n: 14, w: '#5b8fc4', p: '#4c96dc', p2: '#5aa2e4', v: '#3a6670', curva: 1, t: 3 }],
  [
    704,
    2217,
    {
      n: 14,
      w: '#b9b183',
      p: '#76843f',
      p2: '#dcd6b0',
      v: '#454c42',
      d: [
        [-1, 0],
        [0, -1],
        [0, 1],
      ],
    },
  ],
  [
    867,
    1965,
    {
      n: 19,
      w: '#d9cfb8',
      p: '#e8e0cd',
      d: [
        [0, -1],
        [0, 1],
      ],
    },
  ],
  [600, 2729, { n: 26, w: '#cfc6b2', p: '#ece7da', curva: 2 }],
  [678, 2801, { n: 25, w: '#cfc6b2', p: '#ece7da', curva: 2 }],
  [
    650,
    2730,
    {
      n: 26,
      w: '#e9e7e1',
      p: '#f6f5f1',
      d: [
        [-1, 0],
        [0, 1],
        [1, 0],
      ],
    },
  ],
  [
    686,
    2749,
    {
      n: 26,
      w: '#e9e7e1',
      p: '#f6f5f1',
      d: [
        [-1, 0],
        [0, 1],
        [1, 0],
      ],
    },
  ],
  [760, 2868, { n: 14, w: '#d9cfae', p: '#e6dcbc', curva: 1 }],
  [829, 2693, { n: 12, f: 3, w: '#d8d9d8', muro: 1, u: 3.2, an: 2.1, al: 1.5 }],
  [724, 2825, { n: 5, f: 3.1, w: '#8f8f88', muro: 1, u: 4.4, an: 3.1, al: 1.7, v: '#2a2628', lisa: 1 }],
  [
    173,
    2386,
    {
      n: 25,
      w: '#a9cbdc',
      p: '#f5f5f1',
      d: [
        [-1, 0],
        [1, 0],
        [0, -1],
      ],
    },
  ],
  [50, 2388, { n: 22, w: '#e6e0d2', p: '#f2eee4' }],
  [208, 2556, { n: 21, w: '#dcd8cd', p: '#efece4', curva: 2 }],
  [266, 2334, { n: 17, w: '#cda985', muro: 1, alero: 1, u: 3.4, an: 1.7, al: 1.25, v: '#4f8f97' }],
  [279, 2321, { n: 17, w: '#cda985', muro: 1, alero: 1, u: 3.4, an: 1.7, al: 1.25, v: '#4f8f97' }],
  [381, 2440, { n: 28, w: '#c9c3b6', p: '#dcd7cb', d: [[-0.7, -0.7]] }],
  [403, 2533, { n: 23, w: '#f0efeb', p: '#fafaf7', cr: '#4a74b8' }],
  [416, 2667, { n: 26, w: '#eeece5', p: '#faf9f5', curva: 2 }],
  [434, 2670, { n: 24, w: '#eeece5', p: '#faf9f5', curva: 1 }],
];

const TORRES_GENERICAS = [
  ['#e7e2d8', '#f4f1ea'], ['#d8c6ab', '#eadfca'], ['#cfd4d4', '#eceeee'], ['#c9a98c', '#e6d3bd'],
  ['#e4dcc4', '#f3eedd'], ['#b9c3c6', '#dfe5e6'],
];

const SITIOS_DESPEJADOS = [
  [387, 1421, 9],
  [446, 2414, 5],
  [553, 2332, 9],
  [582, 2543, 6],
  [566, 2598, 7],
  [615, 2452, 6],
  [41, 2470, 8],
  [721, 1868, 6],
  [749, 1928, 8],
  [742, 1940, 9],
  [496, 1446, 12],
  [710, 1870, 9],
  [728, 1958, 6],
  [747, 2020, 3],
  [621, 2762, 2],
  ...[
    [681, 2356], [662, 2299], [669, 2309], [669, 2283], [680, 2291], [681, 2278], [672, 2271], [661, 2334],
    [663, 2320], [676, 2255], [687, 2263], [690, 2265], [699, 2265],
  ].map(u => [...u, 1]),
];

export function ajustarCavancha() {
  // torres que pisaban la vereda o la calzada: se corren hacia su sitio
  for (const [x, z, dx, dz] of [
    [380, 1382, -4, 3],
    [291, 2634, 0.7, -2.5],
  ]) {
    for (const e of ciudad.edif) {
      if (e.h > 30 && Math.hypot(e.x - x, e.z - z) < 8) {
        e.p = e.p.map(q => [q[0] + dx, q[1] + dz]);
        e.x += dx;
        e.z += dz;
      }
    }
  }

  ciudad.edif = ciudad.edif.filter(
    e => !SITIOS_DESPEJADOS.some(([x, z, r]) => Math.hypot(e.x - x, e.z - z) < r),
  );
  const baja = ciudad.edif.find(e => e.x === 785 && e.z === 2761);
  if (baja) {
    baja.h = 9;
    baja.t = 3;
  }

  for (const e of ciudad.edif) {
    if (e.x > 690 && e.x < 1160 && e.z > 1700 && e.z < 2700 && Math.abs(area(e.p)) > 2000) {
      e.t = 3;
      e.col = e.x === 1015 ? '#f1f0ec' : '#c9ccca';
      if (e.x === 1015) {
        e.h = 17;
      }
    }
  } // mall y grandes tiendas

  for (const [x, z, s] of TORRES) {
    const e = ciudad.edif.find(e => Math.hypot(e.x - x, e.z - z) < 3);
    if (!e) {
      console.warn('torre sin planta', x, z);
      continue;
    }

    if (e.torre) {
      continue;
    }

    e.t = 2;
    e.torre = s;
    e.h = 3.4 + s.n * (s.f || 2.7);
  }

  // locales y casas frente a la playa: colores vistos en la calle
  for (const [x, z, r, c, t, h] of [
    [494, 1470, 14, '#8f9aa0', 1, 4.6], [533, 1523, 4, '#8a7f74', 1, 7], [541, 1553, 9, '#e4c987', 0, 6.4],
    [553, 1571, 9, '#7b5a48', 1, 4.5], [515, 1508, 10, '#d9cdb6', 1, 5], [612, 1530, 8, '#3b3a3d', 1, 5.4],
    [640, 1545, 8, '#7c3a34', 1, 5.4], [599, 1551, 6, '#cfd3d2', 0, 9], [583, 1539, 6, '#dcd2bf', 2, 15],
  ]) {
    for (const e of ciudad.edif) {
      if (!e.torre && Math.hypot(e.x - x, e.z - z) < r && e.h < 16) {
        e.col = c;
        e.t = t;
        e.h = h;
      }
    }
  }

  for (const e of ciudad.edif) {
    if (!e.torre && e.t !== 3 && e.x > 440 && e.x < 760 && e.z > 1380 && e.z < 1720 && !e.col) {
      const k = azar(e.x * 1.7 + e.z);
      e.col = ['#f0ece2', '#e8d3a6', '#c9d6d2', '#d89f7c', '#f3e6c6', '#b9c9d8', '#e6c0a8', '#dcd8cf'][
        Math.floor(k * 8)
      ];
    }
  }

  for (const e of ciudad.edif) {
    if (!e.torre && e.t === 2 && e.h > 24 && e.x > -60 && e.x < 920 && e.z > 1050 && e.z < 2990) {
      const [w, p] = TORRES_GENERICAS[Math.floor(azar(e.x + e.z * 3) * 6)];
      const n = Math.round((e.h - 3.4) / 2.7);
      e.torre = {
        n,
        w,
        p,
        curva: azar(e.x) < 0.3 ? 1 : 0,
        cr: azar(e.z) < 0.35 ? '#8fb0ba' : 0,
        d: [
          [-1, 0],
          [0.3, 1],
          [1, -0.2],
        ],
      };
      e.h = 3.4 + n * 2.7;
    }
  }
}
