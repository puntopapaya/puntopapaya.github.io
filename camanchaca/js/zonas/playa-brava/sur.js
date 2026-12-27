// Tramo sur: pileta, refugio, palmas y roqueríos.
import { calleCerca, cebraCerca } from '../../ciudad/calles.js';
import { altura } from '../../ciudad/relieve.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { B, G, P, Q } from './base.js';
import {
  AREAS,
  orillaArena,
  sendaExterior,
  sendaMedia,
  sendaPlaya,
  JUEG,
  punto,
  libre,
  LILA,
  PILA,
  REV,
  S0,
  S1,
  VERDEP,
} from './trazado.js';

const MAD = '#8a5535';

function banca(s, d, g = 0) {
  const q = Q(s, d, g);
  for (const u of [-0.75, 0.75]) {
    q.caja(0.1, 0.42, 0.5, u, q.y, 0, G);
  }

  q.caja(1.9, 0.07, 0.5, 0, q.y + 0.42, 0, MAD);
  q.caja(1.9, 0.4, 0.07, 0, q.y + 0.55, -0.26, MAD);
}

function farol(s, d) {
  const q = Q(s, d);
  q.cil(0.06, 0.1, 5.2, 0, q.y, 0, '#eef0ef', 7);
  q.cil(0.42, 0.16, 0.34, 0, q.y + 5.1, 0, '#f3efe0', 10);
  q.cil(0.44, 0.44, 0.07, 0, q.y + 5.44, 0, '#d7d9d8', 10);
}

function torreLuz(s, d, h = 13) {
  const q = Q(s, d);
  q.cil(0.09, 0.17, h, 0, q.y - 0.3, 0, '#d9dbda', 7);
  for (const e of [-1, 1]) {
    for (const y of [0, 0.7]) {
      q.caja(0.75, 0.42, 0.3, e * 0.62, q.y + h - 0.7 + y, 0.1, '#5a5e60');
    }
  }

  q.caja(2, 0.08, 0.1, 0, q.y + h - 0.5, 0, '#8b8f90');
}

function palma(s, d, e = 0.9) {
  const p = punto(s, d);
  VERDE.push([...p, 'palma', e * (0.85 + azar(s * 1.7 + d) * 0.35)]);
}

// luminarias, bancas, basureros y palmeras a lo largo del paseo
const enPila = s => Math.abs(s - PILA[0]) < 36;

/** Pileta con su anillo de piedras. */
export function pileta() {
  const [x, z] = REV.C;
  const p = P(x, z);
  for (let i = 0; i < 26; i++) {
    const a = (i * 2 * PI) / 26;
    const R = i % 2 ? 6.2 : 7.7;
    const X = x + Math.cos(a) * R;
    const Z = z + Math.sin(a) * R;
    p.add(
      new THREE.SphereGeometry(0.55, 7, 5).scale(1, 0.7, 1),
      i % 2 ? '#c2482f' : '#4f7a3a',
      X,
      altura(X, Z) + 0.25,
      Z,
    );
  }
}

/** Faroles, palmas y torres de luz a lo largo del paseo. */
export function farolesYPalmas() {
  for (let s = S0 + 20; s < S1 - 10; s += 27) {
    if (!enPila(s)) {
      farol(s, s < -800 ? orillaArena(s) - 3.2 : orillaArena(s) - 3.4);
    }

    if (s > 60 && !enPila(s)) {
      farol(s + 9, sendaPlaya(s + 9) - 3.5);
    }
  }

  for (let s = -780, i = 0; s < S1 - 14; s += 13, i++) {
    if (enPila(s) || (s > 95 && s < 215 && i % 2)) {
      continue;
    }

    palma(s, 12.6 + azar(i) * 0.5, 0.95);
    if (i % 3 === 1) {
      banca(s + 5, s < 60 ? 13.3 : 13.4);
    }

    if (i % 5 === 2) {
      const q = Q(s + 7.5, 13.4);
      q.cil(0.26, 0.22, 0.85, 0, q.y, 0, '#8d9294', 10);
    }
  }

  for (let i = 0; i < 90; i++) {
    const s = mezclar(-500, 60, azar(i * 2.3));
    const d = mezclar(13, 34, azar(i * 3.1 + 0.4));
    if (
      d > orillaArena(s) - 4 ||
      Math.abs(d - sendaMedia(s)) < 4 ||
      Math.abs(d - sendaExterior(s)) < 3 ||
      [VERDEP, LILA].some(c => Math.hypot(c[0] - s, c[1] - d) < 14) ||
      Math.hypot((JUEG[0] - s) / 2.6, JUEG[1] - d) < 15 ||
      (s > -410 && s < -379)
    ) {
      continue;
    }

    palma(s, d, 0.42 + azar(i) * 0.3);
  }

  for (let i = 0; i < 90; i++) {
    const s = mezclar(285, 690, azar(i * 2.7));
    const d = mezclar(22, 56, azar(i * 1.9 + 0.3));
    if (d > orillaArena(s) - 4 || Math.hypot(s - PILA[0], d - PILA[1]) < 40) {
      continue;
    }

    palma(s, d, 0.6 + azar(i) * 0.4);
  }

  for (const [a, b, d0, d1] of AREAS.verdes) {
    for (let s = a + 6; s < b - 4; s += 17) {
      const v = u => (typeof u === 'function' ? u(s) : u);
      const d = (v(d0) + v(d1)) / 2;
      if (libre(...punto(s, d), 4)) {
        palma(s, d, 0.85);
      }
    }
  }

  for (let s = -1150; s < 1000; s += 88) {
    torreLuz(s, orillaArena(s) + 9 + azar(s) * 8);
  }
}

/** Baranda baja entre la vereda y la calzada, y muro bajo del borde de la arena. */
export function barandaYMuro() {
  for (let s = 40; s < S1 - 16; s += 3) {
    const q = Q(s, 4.3);
    if (
      cebraCerca(q.x, q.z, 7, 3.4) ||
      !libre(q.x, q.z, 4) ||
      Math.floor(s / 3) % 34 < 2 ||
      [-1.5, 0, 1.5].some(e => {
        const p = Q(s + e, 4.3);
        const c = calleCerca(p.x, p.z, c => !c.ped);
        return c && c.d < c.c.hw + 0.35;
      })
    ) {
      continue;
    }

    q.caja(3.02, 0.07, 0.07, 0, q.y + 0.86, 0, '#2b2e30');
    q.caja(3.02, 0.05, 0.05, 0, q.y + 0.2, 0, '#2b2e30');
    for (let i = 0; i < 5; i++) {
      q.caja(0.04, 0.66, 0.04, -1.5 + i * 0.6, q.y + 0.2, 0, '#2b2e30');
    }

    q.caja(0.09, 0.98, 0.09, 1.5, q.y - 0.05, 0, '#2b2e30');
  }

  // muro bajo del borde de la arena
  for (let s = S0 + 6; s < S1 - 8; s += 4) {
    const a = punto(s, orillaArena(s) + 2.6);
    const b = punto(s + 4, orillaArena(s + 4) + 2.6);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const x = (a[0] + b[0]) / 2;
    const z = (a[1] + b[1]) / 2;
    P(x, z).caja(
      l + 0.06,
      0.5,
      0.34,
      x,
      Math.min(altura(...a), altura(...b)) - 0.28,
      z,
      '#d6d1c4',
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
    );
  }
}

/** Sur: refugio curvo y piso de colores. */
export function refugioCurvo() {
  {
    const q = Q(-826, 21);
    for (let i = -7; i <= 7; i++) {
      const t = i * 0.16;
      q.caja(1.15, 0.5, 0.7, Math.sin(t) * 7, q.y - 0.05, Math.cos(t) * 7 - 7, '#ecebe5', t);
      q.caja(1.15, 1.1, 0.16, Math.sin(t) * 7.4, q.y + 0.4, Math.cos(t) * 7.4 - 7, '#f7f6f1', t, 0.25);
    }
  }

  {
    const q = Q(-394, 21);
    for (const [u, w, r] of [
      [-6, 0, 0],
      [6, 0, 0],
      [0, -5, PI / 2],
      [0, 5, PI / 2],
    ]) {
      q.caja(0.9, 0.48, 4.4, u, q.y, w, '#cfccc4', r);
      q.caja(0.8, 0.07, 4.3, u, q.y + 0.48, w, MAD, r);
    }

    for (const u of [-9, 9]) {
      q.caja(2.2, 0.7, 2.2, u, q.y - 0.1, 0, '#4b4f50');
      q.esf(1, u, q.y + 0.9, 0, '#5b7f3a', 0.8, 8);
    }
  }
}

/** Plaza verde: jardinera circular. */
export function plazaVerde() {
  const q = Q(...VERDEP);
  q.cil(5.2, 5.4, 0.55, 0, q.y - 0.1, 0, '#e6e2d7', 28);
  q.cil(4.8, 4.8, 0.1, 0, q.y + 0.42, 0, '#5b7f3a', 24);
  for (let i = 0; i < 10; i++) {
    P(q.x, q.z).esf(
      0.5 + azar(i) * 0.5,
      q.x + Math.cos(i * 2.4) * (1 + i * 0.34),
      q.y + 0.7,
      q.z + Math.sin(i * 2.4) * (1 + i * 0.34),
      i % 3 ? '#4d7434' : '#a9566f',
      0.8,
      7,
    );
  }
}

/** Jardineras largas de acero oxidado con asiento de madera, al borde del paseo de baldosas. */
export function jardineras() {
  for (const s0 of [874, 905, 936, 950, 806, 660, 632]) {
    for (let i = 0; i < 4; i++) {
      const s = s0 + i * 2.6;
      const q = Q(s, sendaPlaya(s) + 4.1);
      q.caja(2.64, 0.85, 0.1, 0, q.y - 0.1, -0.55, '#8a4a2e');
      q.caja(2.64, 0.7, 1.1, 0, q.y - 0.1, 0.1, '#6f3c26');
      q.caja(2.6, 0.08, 0.6, 0, q.y + 0.42, -0.9, '#a06a45');
      q.caja(2.6, 0.45, 0.1, 0, q.y - 0.05, -1.1, '#7c4229');
      q.esf(0.55, (azar(s) - 0.5) * 1.4, q.y + 0.75, 0.15, i % 2 ? '#5b7f3a' : '#6f8f45', 0.8, 7);
    }
  }
}

/** Arcos y mallas en la arena. */
export function arcosYMallas() {
  for (const [s, e] of [
    [-60, 40],
    [330, 36],
    [600, 34],
  ]) {
    for (const o of [-14, 14]) {
      const q = Q(s + o, orillaArena(s) + e, PI / 2);
      for (const u of [-1.6, 1.6]) {
        q.cil(0.05, 0.05, 2, u, q.y - 0.1, 0, B, 6);
      }

      q.caja(3.3, 0.08, 0.08, 0, q.y + 1.9, 0, B);
    }
  }

  for (const s of [-460, 60, 900]) {
    const q = Q(s, orillaArena(s) + 30);
    for (const u of [-4.6, 4.6]) {
      q.cil(0.06, 0.06, 2.7, u, q.y - 0.2, 0, '#c9a24a', 6);
    }

    q.caja(9.2, 0.05, 0.03, 0, q.y + 2.4, 0, B);
    q.caja(9.2, 0.05, 0.03, 0, q.y + 1.5, 0, B);
    for (let u = -4.5; u < 4.6; u += 0.5) {
      q.caja(0.02, 0.9, 0.02, u, q.y + 1.5, 0, '#dcd8cc');
    }
  }
}

/** Roqueríos del extremo sur. */
export function roquerios() {
  for (let i = 0; i < (LIVIANO ? 140 : 360); i++) {
    const z = mezclar(4440, 5000, azar(i * 1.7));
    let x = 1700;
    while (x < 2050 && altura(x, z) < 0.1) {
      x += 3;
    }

    x += (azar(i + 0.5) - 0.72) * 46;
    if (altura(x, z) < -3 || altura(x, z) > 3.5) {
      continue;
    }

    const r = 0.8 + azar(i + 0.3) * 2.6;
    P(x, z).add(
      new THREE.DodecahedronGeometry(r, 0).scale(1.3, 0.62, 1).rotateY(i),
      ['#3f3833', '#544a42', '#332e2b'][i % 3],
      x,
      altura(x, z) + r * 0.12,
      z,
    );
  }
}
