// Salvavidas, kayaks, tractor, laguna y glorieta.
import { v } from '../../ciudad/ajuste-avenida.js';
import { altura } from '../../ciudad/relieve.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { techo } from '../../nucleo/solidos.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { enVia } from '../paseo-cavancha/trazado.js';
import { B, bloque, G, P, palo, plancha, porZ, Q, TAB, TORRES, VIE2 } from './base.js';

const ROJ = '#7a3322';
const VIE = '#a58a68';
const LAG = v(5, [640, 688], [660, 680], [690, 712], [682, 745], [650, 778], [625, 770], [618, 730]);
const GLO = v(7, [345, 257])[0];

function baranda(q, a, b, c = ROJ, h = 1) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = Math.max(1, Math.round(l / 1.9));
  const p = t => [mezclar(a[0], b[0], t), mezclar(a[1], b[1], t), mezclar(a[2], b[2], t)];
  const s = (u, k) => [u[0], u[1] + k, u[2]];
  palo(q, s(a, h), s(b, h), 0.055, c);
  palo(q, s(a, 0.16), s(b, 0.16), 0.035, c);
  for (let i = 0; i <= n; i++) {
    palo(q, s(p(i / n), -0.2), s(p(i / n), h + 0.06), 0.06, c);
  }

  for (let i = 0; i < n; i++) {
    palo(q, s(p(i / n), 0.18), s(p((i + 1) / n), h - 0.05), 0.03, c, 5);
    palo(q, s(p(i / n), h - 0.05), s(p((i + 1) / n), 0.18), 0.03, c, 5);
  }
}

// torres de salvavidas: patas abiertas de madera gastada, plataforma, escalera y techo de zinc en alas
function torre(x, z, r) {
  const q = Q(x, z, r);
  const y = q.y - 0.3;
  const H = y + 3;
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      palo(q, [s * 1.95, y, e * 1.75], [s * 1.05, y + 6.1, e * 1], 0.11, e > 0 ? VIE : VIE2, 8);
    }
  }

  for (const s of [-1, 1]) {
    palo(q, [s * 1.9, y + 0.5, -1.6], [s * 1.45, H - 0.2, 1.35], 0.06, VIE2);
    palo(q, [s * 1.9, y + 0.5, 1.6], [s * 1.45, H - 0.2, -1.35], 0.06, VIE2);
  }

  for (let i = 0; i < 9; i++) {
    q.caja(0.4, 0.08, 3.3, -1.72 + i * 0.43, H, 0, i % 2 ? TAB : '#7b5d40');
  }

  for (const e of [-1.3, 1.3]) {
    q.caja(3.7, 0.16, 0.12, 0, H - 0.16, e, VIE2);
  }

  const y1 = H + 0.08;
  baranda(q, [-1.75, y1, 1.6], [1.75, y1, 1.6], VIE, 0.95);
  baranda(q, [-1.75, y1, -1.6], [1.75, y1, -1.6], VIE, 0.95);
  baranda(q, [-1.75, y1, -1.6], [-1.75, y1, 1.6], VIE, 0.95);
  baranda(q, [1.75, y1, 0.3], [1.75, y1, 1.6], VIE, 0.95);
  for (const e of [-1.45, 0.1]) {
    palo(q, [1.8, y1, e], [5.4, y + 0.3, e], 0.08, VIE2);
    palo(q, [1.8, y1 + 0.95, e], [5.4, y + 1.2, e], 0.05, VIE);
    for (const t of [0.33, 0.66, 1]) {
      palo(
        q,
        [1.8 + 3.6 * t, mezclar(y1, y + 0.3, t), e],
        [1.8 + 3.6 * t, mezclar(y1 + 0.95, y + 1.2, t), e],
        0.05,
        VIE,
      );
    }
  }

  for (let i = 1; i < 10; i++) {
    q.caja(0.34, 0.06, 1.5, 1.8 + i * 0.36, mezclar(y1, y + 0.3, i / 10) - 0.02, -0.68, TAB);
  }

  // alas del techo: suben hacia afuera, en zinc acanalado
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const a = -2 + i / 3;
      const b = a + 1 / 3;
      plancha(
        q,
        [
          [s * 0.12, y + 5.35, a],
          [s * 2.75, y + 6.35, a],
          [s * 2.75, y + 6.35, b],
          [s * 0.12, y + 5.35, b],
        ],
        i % 2 ? '#8e9394' : '#74797b',
      );
    }

    for (const e of [-2, 0, 2]) {
      palo(q, [s * 0.05, y + 5.28, e], [s * 2.8, y + 6.28, e], 0.06, VIE2);
    }
  }

  for (const e of [-1, 1]) {
    palo(q, [e * 0.5, y + 5.2, e * 0.6], [-e * 0.25, y + 7.9, -e * 0.2], 0.07, VIE);
  }

  palo(q, [0, y + 6.6, 0], [0, y + 9.4, 0], 0.035, '#d9d9d4');
  q.caja(0.95, 0.6, 0.03, 0.5, y + 8.7, 0, '#c8281f');
  q.caja(1.3, 0.9, 0.05, -0.4, y + 1.7, 1.66, B);
  q.caja(1.1, 0.12, 0.06, -0.4, y + 2.25, 1.67, '#c8281f');
  q.caja(0.8, 0.08, 0.06, -0.4, y + 2, 1.67, '#2f6fa8');
  bloque(q, 1.9, 1.75, H + 0.08);
}

// postes altos con dos focos solares, sobre la arena
function luz(x, z, r) {
  const q = Q(x, z, r);
  q.cil(0.32, 0.36, 0.5, 0, q.y - 0.25, 0, '#cfccc3', 10);
  q.cil(0.075, 0.12, 8.4, 0, q.y, 0, '#e9eae8', 8);
  for (const s of [-1, 1]) {
    palo(q, [0, q.y + 8.2, 0], [s * 1.25, q.y + 8.55, 0], 0.04, '#e9eae8');
    q.add(new THREE.BoxGeometry(1.15, 0.07, 0.5).rotateZ(s * 0.22), '#2f3a44', s * 1.35, q.y + 8.68, 0);
    q.add(new THREE.BoxGeometry(0.8, 0.05, 0.26).rotateZ(s * 0.22), '#f3efda', s * 1.35, q.y + 8.6, 0);
  }
}

/** Torres de salvavidas. */
export function torresDeSalvavidas() {
  for (const [z, d, r] of TORRES) {
    const [x, w] = porZ(z, d);
    torre(x, w, r);
  }
}

/** Postes altos con dos focos solares, sobre la arena. */
export function postesDeLuz() {
  for (let i = 0; i < 11; i++) {
    const [x, z] = porZ(1500 + i * 66, 45);
    if (!enVia(x, z, 1) && techo(x, z) < altura(x, z) + 0.5) {
      luz(x, z, azar(i) * 0.6 - 0.3);
    }
  }
}

/** Basureros verdes, letrero de quitasoles, malla de vóleibol y arcos. */
export function basurerosYArcos() {
  for (let i = 0; i < 14; i++) {
    const [x, z] = porZ(1490 + i * 52, 38 + (i % 3) * 3);
    if (enVia(x, z, 1)) {
      continue;
    }

    const q = Q(x, z);
    q.cil(0.3, 0.26, 0.95, 0, q.y, 0, '#1f4a37', 12);
    q.cil(0.33, 0.33, 0.08, 0, q.y + 0.95, 0, '#16382a', 12);
  }

  for (const [zz, d] of [
    [1735, 36],
    [1965, 38],
  ]) {
    const [x, z] = porZ(zz, d);
    const q = Q(x, z, 0.15);
    const y = q.y;
    for (const s of [-1, 1]) {
      q.cil(0.07, 0.07, 2.7, s * 4.6, y - 0.2, 0, B, 8);
      q.cil(0.3, 0.36, 0.3, s * 4.6, y - 0.1, 0, '#2b2e30', 10);
    }

    for (const h of [1.5, 2.4]) {
      q.caja(9.2, 0.06, 0.03, 0, y + h, 0, B);
    }

    for (let i = 1; i < 26; i++) {
      q.caja(0.016, 0.9, 0.016, -4.6 + i * 0.354, y + 1.5, 0, '#e2dfd4');
    }

    for (let i = 1; i < 5; i++) {
      q.caja(9.2, 0.016, 0.016, 0, y + 1.5 + i * 0.18, 0, '#e2dfd4');
    }

    q.add(new THREE.SphereGeometry(0.13, 12, 9), '#f2d24a', 2.2, y + 0.13, 1.9);
  }
}

/** Tractor que limpia la arena, con su rastrillo verde. */
export function tractor() {
  const [x, z] = porZ(1600, 38);
  const q = Q(x, z, 2.5);
  const y = q.y;

  const rueda = (u, w, R, a) => {
    q.add(new THREE.CylinderGeometry(R, R, a, 20).rotateZ(PI / 2), '#1b1c1e', u, y + R, w);
    q.add(
      new THREE.CylinderGeometry(R * 0.56, R * 0.56, a + 0.04, 16).rotateZ(PI / 2),
      '#e8e6de',
      u,
      y + R,
      w,
    );
    q.add(new THREE.CylinderGeometry(R * 0.2, R * 0.2, a + 0.1, 10).rotateZ(PI / 2), '#8d8f90', u, y + R, w);
    for (let i = 0; i < 14; i++) {
      const t = (i * PI) / 7;
      q.add(
        new THREE.BoxGeometry(a + 0.02, 0.09, 0.16).rotateX(-t),
        '#26282a',
        u,
        y + R + Math.sin(t) * R,
        w + Math.cos(t) * R,
      );
    }
  };

  for (const s of [-1, 1]) {
    rueda(s * 0.95, -0.9, 0.86, 0.5);
    rueda(s * 0.85, 1.75, 0.62, 0.38);
  }

  q.caja(0.85, 0.55, 3.4, 0, y + 0.75, 0.5, '#2b2e31');
  q.caja(0.92, 0.75, 1.75, 0, y + 1.15, 1.5, '#2559a8');
  q.add(
    new THREE.CylinderGeometry(0.46, 0.46, 1.75, 14, 1, false, -PI / 2, PI).rotateX(-PI / 2).scale(1, 0.5, 1),
    '#2f68bb',
    0,
    y + 1.9,
    1.5,
  );
  q.caja(0.7, 0.55, 0.06, 0, y + 1.2, 2.4, '#1c1e20');
  for (const s of [-0.28, 0.28]) {
    q.caja(0.16, 0.14, 0.05, s, y + 1.72, 2.4, '#fdf3cf');
  }

  for (const s of [-1, 1]) {
    q.caja(0.5, 0.1, 1.2, s * 0.93, y + 1.78, -0.9, '#2559a8');
    for (const w of [-1.35, 0.35]) {
      q.caja(0.07, 1.4, 0.07, s * 0.66, y + 1.5, w, '#22252a');
    }

    q.caja(0.03, 0.85, 1.5, s * 0.68, y + 1.9, -0.5, '#9fc3cf');
  }

  q.caja(1.3, 0.85, 0.03, 0, y + 1.9, 0.37, '#9fc3cf');
  q.caja(1.5, 0.12, 2, 0, y + 2.85, -0.5, '#2559a8');
  q.caja(0.6, 0.5, 0.55, 0, y + 1.4, -0.8, '#2b2b2e');
  q.cil(0.045, 0.045, 1.1, 0.5, y + 1.8, 1.1, '#2b2e30', 7);
  q.caja(2.1, 0.75, 1.5, 0, y + 0.45, -3.1, '#6fae3a');
  q.caja(2.2, 0.1, 1.7, 0, y + 1.25, -3.1, '#8cc64f');
  for (const s of [-1.12, 1.12]) {
    q.caja(0.08, 1.25, 1.9, s, y + 0.25, -3.1, '#4f8a2b');
  }

  q.caja(0.16, 0.14, 1.3, 0, y + 0.7, -1.9, '#3a3d40');
  for (let i = 0; i < 9; i++) {
    q.caja(0.04, 0.45, 0.04, -1 + i * 0.25, y, -4.05, '#6a6d6f');
  }

  bloque(q, 1.2, 2.4, y + 2.6);
}

/** Arriendo de kayaks, inflables, carpas y arco blanco, frente a las letras. */
export function arriendoDeKayaks() {
  const kayak = (x, z, r, c) => {
    const q = Q(x, z, r);
    q.add(new THREE.SphereGeometry(1, 14, 8).scale(0.36, 0.17, 1.5), c, 0, q.y + 0.17, 0);
    q.add(new THREE.SphereGeometry(1, 12, 6).scale(0.2, 0.06, 0.42), '#26282b', 0, q.y + 0.31, -0.1);
  };

  const K = ['#e8c21f', '#d9402f', '#3aa35a', '#2f7fc0', '#ef8a2a'];
  for (let i = 0; i < 12; i++) {
    const [x, z] = porZ(1772 + i * 1.15, 40 + (i % 2) * 0.5);
    kayak(x, z, 1.1 + azar(i) * 0.2, K[i % 5]);
  }

  const arco = porZ(1795, 41);
  const a = Q(...arco, PI / 2 + 0.25);
  a.add(
    new THREE.TorusGeometry(2.1, 0.5, 12, 28, PI * 1.24).rotateZ(-PI * 0.12),
    '#f6f6f2',
    0,
    a.y + 1.35,
    0,
  );
  for (let i = 0; i < 6; i++) {
    const t = PI * (0.08 + i * 0.168);
    a.add(
      new THREE.BoxGeometry(0.6, 0.28, 1.04).rotateZ(t - PI / 2),
      ['#d9402f', '#2f7fc0'][i % 2],
      Math.cos(t) * 2.1,
      a.y + 1.35 + Math.sin(t) * 2.1,
      0,
    );
  }

  const carpa = (x, z, c, c2) => {
    const q = Q(x, z, 0.3);
    const y = q.y;
    for (const s of [-2, 2]) {
      for (const e of [-2, 2]) {
        palo(q, [s * 1.12, y - 0.1, e * 1.12], [s, y + 2.3, e], 0.05, '#d7d7d2');
      }
    }

    const N = 8;

    const F = (a, b) => {
      const u = (a / N) * 2 - 1;
      const w = (b / N) * 2 - 1;
      const k = Math.max(Math.abs(u), Math.abs(w));
      return [u * 2.35, y + 2.15 + 1.75 * Math.pow(1 - k, 1.7) + 0.28 * u * u * w * w, w * 2.35];
    };

    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        plancha(q, [F(i, j), F(i, j + 1), F(i + 1, j + 1), F(i + 1, j)], (i + j) % 7 === 3 ? c2 : c);
      }
    }
  };

  let u = porZ(1812, 42);
  carpa(u[0], u[1], '#f4f3ee', '#e4e2da');
  u = porZ(1819, 43);
  carpa(u[0], u[1], '#efcf2f', '#e3bf1f');
  u = porZ(1764, 43);
  carpa(u[0], u[1], '#e0662f', '#cf5522');
  for (const [z, d, c] of [
    [1808, 38, '#f4f3ee'],
    [1824, 38, '#efcf2f'],
    [1760, 39, '#d9402f'],
  ]) {
    const q = Q(...porZ(z, d), 0.4);
    const S = new THREE.Shape();
    S.moveTo(0, 0);
    S.lineTo(0.12, 3.1);
    S.quadraticCurveTo(0.9, 3, 0.85, 1.9);
    S.quadraticCurveTo(0.8, 0.8, 0.35, 0);
    q.cil(0.03, 0.045, 4, 0, q.y - 0.1, 0, '#e2e2dd', 6);
    q.add(new THREE.ExtrudeGeometry(S, { depth: 0.03, bevelEnabled: false }), c, 0.03, q.y + 0.85, 0);
  }

  // banano y cama elástica flotante, varados en la orilla sobre las algas
  {
    const q = Q(...porZ(1838, 9), 0.5);
    const y = q.y;
    for (const s of [-0.62, 0.62]) {
      q.add(
        new THREE.CapsuleGeometry(0.36, 3.6, 6, 12).rotateX(PI / 2),
        s > 0 ? '#f0b428' : '#2f8fd0',
        s,
        y + 0.36,
        0,
      );
    }

    q.add(new THREE.CapsuleGeometry(0.42, 3.7, 6, 12).rotateX(PI / 2), '#f0b428', 0, y + 0.82, 0.1);
    for (let i = 0; i < 4; i++) {
      q.add(new THREE.TorusGeometry(0.43, 0.035, 5, 16), '#2f5fb0', 0, y + 0.82, -1.3 + i * 0.9);
    }
  }

  {
    const [x, z] = porZ(1848, 10);
    const q = Q(x, z);
    const y = q.y;
    const C = ['#3aa35a', '#ef7a2a', '#23408f', '#2f9ad8', '#f0c02f', '#e2502f'];
    for (let i = 0; i < 12; i++) {
      const g = new THREE.TorusGeometry(2.3, 0.58, 10, 5, PI / 6).rotateX(-PI / 2).rotateY((i * PI) / 6);
      q.add(g, C[i % 6], 0, y + 0.56, 0);
    }

    q.cil(1.8, 1.8, 0.06, 0, y + 0.72, 0, '#2a3f6a', 24);
    bloque(q, 2, 2, y + 0.8);
  }
}

/** Orilla: algas secas y botadas por la marea. */
export function algas() {
  for (let i = 0; i < (LIVIANO ? 60 : 220); i++) {
    const z = i % 3 ? mezclar(1815, 1880, azar(i * 1.3)) : mezclar(1480, 2230, azar(i * 1.3));
    const [x, w] = porZ(z, 5.5 + azar(i * 2.1) * 5);
    const r = 0.25 + azar(i) * 0.7;
    P(x, w).add(
      new THREE.SphereGeometry(r, 7, 4).scale(1.4, 0.1, 0.7).rotateY(azar(i + 0.4) * 6),
      ['#3b2c1e', '#4a3824', '#2f2519'][i % 3],
      x,
      altura(x, w) + 0.03,
      w,
    );
  }
}

/** Laguna: cerro de piedra con camellos, baranda de troncos y orilla de arena. */
export function lagunaDeCamellos() {
  const cx = LAG.reduce((a, b) => a + b[0], 0) / LAG.length;
  const cz = LAG.reduce((a, b) => a + b[1], 0) / LAG.length;
  const q = Q(cx, cz);
  const y = q.y;
  const PIE = ['#8b8f8a', '#777c78', '#9ba09a', '#6a6f6d', '#a7a69b'];

  const cerro = (u, w, R, H, n, k0) => {
    for (let i = 0; i < n; i++) {
      const h = Math.pow(azar(i * 1.7 + k0), 1.25);
      const t = i * 2.399 + k0;
      const e = (1 - h * 0.86) * R;
      const a = 0.55 + azar(i * 3.1 + k0) * 0.65;
      q.add(
        new THREE.BoxGeometry(1.7 * a, 0.8 * a, 1.25 * a)
          .rotateZ((azar(i + k0) - 0.5) * 0.5)
          .rotateY(t + azar(i) * 0.8),
        PIE[i % 5],
        u + Math.cos(t) * e * 1.25,
        y + h * H,
        w + Math.sin(t) * e,
      );
    }

    for (let i = 0; i < 6; i++) {
      q.add(
        new THREE.DodecahedronGeometry(R * (0.92 - i * 0.13), 0).scale(1.2, 0.5, 0.95).rotateY(i),
        PIE[(i + 1) % 5],
        u,
        y + (i * H) / 6.4,
        w,
      );
    }
  };

  cerro(-2.4, -1.8, 2.5, 3.2, 80, 1);
  cerro(2.4, 2.1, 2.7, 3.9, 90, 5);
  cerro(0, 0, 1.9, 1.7, 40, 9);
  const S = new THREE.Shape();
  S.moveTo(-1.02, 0);
  for (const [a, b] of [
    [-1.06, .62], [-1.12, 1.05], [-1.2, .8], [-1.26, .84], [-1.18, 1.35], [-.95, 1.62], [-.62, 1.66],
  ]) {
    S.lineTo(a, b);
  }

  S.quadraticCurveTo(-0.45, 2.28, -0.18, 1.74);
  S.quadraticCurveTo(0.1, 2.24, 0.36, 1.62);
  S.quadraticCurveTo(0.62, 1.18, 0.92, 1.42);
  S.quadraticCurveTo(1.06, 1.7, 1.06, 2.1);
  S.quadraticCurveTo(1.12, 2.36, 1.36, 2.3);
  S.lineTo(1.72, 2.12);
  S.lineTo(1.7, 1.98);
  S.lineTo(1.34, 1.98);
  S.quadraticCurveTo(1.38, 1.3, 1.02, 1.02);
  for (const [a, b] of [
    [.72, .86], [.66, 0], [.5, 0], [.5, .86], [.36, .9], [.32, 0], [.18, 0], [.14, .88], [-.6, .92],
    [-.66, .5], [-.62, 0], [-.78, 0], [-.84, .55], [-.92, 0],
  ]) {
    S.lineTo(a, b);
  }

  const cam = (u, w, h, e, r) => {
    q.add(
      new THREE.ExtrudeGeometry(S, { depth: 0.14, bevelEnabled: false }).scale(e, e, 1).rotateY(r),
      '#e3b98a',
      u,
      y + h,
      w,
    );
    q.add(
      new THREE.SphereGeometry(0.4 * e, 10, 6).scale(1, 0.42, 0.4).rotateY(r),
      '#5f9a4a',
      u - 0.1 * e,
      y + h + 1.93 * e,
      w,
    );
  };

  cam(-2.4, -1.8, 3.45, 0.95, 0.5);
  cam(2.4, 2.1, 4.15, 1.25, 0.5);

  const L = new THREE.CatmullRomCurve3(
    LAG.map(([a, b]) => new THREE.Vector3(a + (a - cx) * 0.22, 0, b + (b - cz) * 0.22)),
    true,
  ).getPoints(30);

  for (let i = 0; i < 30; i++) {
    const a = L[i];
    const b = L[i + 1];
    if (enVia(a.x, a.z, 0.6) || enVia(b.x, b.z, 0.6)) {
      continue;
    }

    const o = Q(cx, cz);
    for (const h of [0.45, 0.85, 1.15]) {
      palo(
        o,
        [a.x - cx, altura(a.x, a.z) + h, a.z - cz],
        [b.x - cx, altura(b.x, b.z) + h, b.z - cz],
        0.055,
        ROJ,
      );
    }

    palo(
      o,
      [a.x - cx, altura(a.x, a.z) - 0.2, a.z - cz],
      [a.x - cx, altura(a.x, a.z) + 1.25, a.z - cz],
      0.08,
      '#5d2618',
    );
  }
}

/** Glorieta de madera con techo rojizo de ocho aguas y linterna. */
export function glorieta() {
  const q = Q(...GLO);

  const y = Math.max(
    ...Array.from({ length: 8 }, (_, i) =>
      altura(GLO[0] + Math.cos((i * PI) / 4) * 4, GLO[1] + Math.sin((i * PI) / 4) * 4),
    ),
  );

  const o = (r, i) => [Math.cos((i * PI) / 4 + PI / 8) * r, Math.sin((i * PI) / 4 + PI / 8) * r];
  q.cil(5.2, 5.3, 1, 0, y - 0.86, 0, '#8b7355', 8);
  for (let i = -6; i <= 6; i++) {
    const w = Math.sqrt(Math.max(0, 25 - (i * 0.75) ** 2)) * 1.9;
    q.caja(w, 0.05, 0.7, 0, y + 0.13, i * 0.75, i % 2 ? '#a5835c' : '#957450');
  }

  const D = '#4a2015';
  for (let i = 0; i < 8; i++) {
    const [a, b] = o(4, i);
    const [c, d] = o(4, i + 1);
    const e = o(5.9, i);
    const f = o(5.9, i + 1);
    const g = o(1.15, i);
    const h = o(1.15, i + 1);
    q.cil(0.13, 0.15, 3.1, a, y + 0.1, b, D, 8);
    palo(q, [a, y + 3.1, b], [c, y + 3.1, d], 0.09, D);
    palo(q, [a, y + 2.4, b], [mezclar(a, c, 0.22), y + 3.05, mezclar(b, d, 0.22)], 0.05, D);
    for (let k = 0; k < 7; k++) {
      const m = (p, r) => [mezclar(p[0], r[0], k / 7), mezclar(p[1], r[1], k / 7)];
      const m2 = (p, r) => [mezclar(p[0], r[0], (k + 1) / 7), mezclar(p[1], r[1], (k + 1) / 7)];
      const A = m(e, g);
      const B2 = m(f, h);
      const C = m2(f, h);
      const E = m2(e, g);
      const h0 = y + 2.95 + k * 0.27;
      const h1 = h0 + 0.27;
      plancha(
        q,
        [
          [A[0], h0 + 0.05, A[1]],
          [B2[0], h0 + 0.05, B2[1]],
          [C[0], h1, C[1]],
          [E[0], h1, E[1]],
        ],
        k % 2 ? '#a3482c' : '#8f3c24',
      );
    }

    palo(q, [e[0], y + 2.95, e[1]], [f[0], y + 2.95, f[1]], 0.08, D);
    palo(q, [e[0], y + 3, e[1]], [g[0], y + 4.86, g[1]], 0.07, '#7a3320');
    const p1 = o(0.95, i);
    const r0 = o(1.6, i);
    const r1 = o(1.6, i + 1);
    palo(q, [p1[0], y + 4.7, p1[1]], [p1[0], y + 5.45, p1[1]], 0.05, D);
    plancha(
      q,
      [
        [r0[0], y + 5.4, r0[1]],
        [r1[0], y + 5.4, r1[1]],
        [0, y + 6.25, 0],
        [0, y + 6.25, 0],
      ],
      '#97401f',
    );
    if (i % 2 && i !== 3) {
      const m = o(3.6, i + 0.5);
      const n = marco(P(q.x, q.z), q.x + m[0], q.z + m[1], -((i * PI) / 4 + PI / 4) - PI / 2);
      for (const s of [-0.8, 0.8]) {
        n.caja(0.1, 0.45, 0.5, s, y + 0.15, 0, G);
      }

      n.caja(2, 0.08, 0.52, 0, y + 0.58, 0, '#8a4326');
      n.caja(2, 0.42, 0.07, 0, y + 0.74, -0.27, '#8a4326');
    }
  }
}
