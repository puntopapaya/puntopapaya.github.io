// Torres y obra frente a Playa Brava.
import { ciudad } from '../../ciudad/datos.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar } from '../../nucleo/motor3d.js';
import { rectP } from './base.js';
import { dentro, inv, S0, S1, TENIS, UNAP } from './trazado.js';

const mar = [
  [-0.83, 0.55],
  [0.83, -0.55],
];

const costados = [...mar, [-0.55, -0.83], [0.55, 0.83]];

const TORRES = [
  // [x, z, datos]: colores y forma vistos en los videos
  [1563, 3816, { n: 34, w: '#f2f1ec', p: '#f7f6f1', v: '#41535c', curva: 1, t: 2 }],
  [
    1535,
    3750,
    { n: 30, w: '#cfc8b4', p: '#3fa08e', p2: '#57b3a0', v: '#2c5a55', cr: '#4fa592', d: costados },
  ],
  [
    1501,
    3689,
    { n: 26, w: '#c6bfab', p: '#35917f', p2: '#4ba693', v: '#28524d', cr: '#4a9a88', d: costados },
  ],
  [1454, 3523, { n: 33, w: '#efeee9', p: '#f8f7f2', v: '#5b6970', d: mar, an: 1, al: 1.2, u: 2.8 }],
  [1421, 3469, { n: 30, w: '#efeee9', p: '#f8f7f2', v: '#5b6970', d: mar, t: 3 }],
  [1114, 3163, { n: 25, w: '#34373a', p: '#8f9291', p2: '#7c7f7f', v: '#23292d', d: costados }],
  [923, 2930, { n: 18, w: '#77858b', p: '#aeb9bd', cr: '#6f95a5', v: '#34505c', d: costados }],
  [944, 2862, { n: 25, w: '#4d4642', p: '#6b625b', p2: '#5a524c', v: '#2c2b2c', d: costados, t: 3 }],
  [1446, 3310, { n: 26, w: '#f1efea', p: '#f7f5f0', p2: '#c9673f', v: '#4a5f6b', d: mar }],
  [1512, 3274, { n: 21, w: '#b99f80', p: '#d8c7ab', d: mar }],
  [1468, 3277, { n: 15, w: '#c4a98a', p: '#e6d8c0', d: mar }],
  [1430, 3389, { n: 19, w: '#a08a6d', p: '#d6c7a8', d: mar, t: 2.5 }],
  [1501, 3372, { n: 21, w: '#d9d5ca', p: '#ece9e0', d: mar }],
  [1380, 3337, { n: 8, w: '#eceae4', muro: 1, u: 3, an: 1.3, al: 1.3, v: '#3d4a52' }],
  [1397, 3367, { n: 7, w: '#f1efea', muro: 1, u: 3, an: 1.3, al: 1.3, v: '#3d4a52' }],
  [1802, 4016, { n: 21, w: '#b59a6e', p: '#d3bb8e', p2: '#c4aa7c', v: '#43423d', d: mar }],
  [1916, 4232, { n: 23, w: '#e4e4e0', p: '#f5f5f2', v: '#3f4d55', d: costados }],
  [1929, 4108, { n: 26, w: '#dad8d2', p: '#eeece6', d: mar }],
  [1980, 4419, { n: 29, w: '#c8cdd0', p: '#eef0f0', v: '#4d5d68', d: mar, t: 3 }],
  [1994, 4385, { n: 16, w: '#d9dcdc', p: '#f0f1ef', d: mar }],
  [
    1997,
    4713,
    { n: 25, w: '#3c6ea0', p: '#7fb0d6', p2: '#4d86bb', cr: '#6aa0c9', v: '#24496c', d: costados },
  ],
  [2027, 4479, { n: 22, w: '#d8c9ac', p: '#ece0c8', d: mar }],
];

const GEN = [
  ['#e7e2d8', '#f4f1ea'], ['#d8c6ab', '#eadfca'], ['#cfd4d4', '#eceeee'], ['#c9a98c', '#e6d3bd'],
  ['#e4dcc4', '#f3eedd'], ['#b9c3c6', '#dfe5e6'],
];

export function ajustarTorresBrava() {
  // la obra y la torre gris ancha venían partidas en pedazos
  ciudad.edif = ciudad.edif.filter(e => {
    if (/^(1560,3847|1587,3839|1577,3864|1613,3787|1626,3784|1639,3773|1642,3789)$/.test(e.x + ',' + e.z)) {
      return false;
    }

    if (e.z < 2740 || e.z > 4620) {
      return true;
    }

    if (dentro(TENIS, e.x, e.z)) {
      return false;
    }

    if (e.x < 540) {
      return true;
    }

    const [s, d] = inv(e.x, e.z);
    return !(d > 2 && d < 170 && s > S0 && s < S1 - 6);
  });
  const c0 = ciudad.edif.find(e => !e.torre && e.t === 2) || ciudad.edif[0];

  const nueva = (x, z, p, torre) => {
    const e = { ...c0, x, z, p, t: 2, torre, h: 3.4 + torre.n * (torre.f || 2.7) };
    delete e.col;
    ciudad.edif.push(e);
  };

  for (const [o, n] of [
    [-11.2, 31],
    [11.2, 33],
  ]) {
    nueva(
      Math.round(1622 + Math.cos(0.4) * o),
      Math.round(3779 - Math.sin(0.4) * o),
      rectP(1622 + Math.cos(0.4) * o, 3779 - Math.sin(0.4) * o, 20.6, 17, 0.4),
      { n, w: '#c3c9cc', p: '#e9ebea', v: '#46565f', d: mar, an: 1.2, al: 1.25, u: 2.9 },
    );
  }

  for (const [x, z, t] of TORRES) {
    const e = ciudad.edif.find(e => Math.hypot(e.x - x, e.z - z) < 3);
    if (!e) {
      console.warn('torre sin planta', x, z);
      continue;
    }

    e.t = 2;
    e.torre = t;
    e.h = 3.4 + t.n * 2.7;
  }

  for (const e of ciudad.edif) {
    if (e.torre || e.x < 850 || e.x > 2350 || e.z < 2830 || e.z > 5060) {
      continue;
    }

    const k = azar(e.x * 1.3 + e.z * 2.1);
    if (dentro(UNAP, e.x, e.z)) {
      e.unap = 1;
      e.t = e.h > 30 ? 2 : 4;
      const [s] = inv(e.x, e.z);
      e.col =
        s < 95
          ? ['#c04a5c', '#4a6fb0', '#8d8a90'][Math.floor(k * 3)]
          : ['#bf5341', '#4766a6', '#d9572f', '#b93a34', '#3f5c98'][Math.floor(k * 5)];
      continue;
    }

    if (e.x === 1099 && e.z === 3146) {
      e.h = 6.5;
      e.col = '#8e9190';
      continue;
    }

    if (e.t === 2 && e.h > 21 && !LIVIANO) {
      const [w, p] = GEN[Math.floor(k * 6)];
      const n = Math.round((e.h - 3.4) / 2.7);
      e.torre = { n, w, p, d: mar, curva: k > 0.85 ? 1 : 0, cr: k < 0.25 ? '#8fb0ba' : 0 };
      e.h = 3.4 + n * 2.7;
      continue;
    }

    const [, d] = inv(e.x, e.z);
    if (!e.col && d < -12 && d > -110) {
      e.col = [
        '#efe9dc',
        '#e3cfa6',
        '#cfd6d2',
        '#c98e6c',
        '#f1e5c8',
        '#b8c4cd',
        '#d9b79f',
        '#dad5ca',
        '#8f6f58',
        '#6f7478',
      ][Math.floor(k * 10)];
    }
  }

  ciudad.arboles = ciudad.arboles.filter(([x, z]) => {
    if (z < 2740 || z > 4620 || x < 540 || x > 2000) {
      return true;
    }

    const [s, d] = inv(x, z);
    return !(d > -46 && d < 230 && s > S0 && s < S1);
  });
}
