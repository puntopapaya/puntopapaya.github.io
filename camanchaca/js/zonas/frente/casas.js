// Casas y locales del frente de mar.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { baranda } from '../baquedano/base.js';
import { marco } from '../baquedano/marco.js';
import { avisos, B, en, FILA, Pz, sZ } from './base.js';

const Z1 = 1479;
const Z2 = 1588; // línea de rejas y tramo de casas

// casas: ancho, pisos, colores y tipo
const CASAS = [
  [
    14,
    1,
    '#cbb893',
    '#5a5248',
    'terraza',
    { t: 'La Mulata', s: 'Restaurante peruano', ic: 'cubierto', f: '#7a2b1f', c: '#fbe7b8', k: 't' },
  ],
  [5.5, 1, '#6e5140', '#4a3a30', 'muro'],
  [11.5, 2, '#a8432f', '#7a2b20', 'aviso'],
  [10, 2, '#e9ebec', '#3a68a8', 'porton'],
  [10.5, 2, '#a99a80', '#efe9da', 'piedra'],
  [12, 2, '#9fd6b8', '#f2f4ee', 'reja'],
  [
    14,
    2,
    '#a5603f',
    '#33302c',
    'ladrillo',
    { t: 'Omamori', s: 'Café Costanera', ic: 'taza', f: '#6b3a28', c: '#fff', k: 'b' },
  ],
  [
    12.5,
    2,
    '#b9a58a',
    '#5c5a4c',
    'vidrio',
    { t: 'El Asador', s: 'Restaurante', ic: 'cubierto', f: '#d9cbb4', c: '#b0261c', k: 't' },
  ],
  [9.5, 2, '#e6bd3c', '#f4efe0', 'reja'],
  [
    12,
    2,
    '#5b4030',
    '#3a2a20',
    'vidrio',
    { t: 'BORDEMAR', s: 'Restaurante', ic: 'ola', f: '#3a2a20', c: '#ef4a36', k: 't' },
  ],
  [
    9,
    1,
    '#26282b',
    '#2fa39a',
    'terraza',
    { t: 'Monkey Coffee', ic: 'taza', f: '#2fa39a', c: '#fff', k: 'b' },
  ],
  [
    11,
    2,
    '#2b2d30',
    '#2fa39a',
    'vidrio',
    { t: 'Monkey Food', s: 'Comida al paso', ic: 'cubierto', f: '#2fa39a', c: '#fff', k: 'b' },
  ],
];

/** Casas del frente. */
/** Restaurante con terraza y toldos. */
function fachadaTerraza({ q, L, Y, c2, vent, puerta, toldo }) {
  const N = Math.round(L / 2.4);
  for (let k = 0; k < N; k++) {
    const x = -L / 2 + ((k + 0.5) * L) / N;
    if (k === N >> 1) {
      puerta(x, '#3c4a4a');
    } else {
      vent(x, Y + 0.75, L / N - 0.5, 1.7, c2);
    }
  }

  toldo(-L * 0.26, L * 0.44, Y + 3, '#e6d6b4');
  toldo(L * 0.26, L * 0.44, Y + 3, '#e6d6b4');
  for (let k = 0; k < 3; k++) {
    const x = -L / 3 + (k * L) / 3;
    q.cil(0.4, 0.4, 0.06, x, Y + 0.72, 1.2, '#7a5236', 12);
    q.cil(0.05, 0.05, 0.72, x, Y, 1.2, '#33373a', 6);
    for (const u of [-0.75, 0.75]) {
      q.caja(0.42, 0.46, 0.42, x + u, Y, 1.2, '#5a4636');
    }
  }
}

/** Local con vitrinas: ladrillo a la vista o vidrio. */
function fachadaLocal({ q, L, Y, tipo, vent, puerta, toldo }) {
  const N = 4;
  for (let k = 0; k < N; k++) {
    const x = -L / 2 + ((k + 0.5) * L) / N;
    if (k === 1) {
      puerta(x, '#2c2622');
    } else {
      vent(x, Y + 0.7, L / N - 0.7, 1.8, '#3a332d');
    }
  }

  if (tipo === 'ladrillo') {
    q.caja(L - 0.6, 1.9, 0.1, 0, Y + 3.7, 0.02, '#40352d');
    baranda(q, L - 0.2, 0, Y + 3.2, 0.5, '#e9e6dc', 1);
    q.caja(L, 0.14, 1.2, 0, Y + 3.05, 0.5, '#4a3a30');
    toldo(-L * 0.26, L * 0.42, Y + 2.75, '#9c8c7c');
    toldo(L * 0.26, L * 0.42, Y + 2.75, '#9c8c7c');
    for (let k = 0; k < 7; k++) {
      for (let e = 0; e < 9; e++) {
        q.caja(
          0.5,
          0.015,
          0.02,
          -L / 2 + 0.8 + (e * (L - 1.4)) / 8 + (k % 2) * 0.25,
          Y + 0.4 + k * 0.38,
          0.015,
          '#8a4c30',
        );
      }
    }
  } else {
    for (let k = 0; k < 4; k++) {
      vent(-L / 2 + ((k + 0.5) * L) / 4, Y + 3.7, L / 4 - 0.4, 1.7, '#5c5a4c');
    }

    q.caja(L, 0.16, 1.3, 0, Y + 3.05, 0.5, '#6d6a5a');
    baranda(q, L - 0.2, 0, Y + 3.2, 1, '#5c5a4c', 0.9);
    for (const x of [-L / 2 + 0.6, L / 2 - 0.6]) {
      q.add(new THREE.IcosahedronGeometry(0.4, 0), '#4d7433', x, Y + 3.9, 0.9);
    }
  }
}

/** Casa retirada, con muro o reja a la calle. */
function casaConAntejardin({ q, L, Y, H, n, c1, c2, tipo, set, mx, mz, r, a, b, vent, puerta }) {
  puerta(-L * 0.3);
  vent(L * 0.16, Y + 0.95, Math.min(2.6, L * 0.3), 1.25);
  if (n === 2) {
    for (const x of L > 8 ? [-L * 0.3, 0, L * 0.3] : [-L * 0.22, L * 0.22]) {
      vent(x, Y + 4, Math.min(1.9, L * 0.2), 1.25);
    }
  }

  if (tipo === 'piedra') {
    for (let k = 0; k < 60; k++) {
      q.caja(
        0.35 + azar(k) * 0.4,
        0.2 + azar(k + 0.3) * 0.2,
        0.04,
        (azar(k + 0.1) - 0.5) * (L - 0.8),
        Y + 0.2 + azar(k + 0.7) * 5.6,
        0.012,
        ['#8f8068', '#c4b698', '#7d705c'][k % 3],
      );
    }

    q.caja(L - 0.3, 0.16, 1.3, 0, Y + 3.05, 0.5, B);
    baranda(q, L - 0.4, 0, Y + 3.2, 1.05, B, 1);
  }

  if (tipo === 'porton') {
    q.caja(1.1, H, 0.3, -L * 0.08, Y, 0.1, c2);
  }

  // muro o reja a la calle, con portón
  const z = set - 0.1;
  const y0 = Math.min(altura(a.x, a.z), altura(b.x, b.z));
  if (tipo === 'reja' || tipo === 'piedra') {
    q.caja(L, 0.7, 0.22, 0, y0 - 0.2, z, tipo === 'reja' ? '#8cc7a8' : '#a39a88');
    const N = Math.round(L / 0.24);
    for (let k = 0; k <= N; k++) {
      q.caja(0.035, 1.35, 0.035, -L / 2 + (k * L) / N, y0 + 0.5, z, B);
    }

    for (const h of [0.62, 1.7]) {
      q.caja(L, 0.05, 0.05, 0, y0 + h, z, B);
    }

    for (const x of [-L / 2 + 0.15, 0, L / 2 - 0.15]) {
      q.caja(0.3, 2.1, 0.3, x, y0 - 0.1, z, tipo === 'reja' ? '#8cc7a8' : '#a39a88');
    }
  } else {
    q.caja(L, 2.3, 0.18, 0, y0 - 0.2, z, tipo === 'porton' ? c2 : tipo === 'aviso' ? '#8b7b62' : c1);
    for (let k = 0; k < Math.round(L / 0.5); k++) {
      q.caja(0.04, 2.05, 0.03, -L / 2 + 0.25 + k * 0.5, y0, z + 0.1, '#4a4a4a');
    }

    q.caja(L + 0.02, 0.1, 0.28, 0, y0 + 2.1, z, '#d9d4c8');
  }

  const W0 = [
    [-L / 2, z - 0.1],
    [L / 2, z - 0.1],
    [L / 2, z + 0.1],
    [-L / 2, z + 0.1],
  ].map(([u, v]) => [mx + Math.cos(r) * u + Math.sin(r) * v, mz - Math.sin(r) * u + Math.cos(r) * v]);

  solido(W0, y0 + 2.1);
}

export function casasDelFrente() {
  let s = sZ(Z1);
  CASAS.forEach(([w, n, c1, c2, tipo, rot], i) => {
    const a = en(s + 0.15, FILA);
    const b = en(s + w - 0.15, FILA);
    s += w;
    if (b.z > Z2 + 4) {
      return;
    }

    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const L = Math.hypot(tx, tz);
    const nx = -tz / L;
    const nz = tx / L;
    const set = tipo === 'terraza' || tipo === 'ladrillo' || tipo === 'vidrio' ? 0.2 : 2.8;
    const D = i ? 12 + azar(i) * 3 : 8;
    const r = Math.atan2(nx, nz);
    const mx = (a.x + b.x) / 2 - nx * set;
    const mz = (a.z + b.z) / 2 - nz * set;

    const C = [
      [-L / 2, 0],
      [L / 2, 0],
      [L / 2, -D],
      [-L / 2, -D],
    ].map(([u, v]) => [mx + Math.cos(r) * u + Math.sin(r) * v, mz - Math.sin(r) * u + Math.cos(r) * v]);

    const Y = Math.max(...C.slice(0, 2).map(q => altura(...q)), altura(mx, mz)) + 0.08;
    const H = n * 3 + 0.35;
    const p = Pz(mx, mz);
    const q = marco(p, mx, mz, r);
    const J = Math.min(...C.map(q => altura(...q)));
    const alto_ = Y - J + 1.2;
    q.caja(L - 0.05, H + alto_, D, 0, Y - alto_, -D / 2, c1);
    q.caja(L + 0.15, 0.22, D + 0.3, 0, Y + H, -D / 2, c2);
    q.caja(L - 0.4, 0.34, D - 0.4, 0, Y + H + 0.1, -D / 2, '#8f887c');
    q.caja(L, 0.42, 0.06, 0, Y - 0.08, 0.03, '#6d655a');
    solido(C, Y + H + 0.4);
    if (n === 2) {
      q.caja(L, 0.16, 0.14, 0, Y + 3.02, 0.05, c2);
    }

    const vent = (x, y, a, h, m = '#f0efe9') => {
      q.caja(a + 0.2, h + 0.2, 0.1, x, y - 0.1, 0.03, m);
      q.caja(a, h, 0.1, x, y, 0.05, '#33454f');
      q.caja(0.06, h, 0.12, x, y, 0.06, m);
      q.caja(a + 0.3, 0.08, 0.24, x, y - 0.16, 0.1, m);
    };

    const puerta = (x, k = '#5d3a26') => {
      q.caja(1.2, 2.3, 0.1, x, Y, 0.03, '#e9e6dc');
      q.caja(1, 2.2, 0.1, x, Y, 0.06, k);
      q.caja(0.09, 0.09, 0.1, x + 0.36, Y + 1, 0.12, '#d9b64a');
    };

    // costado que da a la calle: ventanas, puerta de servicio, zócalo y huincha del color del local
    if (/Monkey Food/.test(rot?.t)) {
      const X = L / 2 + 0.02;
      q.caja(0.08, 0.9, D - 0.1, X, Y - 0.3, -D / 2, '#5a4636');
      q.caja(0.1, 0.3, D, X, Y + 3.05, -D / 2, c2);
      for (let k = 0; k < 4; k++) {
        const w = -D * (0.14 + k * 0.24);
        for (const [e, h] of [
          [0.95, 1.6],
          [3.9, 1.5],
        ]) {
          if (k === 3 && e < 1) {
            q.caja(0.1, 2.3, 1.2, X, Y, w, '#7a5a3c');
            continue;
          }

          q.caja(0.1, h + 0.24, 2, X, Y + e - 0.12, w, c2);
          q.caja(0.14, h, 1.76, X, Y + e, w, '#6d8792');
          q.caja(0.18, h, 0.07, X, Y + e, w, c2);
        }
      }
    }

    const toldo = (x, a, y, k) => {
      q.add(new THREE.BoxGeometry(a, 0.06, 1.9).rotateX(0.3), k, x, y, 0.95);
      q.caja(a, 0.26, 0.05, x, y - 0.5, 1.86, k);
    };

    const local = { q, L, Y, H, n, c1, c2, tipo, set, mx, mz, r, a, b, vent, puerta, toldo };
    if (tipo === 'terraza') {
      fachadaTerraza(local);
    }

    if (tipo === 'ladrillo' || tipo === 'vidrio') {
      fachadaLocal(local);
    }

    if (['muro', 'aviso', 'porton', 'piedra', 'reja'].includes(tipo)) {
      casaConAntejardin(local);
    }

    if (tipo === 'aviso') {
      for (const x of [-2.6, 2.6]) {
        q.caja(0.16, 5.2, 0.16, x, Y + H, -4, '#4a4f52');
      }

      q.caja(8, 3.6, 0.3, 0, Y + H + 2.2, -4, '#33373a');
      avisos.push({
        x: mx - nx * 3.8,
        z: mz - nz * 3.8,
        y: Y + H + 2.4,
        r,
        w: 7.6,
        h: 3.2,
        t: 'Iquique',
        s: 'Tierra de campeones',
        ic: 'ola',
        f: '#0d5563',
        c: '#fbf3e2',
        k: 'b',
      });
    }

    if (tipo === 'aviso') {
      for (const x of [-L * 0.3, 0, L * 0.3]) {
        for (const s of [-1, 1]) {
          q.caja(0.55, 1.4, 0.08, x + s * 1.25, Y + 3.95, 0.1, '#c0281f');
        }
      }
    }

    if (tipo === 'ladrillo') {
      for (const x of [-3.4, 0, 3.4]) {
        q.caja(0.16, 6.6, 0.16, x, Y + H, -5, '#5a4a40');
        q.caja(0.12, 0.12, 3, x, Y + H + 2.4, -5.4, '#5a4a40');
      }

      q.caja(10.4, 4.2, 0.5, 0, Y + H + 2.5, -5, '#33373a');
      for (const s of [1, -1]) {
        avisos.push({
          x: mx - nx * (5 - s * 0.3),
          z: mz - nz * (5 - s * 0.3),
          y: Y + H + 2.7,
          r: s > 0 ? r : r + PI,
          w: 10,
          h: 3.8,
          caja: 0.1,
          t: 'Camanchaca',
          s: 'Niebla, mar y desierto',
          ic: 'sol',
          f: '#d8652c',
          c: '#fff6e0',
          k: 'b',
        });
      }
    }

    if (rot) {
      avisos.push({
        ...rot,
        x: mx + nx * 0.32,
        z: mz + nz * 0.32,
        y: Y + (n === 1 ? 3.3 : tipo === 'vidrio' ? 5.75 : 5.7),
        r,
        w: 5.4,
        h: 1.15,
        caja: 0.4,
      });
    }

    q.cil(0.7, 0.7, 1.1, L * 0.25, Y + H + 0.4, -D * 0.6, i % 2 ? '#2f3a44' : '#c9cdce', 12);
  });
}
