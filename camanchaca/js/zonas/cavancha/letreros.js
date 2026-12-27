// Letreros de Cavancha.
import { calleCerca } from '../../ciudad/calles.js';
import { ciudad } from '../../ciudad/datos.js';
import { extra } from '../../ciudad/letreros.js';
import { altura } from '../../ciudad/relieve.js';
import { PI } from '../../nucleo/utilidades.js';
import { area, cr, cx, cz, horario, L2, limpio, tr } from './base.js';

/** Letreros del sector. */
export function letrerosCavancha(cy, ty, HI, qy, gy) {
  extra.push((letrero, enMuro) => {
    const en = (x, z, r, y, u, h, w, o) => {
      const [X, Z] = L2(x, z, r, u, w);
      letrero({ x: X, z: Z, y: y + h, r, ...o });
    };

    {
      const [X, Z] = L2(cx, cz, cr, -33.3, -26);
      letrero({
        x: X,
        z: Z,
        y: cy + 5.7,
        r: cr - PI / 2,
        w: 9,
        h: 1.5,
        t: 'Casino Dreams',
        ic: 'dados',
        f: '#b3262c',
        c: '#ffe9b8',
        k: 't',
      });
    }

    en(606.5, 2458, tr, ty, -15.1, 38, 0.4, {
      w: 4.4,
      h: 4.4,
      t: 'TERRADO',
      s: 'CAVANCHA',
      ic: 'ola',
      f: '#c6c9c8',
      c: '#234a52',
      alto: 1,
    });
    en(606.5, 2458, tr, ty, 0, 41.6, 0.85, {
      caja: 0.8,
      w: 11,
      h: 2.2,
      t: 'TERRADO',
      f: '#2f7f88',
      c: '#f3f8f8',
    });
    en(606.5, 2458, tr, ty, 0, 0.08, 3.98, {
      w: 6,
      h: 0.8,
      t: 'Hotel Terrado Cavancha',
      f: '#3a4a4f',
      c: '#fff',
    });
    for (const [i, y, w, h, o] of [
      [30, 1.1, 5, 1.7, 9],
      [24, 36, 13, 2.4, 0.5],
    ]) {
      const u = HI.E[i];
      const d = HI.D[i];
      const x = u[0] + d[0] * o;
      const z = u[1] + d[1] * o;
      const Y = o > 2 ? altura(x, z) : HI.y;
      letrero({
        x,
        z,
        y: Y + (o > 2 ? 0.4 : y),
        r: Math.atan2(d[0], d[1]),
        w,
        h,
        t: 'Hilton Garden Inn',
        ic: 'flor',
        f: o > 2 ? '#26356b' : '#22314d',
        c: '#fff',
        k: 't',
      });
    }

    {
      const [X, Z] = L2(714, 1868, -PI / 2, 0, 1.6);
      letrero({
        x: X - 0.1,
        z: Z,
        y: qy + 4.35,
        r: -PI / 2,
        w: 6.4,
        h: 0.8,
        t: 'VI División de Ejército',
        s: 'Cuartel General',
        f: '#f1f1ee',
        c: '#2f4468',
        k: 't',
      });
      letrero({
        x: 728 - 0.75,
        z: 1940,
        y: gy + 11.4,
        r: -PI / 2,
        w: 6.4,
        h: 1.2,
        t: 'Hotel Militar Granaderos',
        f: '#efece2',
        c: '#5a3b2c',
        k: 't',
      });
    }

    {
      const r = -Math.atan2(45.5, 69);
      for (const t of [0.2, 0.72]) {
        const x = 383 + 69 * t;
        const z = 2408.5 + 45.5 * t;
        const o = r;
        letrero({
          x: x + Math.sin(o) * 0.3,
          z: z + Math.cos(o) * 0.3,
          y: Math.max(0.6, altura(x, z)) + 1.25,
          r: o,
          w: 13,
          h: 1.5,
          t: 'HOTEL  CAVANCHA',
          k: 'b',
          f: '#efeee9',
          c: '#2f68a8',
        });
      }
    }

    // sobre la cara de un edificio que mira a cierta dirección, a la altura dada
    const cara = (x, z, d, h, o) => {
      const e = ciudad.edif.find(e => Math.hypot(e.x - x, e.z - z) < 3);
      if (!e) {
        return;
      }

      const q = horario(limpio(e.p, 1));
      let m = -1;
      let b = null;
      q.forEach((a, i) => {
        const c = q[(i + 1) % q.length];
        const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        const nx = (c[1] - a[1]) / l;
        const nz = -(c[0] - a[0]) / l;
        const v = (nx * d[0] + nz * d[1]) * Math.min(l, 14);
        if (v > m) {
          m = v;
          b = [(a[0] + c[0]) / 2 + nx * 0.32, (a[1] + c[1]) / 2 + nz * 0.32, Math.atan2(nx, nz), l];
        }
      });
      letrero({ x: b[0], z: b[1], r: b[2], y: e.y + h, ...o, w: Math.min(o.w, b[3] * 0.92) });
    };

    cara(358, 1108, [-0.4, 0.9], 47.6, { w: 11, h: 1.5, t: 'Gran Cavancha', f: '#e6dfc4', c: '#23303a' });
    cara(588, 1485, [-1, 0], 40.6, { w: 11, h: 1.6, t: 'Gran Cavancha Suite', f: '#f4f3ef', c: '#23303a' });
    cara(724, 2825, [-0.6, 0.6], 16.6, {
      w: 8,
      h: 1.8,
      t: 'Holiday Inn',
      s: 'Express',
      ic: 'casona',
      f: '#1f6b3c',
      c: '#fff',
    });
    cara(829, 2693, [1, 0], 35, { w: 6, h: 3, t: 'nh', s: 'Iquique Pacífico', f: '#d8d9d8', c: '#1f3f7a' });
    cara(829, 2693, [-1, 0], 35, { w: 6, h: 3, t: 'nh', s: 'Iquique Pacífico', f: '#d8d9d8', c: '#1f3f7a' });
    cara(266, 2334, [0, 1], 47, {
      w: 11,
      h: 1.6,
      t: 'Terrado Suites',
      ic: 'ola',
      f: '#cda985',
      c: '#23404a',
    });
    cara(266, 2334, [0, 1], 3.2, {
      w: 7,
      h: 1.2,
      t: 'Terrado Suites',
      s: 'Hotel',
      ic: 'cama',
      f: '#3b3d40',
      c: '#fff',
    });

    const mayor = (x, z, R) => {
      let m = 0;
      let b;
      for (const e of ciudad.edif) {
        const a = Math.hypot(e.x - x, e.z - z) < R ? Math.abs(area(e.p)) : 0;
        if (a > m) {
          m = a;
          b = e;
        }
      }

      return b ? [b.x, b.z] : [1e6, 1e6];
    };

    for (const d of [
      [-1, 0],
      [1, 0],
    ]) {
      cara(1015, 2075, d, 12.6, { w: 16, h: 2.8, t: 'Mallplaza', s: 'Iquique', f: '#f4f3ef', c: '#d4283c' });
      cara(...mayor(1088, 1882, 50), d, 5, {
        w: 12,
        h: 2.2,
        t: 'Sodimac',
        s: 'Homecenter',
        ic: 'casona',
        f: '#1f56a5',
        c: '#fff',
      });
      cara(803, 2638, d, 5, { w: 10, h: 2, t: 'Jumbo', f: '#1f8a3c', c: '#ffe45c', k: 'b' });
    }

    cara(1015, 2075, [0, 1], 9, { w: 9, h: 1.8, t: 'Cinemark', ic: 'disco', f: '#8f1d2c', c: '#fff' });
    cara(1124, 2124, [-1, 0], 4.3, { w: 6, h: 1.3, t: "McDonald's", f: '#a81f1f', c: '#ffc72c' });
    for (const d of [
      [0, -1],
      [0, 1],
    ]) {
      cara(303, 2351, d, 4.6, {
        w: 7,
        h: 1.4,
        t: 'Chiringuito',
        s: 'Península Cavancha',
        ic: 'copa',
        f: '#23545c',
        c: '#ffe9c4',
        k: 't',
      });
    }

    // negocios: desde la calle más cercana hacia el local
    for (const [x, z, o] of [
      [
        370,
        2490,
        { t: 'Las Brasas', s: 'Tenedor libre', ic: 'cubierto', f: '#7a1f17', c: '#ffd98a', k: 'b' },
      ],
      [612, 1530, { t: 'La Crew', s: 'Bar', ic: 'copa', f: '#1c1c20', c: '#f3b13e', k: 'b' }],
      [640, 1545, { t: 'Ebisu', s: 'Resto Bar', ic: 'cubierto', f: '#2a1a1c', c: '#f0635a', k: 'b' }],
      [868, 2606, { t: 'Banco Bci', f: '#f7f7f4', c: '#1c4f9c' }],
      [751, 2554, { t: 'KFC', f: '#b8202b', c: '#fff', k: 'b' }],
      [790, 2870, { t: "Domino's Pizza", f: '#1f58a8', c: '#fff', w: 5 }],
    ]) {
      const c = calleCerca(x, z, () => true, 1);
      if (c) {
        enMuro(c.x, c.z, x - c.x, z - c.z, o);
      }
    }
  });
}
