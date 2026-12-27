// Mobiliario de veredas y camino costero.
import { v } from '../../ciudad/ajuste-avenida.js';
import { cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { farolCampana, farolCuatro } from '../avenida-prat/faroles.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { banca, estorba, G, lampara, MAD, MAO, P, Q, rect } from './base.js';
import {
  cada,
  CICLO,
  COSTA,
  CRUCES,
  EJE,
  enBoca,
  enVia,
  ESTE,
  LAGUNAS,
  lejos,
  MUELLE,
  NODOS,
  par,
  suave,
  TABLAS,
  VEREDA,
} from './trazado.js';

function basurero(x, z) {
  if (enVia(x, z, 0.4)) {
    return;
  }

  const q = Q(x, z);
  q.cil(0.24, 0.2, 0.72, 0, q.y + 0.12, 0, '#e07b2a', 10);
  q.cil(0.03, 0.03, 1, 0.27, q.y, 0, G, 5);
}

function tronco(x, z, c = MAO, h = 0.72) {
  P(x, z).cil(0.13, 0.14, h, x, altura(x, z) - 0.05, z, c, 7);
}

// velas de sombra: postes compartidos, altos y bajos alternados, con la tela amarrada a la punta de cada poste
function velas(p, o) {
  const L = Math.hypot(o[0] - p[0], o[1] - p[1]);
  const n = Math.max(2, Math.round(L / 5));
  const ux = (o[0] - p[0]) / L;
  const uz = (o[1] - p[1]) / L;
  const r = -Math.atan2(uz, ux);
  const T0 = [];
  for (let i = 0; i <= n; i++) {
    T0.push(
      [-1, 1].map(s => {
        const x = p[0] + (ux * L * i) / n - uz * 1.9 * s;
        const z = p[1] + (uz * L * i) / n + ux * 1.9 * s;
        const h = (i + (s > 0 ? 1 : 0)) % 2 ? 2.75 : 3.7;
        const y = altura(x, z);
        P(x, z).cil(0.075, 0.1, h + 0.35, x, y - 0.3, z, MAO, 7);
        P(x, z).cil(0.1, 0.1, 0.08, x, y + h - 0.02, z, '#33373a', 7);
        return [x, y + h - 0.08, z];
      }),
    );
  }

  for (let i = 0; i < n; i++) {
    const [A, B2] = T0[i];
    const [D, C] = T0[i + 1];
    const N = 6;

    const pt = (a, b) => {
      const f = a / N;
      const g = b / N;
      const pan = Math.sin(f * PI) * Math.sin(g * PI) * 0.16;
      const w = 1 - 0.1 * Math.sin(f * PI);
      const g2 = 0.5 + (g - 0.5) * w;
      return [0, 1, 2].map(
        k => (A[k] * (1 - f) + D[k] * f) * (1 - g2) + (B2[k] * (1 - f) + C[k] * f) * g2 - (k === 1 ? pan : 0),
      );
    };

    const tela = P(A[0], A[2]);
    for (let a = 0; a < N; a++) {
      for (let b = 0; b < N; b++) {
        const g = new THREE.BufferGeometry();
        const u = pt(a, b);
        const v_ = pt(a + 1, b);
        const w = pt(a + 1, b + 1);
        const t = pt(a, b + 1);
        g.setAttribute(
          'position',
          new THREE.Float32BufferAttribute([...u, ...t, ...v_, ...v_, ...t, ...w], 3),
        );
        tela.add(g, i % 2 ? '#e8d8b0' : '#dcc795');
      }
    }

    const x = p[0] + (ux * L * (i + 0.5)) / n;
    const z = p[1] + (uz * L * (i + 0.5)) / n;
    const q = Q(x, z, r);
    q.caja(2.6, 0.1, 0.5, 0, q.y + 0.42, 0, MAD);
    for (const e of [-1, 1]) {
      q.caja(0.12, 0.44, 0.4, e, q.y, 0, G);
    }
  }
}

// caseta con puertas, ventanas por los cuatro lados, zócalo y alero
function caseta(x, z, r, w, d, h, c, o = {}) {
  const q = Q(x, z, r);

  const y0 = Math.max(
    ...[
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) =>
      altura(
        x + ((a * w) / 2) * Math.cos(r) + ((b * d) / 2) * Math.sin(r),
        z - ((a * w) / 2) * Math.sin(r) + ((b * d) / 2) * Math.cos(r),
      ),
    ),
  );

  const m = o.m || '#4a3a30';
  q.caja(w, h + 1, d, 0, y0 - 1, 0, c);
  q.caja(w + 0.08, 0.45, d + 0.08, 0, y0 - 0.1, 0, o.z || '#7d7468');
  q.caja(w + 0.9, 0.2, d + 0.9, 0, y0 + h, 0, o.t || '#5d4030');
  q.caja(w + 0.7, 0.16, d + 0.7, 0, y0 + h + 0.2, 0, o.t2 || '#4a3328');

  const lado = (L, f, puerta) => {
    const n = Math.max(1, Math.round(L / 2.3));
    for (let i = 0; i < n; i++) {
      const u = -L / 2 + ((i + 0.5) * L) / n;
      if (puerta && i === n >> 1) {
        f(1.15, 2.2, 0.1, u, y0, 0.03, m);
        f(0.95, 2.05, 0.1, u, y0, 0.06, o.p || '#7a4b2c');
        f(0.5, 0.5, 0.1, u, y0 + 1.35, 0.08, '#33454f');
      } else {
        f(1.35, 1.05, 0.1, u, y0 + 1.05, 0.03, m);
        f(1.15, 0.85, 0.1, u, y0 + 1.15, 0.06, '#3b5563');
        f(1.5, 0.08, 0.22, u, y0 + 0.98, 0.08, o.t2 || '#4a3328');
      }
    }
  };

  lado(w - 0.6, (a, b, e, u, y, s, k) => q.caja(a, b, e, u, y, d / 2 + s, k), 1);
  lado(w - 0.6, (a, b, e, u, y, s, k) => q.caja(a, b, e, -u, y, -d / 2 - s, k), 1);
  lado(d - 0.6, (a, b, e, u, y, s, k) => q.caja(e, b, a, w / 2 + s, y, u, k));
  lado(d - 0.6, (a, b, e, u, y, s, k) => q.caja(e, b, a, -w / 2 - s, y, u, k));
  if (o.toldo) {
    for (const s of [-1, 1]) {
      q.add(
        new THREE.BoxGeometry(w * 0.8, 0.07, 1.5).rotateX(s * 0.3),
        o.toldo,
        0,
        y0 + 2.35,
        s * (d / 2 + 0.72),
      );
    }
  }

  rect(x, z, r, w / 2, d / 2, h + 0.2 + y0 - altura(x, z));
  return y0;
}

/** Vereda: luminarias, bancas y basureros. */
export function mobiliarioVereda() {
  cada(VEREDA, 26, (x, z, a, i) => {
    const pe = [x + Math.cos(a) * 6.7, z - Math.sin(a) * 6.7];

    const o =
      z > 2264
        ? -4.3
        : lejos(EJE, ...pe) > 4.9 && lejos(CICLO, ...pe) > 1.9 && !(pe[1] > 1862 && pe[1] < 2066)
          ? -6.7
          : 3.2;

    const [u, w] = [x - Math.cos(a) * o, z + Math.sin(a) * o];
    if (
      z > 2384 ||
      Math.hypot(u - 606, w - 2294) < 13 ||
      Math.hypot(u - 632, w - 1794) < 11 ||
      estorba(u, w)
    ) {
      return;
    }

    (w < 1480 || w > 2100 ? farolCuatro : farolCampana)(Q(u, w, a + PI / 2));
    if (i % 2 && (z < 2300 || z > 2342)) {
      banca(x - Math.cos(a) * 3.1 + Math.sin(a) * 6, z + Math.sin(a) * 3.1 + Math.cos(a) * 6, a + PI / 2);
      if (i % 4 === 1) {
        basurero(x - Math.cos(a) * 3.1 + Math.sin(a) * 8, z + Math.sin(a) * 3.1 + Math.cos(a) * 8);
      }
    }
  });
}

/** Baranda del lado de la avenida, abierta en los cruces. */
export function barandaAvenida() {
  const L = [];
  cada(par(EJE, -4.05), 2.4, (x, z) => L.push([x, z]));

  const no = (x, z) =>
    z < 1068 ||
    enBoca(z, 0.8) ||
    z > 2262 ||
    cebraCerca(x, z, 5, 2.2) ||
    CRUCES.some(c => lejos([...c, ...par(c, 0)], x, z) < 3.2) ||
    lejos(CICLO, x, z) < 1.35;

  let antes = 0;
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1];
    const b = L[i];
    const x = (a[0] + b[0]) / 2;
    const z = (a[1] + b[1]) / 2;
    if (no(x, z)) {
      antes = 0;
      continue;
    }

    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const q = Q(x, z, r);
    const c = z > 1470 && z < 2110 ? '#d9b64a' : '#3f7d4f';
    const ya = altura(...a);
    const yb = altura(...b);
    const inc = Math.atan2(yb - ya, l);
    const ym = (ya + yb) / 2;
    const tubo = (h, g) =>
      P(x, z).add(new THREE.BoxGeometry(l + 0.04, g, g).rotateZ(inc), c, x, ym + h, z, r);
    tubo(0.95, 0.07);
    tubo(0.28, 0.05);

    const pie = (h, g, t) => {
      const y = ya + (yb - ya) * t;
      q.caja(g, h, g, (t - 0.5) * l, y - 0.05, 0, c);
    };

    if (!antes) {
      pie(1.02, 0.08, 0);
    }

    pie(1.02, 0.08, 1);
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      P(x, z).caja(
        0.03,
        0.66,
        0.03,
        a[0] + (b[0] - a[0]) * t,
        ya + (yb - ya) * t + 0.28,
        a[1] + (b[1] - a[1]) * t,
        c,
        r,
      );
    }

    antes = 1;
  }
}

/** Camino costero: bolardos de madera, velas de sombra y rocas. */
export function caminoCostero() {
  cada(par(COSTA, -2.9), 2.4, (x, z) => tronco(x, z));
  for (const L of [ESTE, TABLAS]) {
    for (const d of [-2, 2]) {
      cada(par(L, d), 3.2, (x, z) => {
        if (
          !NODOS.some(n => Math.hypot(n[0] - x, n[1] - z) < n[2]) &&
          !CRUCES.some(c => lejos(c, x, z) < 2.6)
        ) {
          tronco(x, z, L === ESTE ? '#3b3029' : '#8a5a35', L === ESTE ? 0.6 : 0.55);
        }
      });
    }
  }

  for (const [k, a, b] of [
    [0, [262, 62], [318, 128]], [0, [570, 440], [630, 482]], [0, [645, 500], [668, 568]],
    [1, [375, 85], [435, 125]], [1, [476, 165], [508, 262]], [1, [655, 528], [718, 568]],
    [1, [738, 582], [752, 650]],
  ]) {
    velas(...v(k, a, b));
  }

  for (let i = 0; i < 190; i++) {
    const q = COSTA[Math.floor(azar(i * 3.1) * COSTA.length)];
    const d = 15 + azar(i + 0.4) * 24;
    const x = q[0] - d * 0.8;
    const z = q[1] + d * 0.62;
    if (altura(x, z) < -0.8) {
      continue;
    }

    const r = 0.4 + azar(i + 0.8) * 1.5;
    P(x, z).add(
      new THREE.DodecahedronGeometry(r, 0).scale(1.2, 0.7, 1).rotateY(i),
      ['#574d46', '#6b5f55', '#463f3a'][i % 3],
      x,
      altura(x, z) + r * 0.1,
      z,
    );
  }

  cada(COSTA, 30, (x, z, a, i) => {
    lampara(x + Math.cos(a) * 3.2, z - Math.sin(a) * 3.2, a + PI / 2);
    if (i % 2) {
      banca(x + Math.cos(a) * 3.3 + Math.sin(a) * 5, z - Math.sin(a) * 3.3 + Math.cos(a) * 5, a - PI / 2);
    }
  });
}

/** Escalones y jardineras entre la vereda y la arena. */
export function escalonesYJardineras() {
  cada(
    par(
      VEREDA.filter(q => q[1] > 1462 && q[1] < 1716),
      -5,
    ),
    4,
    (x, z, a, i) => {
      const q = Q(x, z, a + PI / 2);
      const m = Math.floor(i / 4) % 3;
      if (m < 2) {
        q.caja(4.05, 0.5, 0.7, 0, q.y - 0.15, 0.3, '#c9c4b9');
        q.caja(4.05, 0.28, 0.7, 0, q.y - 0.15, -0.4, '#b9b4a9');
      } else {
        q.caja(4.05, 0.45, 0.25, 0, q.y - 0.1, -1, '#d8d3c8');
        q.caja(4.05, 0.5, 1.6, 0, q.y - 0.15, 0, '#5b7c3a');
        if (i % 2) {
          VERDE.push([x, z, i % 4 === 1 ? 'palma' : 'arb', i % 4 === 1 ? 0.8 + azar(i) * 0.4 : 0.4]);
        }
      }
    },
  );
}

/** Módulos blancos de la playa. */
export function modulosBlancos() {
  for (const [k, a, b, r, w, c] of [
    [2, 695, 480, .1, 8, '#f3f4f2'], [2, 815, 685, .5, 6, '#e8efef'], [4, 520, 447, -.55, 8, '#f6f5f1'],
    [4, 468, 392, -.6, 5, '#efe08a'], [4, 770, 655, -.5, 10, '#f0eee8'],
  ]) {
    const [x, z] = v(k, [a, b])[0];
    caseta(x, z, r, w, 5.2, 2.7, c, {
      t: '#ffffff',
      t2: '#e2e4e2',
      m: '#9aa3a6',
      p: '#5a8796',
      toldo: k === 4 ? '#2f7fb0' : 0,
    });
  }
}

/** Torres de salvavidas, quitasoles, glorieta y cerro de los camellos: playacavancha.js. Lagunas: rocas, surtidor y puente. */
export function adornosDeOrilla() {
  LAGUNAS.forEach((L, i) => {
    const l = suave([...L, L[0]], 4);
    cada(l, 1.7, (x, z, a, n) =>
      P(x, z).add(
        new THREE.DodecahedronGeometry(0.45 + azar(n + i) * 0.5, 0),
        ['#a08d6f', '#8a7a62', '#b5a484'][n % 3],
        x,
        altura(x, z) + 0.15,
        z,
      ),
    );
    solido(l, altura(...L[0]) + 0.7);
    if (i) {
      return;
    }

    const x = L.reduce((a, b) => a + b[0], 0) / L.length;
    const z = L.reduce((a, b) => a + b[1], 0) / L.length;
    const q = Q(x, z);
    q.cil(0.8, 1.1, 0.7, 0, q.y, 0, '#8a7a62', 9);
    for (let k = 0; k < 7; k++) {
      q.add(
        new THREE.TorusGeometry(0.7, 0.035, 4, 7, PI).rotateY(k * 0.9),
        '#dff1f2',
        Math.cos(k * 0.9) * 0.7,
        q.y + 0.9,
        -Math.sin(k * 0.9) * 0.7,
      );
    }
  });
}

/** Ramada y pasarela a la playa. */
export function ramadaYPasarela() {
  for (const d of [-2.5, 2.5]) {
    cada(par(MUELLE, d), 2.6, (a, b) => tronco(a, b));
  }
}
