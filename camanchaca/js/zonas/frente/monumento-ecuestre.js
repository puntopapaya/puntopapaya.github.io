// Monumento ecuestre y columnata.
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { B, C0, Pz } from './base.js';

const BR = '#34493f';
const MAD = '#8a5a34';
const GIRO = -0.62;
const F0 = Math.atan2(-Math.cos(GIRO + 0.02), -Math.sin(GIRO));

function caj(a, b, x0, x1, z0, z1, top) {
  const u = [];
  for (const [i, j] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]) {
    u.push([C0[0] + Math.cos(F0) * i + Math.sin(F0) * j, C0[1] - Math.sin(F0) * i + Math.cos(F0) * j]);
  }

  solido(u, top);
}

/** Jinete sobre su pedestal. */
function jineteYPedestal(p, Y) {
  const q = marco(p, ...C0, F0);
  for (let i = 0; i < 4; i++) {
    q.caja(8.4 - i * 0.9, 0.24, 9.6 - i * 0.9, 0, Y - 0.06 + i * 0.24, 0, i % 2 ? '#dfe1e0' : B);
  }

  q.caja(4.2, 0.5, 5.4, 0, Y + 0.9, 0, '#e2e3e0');
  q.caja(3.2, 1.9, 4.4, 0, Y + 1.4, 0, B);
  q.caja(3.7, 0.28, 4.9, 0, Y + 3.3, 0, '#e2e3e0');
  q.caja(1.6, 0.8, 0.06, 0, Y + 2, 2.23, '#5a4a30');
  const h = Y + 3.58;

  const el = (sx, sy, sz, x, y, z, rx = 0, k = BR) =>
    q.add(new THREE.SphereGeometry(1, 14, 10).scale(sx, sy, sz).rotateX(rx), k, x, h + y, z);

  const pa = (r1, r2, a, b) => {
    const A = new THREE.Vector3(...a);
    const D = new THREE.Vector3(...b).sub(A);

    const g = new THREE.CylinderGeometry(r2, r1, D.length(), 7)
      .applyQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()),
      )
      .translate(A.x + D.x / 2, A.y + D.y / 2, A.z + D.z / 2);

    q.add(g, BR, 0, h, 0);
  };

  q.caja(1.5, 0.14, 3.2, 0, h, -0.2, BR);
  el(0.5, 0.58, 1.15, 0, 2.05, 0, -0.62);
  el(0.55, 0.6, 0.6, 0, 1.55, -0.72);
  pa(0.42, 0.24, [0, 2.55, 0.72], [0, 3.6, 1.3]);
  el(0.19, 0.22, 0.46, 0, 3.6, 1.6, 0.55);
  for (const s of [-0.09, 0.09]) {
    pa(0.05, 0.01, [s, 3.75, 1.3], [s, 3.98, 1.26]);
  }

  for (const s of [-1, 1]) {
    pa(0.24, 0.13, [s * 0.3, 1.5, -0.75], [s * 0.34, 0.8, -1]);
    pa(0.12, 0.09, [s * 0.34, 0.8, -1], [s * 0.34, 0.1, -0.7]);
    pa(0.17, 0.11, [s * 0.28, 2.3, 0.85], [s * 0.3, 2.05, 1.6]);
    pa(0.1, 0.08, [s * 0.3, 2.05, 1.6], [s * 0.3, 1.45, 1.5 + s * 0.1]);
  }

  pa(0.12, 0.2, [0, 1.7, -1.2], [0, 0.5, -1.6]);
  pa(0.3, 0.34, [0, 2.75, -0.12], [0, 3.6, -0.05]);
  el(0.2, 0.24, 0.21, 0, 3.95, 0);
  el(0.34, 0.09, 0.3, 0, 3.6, -0.05);
  for (const s of [-1, 1]) {
    pa(0.17, 0.12, [s * 0.3, 2.7, 0], [s * 0.58, 2.05, 0.45]);
    pa(0.11, 0.1, [s * 0.58, 2.05, 0.45], [s * 0.58, 1.4, 0.3]);
  }

  pa(0.11, 0.08, [-0.32, 3.5, 0], [-0.5, 3, 0.5]);
  pa(0.11, 0.08, [0.32, 3.5, 0], [0.55, 4.35, 0.2]);
  el(0.3, 0.08, 0.16, 0.56, 4.45, 0.2);
  q.caja(0.9, 0.06, 0.7, 0, h + 2.62, -0.15, '#28382f');
}

/** Dos arcos de columnas blancas detrás del jinete. */
function columnata() {
  for (const s of [-1, 1]) {
    const N = 7;
    const R = 14.5;
    const an = i => F0 + s * (0.98 + i * 0.245);
    const pt = (a, r = R) => [C0[0] + Math.sin(a) * r, C0[1] + Math.cos(a) * r];
    for (let i = 0; i < N; i++) {
      const a = an(i);
      const [x, z] = pt(a);
      const y = altura(x, z);
      const pc = Pz(x, z);
      pc.caja(0.62, 4.3, 0.62, x, y - 0.1, z, B, a);
      pc.caja(0.86, 0.3, 0.86, x, y - 0.05, z, '#dfe1dd', a);
      solido(
        [
          [-0.31, -0.31], [0.31, -0.31], [0.31, 0.31], [-0.31, 0.31],
        ].map(([u, w]) => [x + u, z + w]),
        y + 4.2,
      );
      if (i < N - 1) {
        for (let k = 0; k < 3; k++) {
          const m = an(i + (k + 0.5) / 3);
          const [X, Zz] = pt(m);
          pc.caja(
            (R * 0.245) / 3 + 0.12,
            0.75,
            0.8,
            X,
            Math.max(altura(X, Zz), y) + 4.2,
            Zz,
            k === 1 ? '#f7f6f2' : B,
            m,
          );
        }
      }
    }

    for (let i = 0; i < 3; i++) {
      const a = F0 + s * (0.52 + i * 0.13);
      const [x, z] = pt(a, 11.4);
      const y = altura(x, z);
      const pc = Pz(x, z);
      pc.caja(0.7, 0.5, 0.7, x, y - 0.1, z, B);
      pc.cil(0.045, 0.06, 7, x, y + 0.3, z, '#e9ecec', 7);
      pc.esf(0.09, x, y + 7.35, z, '#d9b64a', 1, 8);
      const r = 2.4;
      pc.caja(1.9, 0.62, 0.03, x + Math.cos(r) * 0.97, y + 6.55, z - Math.sin(r) * 0.97, '#f7f7f4', r);
      pc.caja(1.9, 0.62, 0.03, x + Math.cos(r) * 0.97, y + 5.93, z - Math.sin(r) * 0.97, '#d0342c', r);
      pc.caja(0.66, 0.62, 0.045, x + Math.cos(r) * 0.35, y + 6.55, z - Math.sin(r) * 0.35, '#24489a', r);
    }
  }
}

/** Gradas del borde poniente, jardineras con palmera, escaños y setos. */
function jardinerasYEscanos() {
  // gradas del borde poniente, jardineras con palmera, escaños y setos
  const banca = (x, z, r) => {
    const m = marco(Pz(x, z), x, z, r);
    const y = altura(x, z);
    for (const u of [-0.8, 0.8]) {
      m.caja(0.12, 0.44, 0.5, u, y, 0, B);
    }

    for (let i = 0; i < 4; i++) {
      m.caja(2, 0.05, 0.11, 0, y + 0.44, -0.17 + i * 0.13, MAD);
    }

    for (let i = 0; i < 3; i++) {
      m.caja(2, 0.11, 0.05, 0, y + 0.56 + i * 0.15, -0.27, MAD);
    }
  };

  for (let i = 0; i < 9; i++) {
    const a = F0 + PI - 1.25 + i * 0.31;
    const r = 18.2;
    banca(C0[0] + Math.sin(a) * r, C0[1] + Math.cos(a) * r, a + PI);
  }

  for (const [x, z] of [
    [431, 1379],
    [447.5, 1409],
    [458, 1421],
  ]) {
    const y = altura(x, z);
    const m = marco(Pz(x, z), x, z, F0);
    m.caja(4.4, 0.75, 3.2, 0, y - 0.2, 0, '#e6e6e0');
    m.caja(3.9, 0.1, 2.7, 0, y + 0.54, 0, '#5d8038');
    solido(
      [
        [-2.2, -1.6], [2.2, -1.6], [2.2, 1.6], [-2.2, 1.6],
      ].map(([a, b]) => [
        x + a * Math.cos(F0) + b * Math.sin(F0),
        z - a * Math.sin(F0) + b * Math.cos(F0),
      ]),
      y + 0.6,
    );
    VERDE.push([x, z, 'palma', 1.35]);
  }

  for (const [x, z, k, e] of [
    [418, 1367, 'palma', 1.3], [431, 1366, 'palma', 1.15], [446, 1366, 'palma', 1.2],
    [462, 1367, 'palma', 1.3], [476, 1370, 'palma', 1.1], [479, 1384, 'palma', 1.25],
    [478.5, 1402, 'palma', 1.2], [476, 1420, 'palma', 1.3], [470, 1433, 'palma', 1.1],
    [425, 1369, 'arb', .5], [440, 1365, 'arb', .42], [471, 1364.5, 'arb', .45], [480, 1393, 'arb', .5],
    [477, 1411, 'arb', .45], [474, 1427, 'arb', .5],
  ]) {
    VERDE.push([x, z, k, e]);
  }

  for (let i = 0; i < 26; i++) {
    const x = 480.6 - i * 0.11;
    const z = 1366 + i * 3;
    Pz(x, z).caja(0.7, 0.7, 2.9, x, altura(x, z) - 0.1, z, i % 5 ? '#4d6f35' : '#5d8038');
  }
}

/** Monumento ecuestre, columnata y banderas; el frente mira al mar. */
export function monumentoEcuestre() {
  const p = Pz(...C0);
  const Y = altura(...C0);
  jineteYPedestal(p, Y);
  for (let i = 0; i < 4; i++) {
    caj(0, 0, -(4.2 - i * 0.45), 4.2 - i * 0.45, -(4.8 - i * 0.45), 4.8 - i * 0.45, Y + 0.18 + i * 0.24);
  }

  caj(0, 0, -1.6, 1.6, -2.2, 2.2, Y + 3.58);
  columnata();
  jardinerasYEscanos();
}
