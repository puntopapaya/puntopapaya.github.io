// Plaza de la pileta, frente a Obispo Labbé.
import { v } from '../../ciudad/ajuste-avenida.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { enVia } from '../paseo-cavancha/trazado.js';
import { B, base, caj, en, G, MAD, MAO, mata, Q, VE } from './base.js';

function banca(x, z, r, k = MAD) {
  if (enVia(x, z)) {
    return;
  }

  const q = Q(x, z, r);
  for (const u of [-0.8, 0.8]) {
    q.caja(0.1, 0.44, 0.5, u, q.y, 0, G);
  }

  for (let i = 0; i < 4; i++) {
    q.caja(2, 0.05, 0.11, 0, q.y + 0.44, -0.17 + i * 0.13, k);
  }

  for (let i = 0; i < 3; i++) {
    q.caja(2, 0.11, 0.05, 0, q.y + 0.56 + i * 0.15, -0.27, k);
  }
}

/** Glorieta blanca con zócalo pintado. */
export function glorietaBlanca() {
  // glorieta blanca con zócalo pintado
  const q = Q(...GLORIETA, 1.88);
  const y = base(q, -3.4, 3.4, -3.4, 3.4);
  const o = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  q.cil(3.5, 3.6, 1.4, 0, y - 0.5, 0, B, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    const [u, w] = o(3.2, a);
    const [m, n] = o(3.35, a + PI / 8);
    q.caja(0.2, 2.9, 0.2, u, y + 0.9, w, B);
    if (i !== 1) {
      q.caja(2.3, 0.08, 0.08, m * 0.88, y + 1.8, n * 0.88, B, -a - PI / 8 + PI / 2);
      for (let k = 0; k < 6; k++) {
        const f = -1 + k * 0.4;
        const b = a + PI / 8;
        q.caja(
          0.05,
          0.85,
          0.05,
          Math.cos(b) * 2.95 - Math.sin(b) * f,
          y + 0.95,
          Math.sin(b) * 2.95 + Math.cos(b) * f,
          B,
        );
      }

      mata(q, m, y + 0.35, n, ['#e2483d', '#f0c23c', '#c05aa0', '#2f8fc8'][i % 4], 0.22);
    }
  }

  q.add(new THREE.ConeGeometry(4.3, 1.7, 8).rotateY(PI / 8), B, 0, y + 4.6, 0);
  q.cil(4.25, 4.25, 0.25, 0, y + 3.65, 0, '#e4e0d6', 8);
  q.cil(0.08, 0.12, 0.9, 0, y + 5.4, 0, B, 6);
  for (let i = 0; i < 4; i++) {
    const b = PI / 4 + PI / 8;
    q.caja(
      1.8,
      0.22,
      0.4,
      Math.cos(b) * (3.6 + i * 0.38),
      y + 0.7 - (i + 1) * 0.22 + 0.0,
      Math.sin(b) * (3.6 + i * 0.38),
      '#d8d4ca',
      PI / 2 - b,
    );
  }

  solido(
    Array.from({ length: 8 }, (_, i) => en(q, ...o(3.4, (i * PI) / 4))),
    y + 0.9,
  );
  q.cil(0.04, 0.05, 3.4, 0, y + 6.2, 0, '#c9ccca', 6);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8;
    const k = -a + PI / 2;
    if (i % 2) {
      q.caja(
        2,
        0.75,
        0.06,
        Math.cos(a) * 3.3,
        y + 2.95,
        Math.sin(a) * 3.3,
        i % 4 === 1 ? '#2f7fc0' : '#4f9a52',
        k,
      );
    }

    if (i !== 1) {
      for (const s of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          q.add(
            new THREE.BoxGeometry(0.04, 1.05, 0.04)
              .rotateZ(s * 0.75)
              .translate(-0.9 + j * 0.45, 0, 0)
              .rotateY(k),
            B,
            Math.cos(a) * 3.08,
            y + 1.4,
            Math.sin(a) * 3.08,
          );
        }
      }
    }
  }
}

const C = '#e8b9b0';

/** Pileta de la plaza. */
function piletaDeLaPlaza() {
  const S = v(0, [480, 268])[0];
  const q = Q(...S);
  const y = q.y;
  q.cil(3.6, 3.8, 0.75, 0, y - 0.1, 0, '#ddd6c6', 28);
  q.cil(3.3, 3.3, 0.1, 0, y + 0.6, 0, '#7fc6d6', 28);
  for (const [r, h, e] of [
    [0.5, 1.7, 0.5],
    [0.3, 1.1, 2.3],
  ]) {
    q.cil(r * 0.7, r, h, 0, y + e, 0, VE, 12);
  }

  q.cil(1.7, 0.5, 0.4, 0, y + 2, 0, '#4d8f5e', 20);
  q.cil(1, 0.3, 0.32, 0, y + 3.3, 0, '#4d8f5e', 18);
  q.add(new THREE.SphereGeometry(0.32, 10, 8).scale(0.8, 0.9, 1.5), '#2d3230', 0, y + 4, 0);
  for (const s of [-1, 1]) {
    q.add(new THREE.BoxGeometry(1.1, 0.06, 0.5).rotateZ(s * 0.45), '#2d3230', s * 0.6, y + 4.25, 0);
  }

  q.add(new THREE.SphereGeometry(0.13, 8, 7), '#c9b7a4', 0, y + 4.25, 0.5);
  solido(
    Array.from({ length: 12 }, (_, i) => [
      S[0] + Math.cos((i * PI) / 6) * 3.7,
      S[1] + Math.sin((i * PI) / 6) * 3.7,
    ]),
    y + 0.7,
  );
  caj(q, -0.6, 0.6, -0.6, 0.6, y + 3.6);
  for (const [u, w, r] of [
    [4.6, 1.5, 0.4],
    [5, 0, 2],
    [-4.7, -1.4, 3.8],
  ]) {
    q.add(new THREE.SphereGeometry(0.32, 9, 7).scale(0.8, 0.8, 1.35).rotateY(r), '#fbfaf5', u, y + 0.75, w);
    q.cil(0.07, 0.09, 0.6, u + Math.sin(r) * 0.35, y + 0.85, w + Math.cos(r) * 0.35, '#fbfaf5', 6);
    q.add(
      new THREE.SphereGeometry(0.12, 7, 6),
      '#fbfaf5',
      u + Math.sin(r) * 0.4,
      y + 1.5,
      w + Math.cos(r) * 0.4,
    );
    q.caja(0.07, 0.06, 0.2, u + Math.sin(r) * 0.58, y + 1.44, w + Math.cos(r) * 0.58, '#e8902c', r);
  }
}

/** Columna rosada con estatua dorada. */
function columnaRosada() {
  const O = '#d9a92e';
  const [a] = v(0, [435, 205]);
  const d = Q(...a);
  const yd = d.y;
  for (let i = 0; i < 4; i++) {
    d.caja(4.4 - i * 0.8, 0.3, 4.4 - i * 0.8, 0, yd - 0.1 + i * 0.3, 0, i % 2 ? '#eadfc8' : '#a5402f');
  }

  d.cil(0.5, 0.62, 5.4, 0, yd + 1.1, 0, C, 16);
  d.cil(0.8, 0.55, 0.4, 0, yd + 6.5, 0, '#f0e6d2', 16);
  d.cil(0.22, 0.42, 1.3, 0, yd + 6.9, 0, O, 10);
  d.add(new THREE.SphereGeometry(0.34, 10, 8).scale(1, 1.1, 0.8), O, 0, yd + 8.3, 0);
  d.add(new THREE.SphereGeometry(0.2, 9, 8), O, 0, yd + 8.95, 0);
  d.add(new THREE.CylinderGeometry(0.08, 0.1, 1, 7).rotateZ(-0.5), O, 0.5, yd + 8.95, 0);
  d.add(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 7).rotateZ(0.7), O, -0.45, yd + 8.2, 0);
  caj(d, -2.2, 2.2, -2.2, 2.2, yd + 0.2);
  caj(d, -1.4, 1.4, -1.4, 1.4, yd + 0.8);
  caj(d, -0.6, 0.6, -0.6, 0.6, yd + 7);
  for (let i = 0; i < 3; i++) {
    const t = 2.2 + i * 0.5;
    const m = Q(a[0] + Math.cos(t) * 5.6, a[1] + Math.sin(t) * 5.6, PI / 2 - t + PI);
    m.caja(1.1, 1.2, 0.4, 0, m.y - 0.1, 0, '#8b877e');
    m.caja(0.8, 0.6, 0.04, 0, m.y + 0.35, 0.22, '#4a4438');
    caj(m, -0.55, 0.55, -0.2, 0.2, m.y + 1.1);
  }
}

/** Pérgolas con buganvilia. */
function pergolas() {
  for (const [i, t] of [
    [1, 0.2],
    [2, 1.1],
  ]) {
    const [[x, z]] = [v(0, i === 1 ? [445, 300] : [520, 335])[0]];
    const m = Q(x, z, t);
    const ym = m.y;
    for (const u of [-3.2, 0, 3.2]) {
      for (const w of [-1.5, 1.5]) {
        m.cil(0.2, 0.24, 2.7, u, ym - 0.1, w, C, 10);
        m.caja(0.55, 0.25, 0.55, u, ym - 0.1, w, '#f0e6d2');
        const e = en(m, u, w);
        solido(
          [
            [-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22],
          ].map(k => [e[0] + k[0], e[1] + k[1]]),
          ym + 2.6,
        );
      }
    }

    for (const w of [-1.5, 1.5]) {
      m.caja(7.6, 0.2, 0.2, 0, ym + 2.6, w, MAO);
    }

    for (let k = 0; k < 9; k++) {
      m.caja(0.12, 0.16, 4, -3.5 + k * 0.875, ym + 2.8, 0, MAO);
    }

    for (let k = 0; k < 26; k++) {
      mata(
        m,
        (azar(k + i) - 0.5) * 7.4,
        ym + 3.05 + azar(k) * 0.2,
        (azar(k + 0.5 + i) - 0.5) * 3.6,
        ['#c2307a', '#d8408c', '#4d7433'][k % 3],
        0.42,
      );
    }

    const e = en(m, 0, -1);
    banca(...e, t, '#2f7a45');
  }
}

/** Pilones de la entrada: blancos con cantos rojos y llama. */
function pilonesDeEntrada() {
  for (const p of PILONES) {
    const m = Q(...p, 0.85);
    const ym = m.y;
    m.caja(1.7, 0.5, 1.7, 0, ym - 0.15, 0, '#d8a9a0');
    m.add(new THREE.CylinderGeometry(0.72, 1, 4.6, 4).rotateY(PI / 4), '#f7efe9', 0, ym + 2.6, 0);
    for (let i = 0; i < 4; i++) {
      const f = (i * PI) / 2;
      for (const s of [-1, 1]) {
        m.add(
          new THREE.BoxGeometry(0.09, 3.4, 0.05)
            .rotateZ(-s * 0.05)
            .translate(s * 0.36, 0, 0.63)
            .rotateY(f),
          '#c03a34',
          0,
          ym + 2.5,
          0,
        );
      }

      for (const h of [0.85, 4.1]) {
        m.add(
          new THREE.BoxGeometry(0.78, 0.09, 0.05).translate(0, 0, h < 2 ? 0.69 : 0.59).rotateY(f),
          '#c03a34',
          0,
          ym + h,
          0,
        );
      }
    }

    m.caja(1.35, 0.25, 1.35, 0, ym + 4.9, 0, '#c03a34');
    m.add(new THREE.CylinderGeometry(1.15, 0.75, 0.6, 4).rotateY(PI / 4), '#f7efe9', 0, ym + 5.45, 0);
    m.cil(0.6, 0.3, 0.6, 0, ym + 5.75, 0, '#3f7d5f', 12);
    m.add(new THREE.ConeGeometry(0.42, 1.2, 8), '#d9a92e', 0, ym + 6.9, 0);
    caj(m, -0.8, 0.8, -0.8, 0.8, ym + 5.7);
  }
}

/** Plaza de la pileta, frente a Obispo Labbé. */
export function plazaDeLaPileta() {
  piletaDeLaPlaza();
  columnaRosada();
  pergolas();
  pilonesDeEntrada();
}

const GLORIETA = [312.5, 1299.4];
const PILONES = [v(0, [560, 262])[0], v(0, [592, 300])[0]];
