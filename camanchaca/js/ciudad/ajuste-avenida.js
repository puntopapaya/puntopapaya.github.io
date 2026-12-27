// Avenida costera: calzadas, cruces y calles que llegan a ella.
import { ciudad } from './datos.js';

// vistas aéreas usadas para medir: centro local de cada una y metros por punto
const VC = [
  [175.3, 1138.2], [300.7, 1315.3], [431.3, 1492.4], [556.6, 1647.4], [614.1, 1813.4], [619.3, 1979.5],
  [608.9, 2134.5], [556.6, 2289.5], [467.8, 2444.4],
];

export const v = (k, ...L) =>
  L.map(([x, y, ...r]) => [VC[k][0] + (x - 640) * 0.2293, VC[k][1] + (y - 430) * 0.2293, ...r]);

// W: hacia el sur, junto al paseo. E: hacia el norte.
export const W = [
  ...v(0, [505, 110], [600, 225], [690, 340], [760, 425], [850, 540], [930, 635], [978, 705]),
  ...v(1, [598, 125], [737, 287], [820, 390], [912, 492], [1000, 612], [1085, 725]),
  ...v(2, [612, 88], [722, 265], [780, 370], [853, 493], [930, 632], [1000, 760]),
  ...v(3, [550, 236], [620, 352], [669, 440], [735, 560], [800, 680], [890, 835]),
  ...v(4, [765, 337], [835, 465], [874, 560], [892, 660], [893, 750]),
  ...v(5, [862, 200], [852, 440], [843, 640]),
  ...v(6, [887, 190], [884, 365], [872, 500], [850, 610], [829, 693]),
  ...v(7, [1018, 130], [983, 235], [935, 370], [886, 497], [828, 660], [770, 822]),
];

export const E = [
  ...v(0, [560, 120], [615, 185], [700, 290], [770, 383], [860, 490], [935, 580], [1010, 665]),
  ...v(1, [690, 178], [830, 342], [915, 445], [1010, 562], [1085, 655]),
  ...v(2, [668, 90], [765, 250], [822, 360], [875, 458], [935, 563], [1060, 785]),
  ...v(3, [590, 235], [632, 313], [700, 412], [762, 500], [850, 610], [930, 712], [1000, 820]),
  ...v(4, [800, 175], [850, 295], [882, 420], [912, 540], [933, 650], [935, 750]),
  ...v(5, [904, 114], [890, 440], [876, 768]),
  ...v(6, [915, 250], [905, 400], [893, 550], [870, 690]),
  ...v(7, [1068, 105], [1030, 220], [970, 395], [925, 520], [870, 670], [808, 828]),
];

for (const L of [W, E]) {
  L.sort((a, b) => a[1] - b[1]);
  for (let i = L.length - 1; i > 0; i--) {
    if (L[i][1] - L[i - 1][1] < 6) {
      L.splice(i, 1);
    }
  }
}

export function enZ(L, z) {
  let i = 1;
  while (i < L.length - 1 && L[i][1] < z) {
    i++;
  }

  const a = L[i - 1];
  const b = L[i];
  return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
}

function paso(a, b, z) {
  const t = Math.max(0, Math.min(1, (z - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

const peso = z => paso(1010, 1070, z) * (1 - paso(2384, 2446, z));

export function ajustarAvenida() {
  const PR = ciudad.calles.filter(c => /ARTURO PRAT/.test(c.nom));

  const D = PR.filter(
    c =>
      c.dual &&
      Math.max(...c.p.map(q => q[1])) > 1000 &&
      Math.min(...c.p.map(q => q[1])) < 2460 &&
      c.p.every(q => q[0] > 60 && q[0] < 760),
  );

  const xs = z =>
    D.flatMap(c =>
      c.p.slice(1).flatMap((b, i) => {
        const a = c.p[i];
        return a[1] > z === b[1] > z ? [] : [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])];
      }),
    ).sort((a, b) => a - b);

  // a qué calzada pertenece cada tramo
  const lado = new Map();
  for (const c of D) {
    const z = (c.p[0][1] + c.p.at(-1)[1]) / 2 + 0.01;
    const L = xs(z);
    let x = null;
    for (let i = 1; i < c.p.length; i++) {
      const a = c.p[i - 1];
      const b = c.p[i];
      if (a[1] > z !== b[1] > z) {
        x = a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
      }
    }

    if (x === null || L.length < 2) {
      continue;
    }

    lado.set(c, x <= (L[0] + L.at(-1)) / 2 ? W : E);
  }

  const mover = (x, z, L) => x + (enZ(L, z) - x) * peso(z);
  const nudo = new Map();
  for (const [c, L] of lado) {
    const q = [];
    for (let i = 0; i < c.p.length; i++) {
      const b = c.p[i];
      if (i) {
        const a = c.p[i - 1];
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14);
        for (let j = 1; j < n; j++) {
          q.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
        }
      }

      q.push([...b]);
    }

    c.p = q.map(([x, z]) => [mover(x, z, L), z]);
    for (const n of [c.n0, c.n1]) {
      if (!nudo.has(n)) {
        nudo.set(n, new Set());
      }

      nudo.get(n).add(L);
    }

    c.s1 = (c.p.at(-1)[1] > c.p[0][1] ? 1 : -1) * (L === W ? 1 : -1);
    c.hw = 3.5;
    c.costa = L === W ? 1 : 2;
  }

  for (const [n, S] of nudo) {
    const [x, z] = n.p;
    const L = S.has(E) ? E : W;
    const q = [mover(x, z, L), z];
    for (const [c, e] of n.a) {
      if (lado.has(c)) {
        continue;
      }

      const i = e ? c.p.length - 1 : 0;
      c.p = c.p.slice();
      c.p[i] = [...q];
      if (S.size > 1 && c.L > 25) {
        const o = [mover(x, z, W), z];
        if (e) {
          c.p.push(o);
        } else {
          c.p.unshift(o);
        }
      }
    }

    n.p = q;
  }

  const tocadas = new Set(lado.keys());
  for (const n of nudo.keys()) {
    for (const [c] of n.a) {
      tocadas.add(c);
    }
  }

  for (const c of tocadas) {
    let L = 0;
    c.ac = [0];
    for (let k = 1; k < c.p.length; k++) {
      c.ac.push((L += Math.hypot(c.p[k][0] - c.p[k - 1][0], c.p[k][1] - c.p[k - 1][1])));
    }

    c.L = L;
  }

  ciudad.avenida = [...lado.keys()];
}
