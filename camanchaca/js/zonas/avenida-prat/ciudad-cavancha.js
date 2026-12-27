// Entrada del casino y Ciudad Cavancha.
import { enZ, W } from '../../ciudad/ajuste-avenida.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { MODELOS } from '../../vehiculos/catalogo.js';
import { VERDE } from '../plaza-prat/jardines.js';
import {
  aire,
  avisos,
  B,
  base,
  caj,
  en,
  mat,
  mata,
  pasto,
  pinta,
  puerta,
  Q,
  rot,
  tramo,
  vent,
} from './base.js';

// setos altos a los dos lados de la entrada y reja de tablas blancas
function seto(q, l, i) {
  q.caja(l + 0.06, 2.05, 1.25, 0, q.y - 0.15, 0, ['#4f7a30', '#588536', '#4a732d'][i % 3]);
  for (let k = 0; k < 16; k++) {
    const t = azar(i * 13 + k);
    const e = azar(i * 7 + k + 0.4);
    q.add(
      new THREE.IcosahedronGeometry(0.2 + azar(k) * 0.12, 0),
      ['#6b9a3e', '#5a8a35', '#7aa84a', '#426b28'][k % 4],
      (t - 0.5) * l,
      q.y + 0.25 + e * 1.7,
      (k % 2 ? 1 : -1) * (0.58 + 0.06 * t),
    );
  }

  for (let k = 0; k < 5; k++) {
    q.add(
      new THREE.IcosahedronGeometry(0.27, 0),
      k % 2 ? '#6b9a3e' : '#7aa84a',
      ((k - 2) * l) / 5,
      q.y + 1.88,
      (azar(i + k) - 0.5) * 0.9,
    );
  }
}

/** Entrada del estacionamiento del casino, a escuadra con la calle: al norte la isla con la caseta, al sur la jardinera de tierra. */
function porticoCasino(escena) {
  const al = (s, d) => [615.3 - 0.939 * s - 0.344 * d, 2296.7 - 0.344 * s + 0.939 * d];
  const R0 = Math.atan2(0.939, 0.344);

  const qe = (s, d, r = 0, p) => {
    const [x, z] = al(s, d);
    return Q(x, z, R0 + r, p);
  };

  const AM = ['#d6a92e', '#c79a2a', '#dfb63c'];

  const solera = (pts, k) => {
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.ceil(L / 0.9);
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n;
        const s = a[0] + (b[0] - a[0]) * t;
        const d = a[1] + (b[1] - a[1]) * t;
        const [A, C] = [al(...a), al(...b)];
        const m = Q(...al(s, d), Math.atan2(C[0] - A[0], C[1] - A[1]), aire);
        m.caja(0.2, 0.16 + azar(i * 7 + j + k) * 0.03, L / n - 0.05, 0, m.y - 0.02, 0, AM[(i + j + k) % 3]);
      }
    }
  };

  solera([
    [11.6, -8.4], [11.4, -4.6], [12.2, -3.6], [18.6, -3.4], [19.4, -4.2], [19.4, -8.4],
  ], 0);
  solera(
    [
      [11.6, 3.6],
      [15, 4.6],
      [18.4, 6.8],
    ],
    3,
  );
  {
    const m = qe(14.9, -5.7);
    const y = m.y;
    m.caja(2.3, 2.25, 3.5, 0, y, 0, '#2f74b3');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        m.caja(0.05, 2.2, 0.05, s * 1.16, y, -1.72 + i * 1.147, '#235d94');
      }

      for (const h of [0.08, 2.1]) {
        m.caja(0.05, 0.08, 3.5, s * 1.16, y + h, 0, '#235d94');
      }

      for (let i = 0; i < 3; i++) {
        m.caja(0.05, 2.2, 0.05, -1.13 + i * 1.13, y, s * 1.76, '#235d94');
      }
    }

    m.add(new THREE.BoxGeometry(2.45, 0.07, 3.65).rotateX(0.03), '#27659f', 0, y + 2.3, 0);
    m.caja(0.5, 0.4, 0.03, 0.5, y + 1.3, -1.79, '#1d4f86');
    caj(m, -1.17, 1.17, -1.77, 1.77, y + 2.3);
  }

  {
    const m = qe(18.4, -5.4);
    const y = m.y;
    for (const u of [-1.5, 1.5]) {
      for (const w of [-1.5, 1.5]) {
        m.caja(0.05, 2.35, 0.05, u, y, w, '#d9dcdd');
      }
    }

    m.add(new THREE.CylinderGeometry(2.2, 2.26, 0.3, 4).rotateY(PI / 4), '#2358b8', 0, y + 2.4, 0);
    m.add(new THREE.ConeGeometry(2.24, 0.95, 4).rotateY(PI / 4), '#2a68cc', 0, y + 3, 0);
    m.caja(0.5, 0.06, 0.5, 0.3, y + 0.45, 0.2, '#e8e6e0');
    m.caja(0.5, 0.5, 0.05, 0.3, y + 0.5, 0.43, '#e8e6e0');
  }

  const cab = (s, d, r, a, b) => {
    const m = qe(s, d, r);
    for (const u of [-0.75, 0.75]) {
      for (const k of [-1, 1]) {
        m.add(new THREE.BoxGeometry(0.05, 1.12, 0.05).rotateX(k * 0.24), a, u, m.y + 0.54, k * 0.13);
      }
    }

    m.caja(1.6, 0.3, 0.05, 0, m.y + 0.82, 0.02, b);
    m.caja(1.5, 0.05, 0.05, 0, m.y + 0.3, 0.2, a);
  };

  cab(17, 4.1, 0.5, '#c08a24', '#e6ae2e');
  cab(19.8, -3, 1.3, '#c08a24', '#e6ae2e');
  cab(12.9, 5.6, 1.1, '#d9d4c6', '#efece2');
  for (const [s, d] of [
    [21.5, -4.4],
    [23.4, -4.9],
    [25.2, -5.3],
  ]) {
    const m = qe(s, d, 0, aire);
    m.caja(0.36, 0.05, 0.36, 0, m.y, 0, '#26282a');
    m.cil(0.03, 0.14, 0.62, 0, m.y + 0.05, 0, '#e2622a', 9);
    m.cil(0.075, 0.1, 0.13, 0, m.y + 0.32, 0, '#f3f1ea', 9);
  }

  {
    const m = qe(12, -7.6);
    m.cil(0.05, 0.05, 3.2, 0, m.y, 0, '#8d9496', 6);
    m.caja(0.5, 0.9, 0.05, 0, m.y + 2.3, 0.04, '#2a5fa8');
  }

  {
    // cuidadora con chaleco naranjo
    const m = qe(17.6, -2.9, 0.6);
    const y = m.y;
    const PIEL = '#b57f5c';
    for (const u of [-0.1, 0.1]) {
      m.caja(0.15, 0.8, 0.17, u, y + 0.05, 0, '#26304a');
      m.caja(0.15, 0.08, 0.27, u, y, 0.04, '#1c1c1e');
    }

    m.caja(0.42, 0.6, 0.25, 0, y + 0.84, 0, '#e8672a');
    m.caja(0.43, 0.06, 0.26, 0, y + 1.02, 0, '#f0e9a0');
    for (const u of [-0.27, 0.27]) {
      m.caja(0.12, 0.52, 0.14, u, y + 0.9, 0, '#e8672a');
      m.caja(0.1, 0.14, 0.11, u, y + 0.78, 0, PIEL);
    }

    m.cil(0.06, 0.06, 0.1, 0, y + 1.42, 0, PIEL, 8);
    m.add(new THREE.SphereGeometry(0.15, 12, 10).scale(0.95, 1.12, 1), PIEL, 0, y + 1.63, 0);
    m.add(new THREE.SphereGeometry(0.165, 12, 10, 0, 7, 0, 1.7), '#2a1c16', 0, y + 1.66, -0.025);
    m.cil(0.17, 0.17, 0.05, 0, y + 1.7, 0, '#d9c49a', 12);
    m.cil(0.32, 0.32, 0.02, 0, y + 1.7, 0, '#d9c49a', 14);
    caj(m, -0.25, 0.25, -0.2, 0.2, y + 1.7);
  }

  {
    const [x, z] = al(25.5, -1.9);
    const i = MODELOS.findIndex(m => m[1] === 'pick');
    const e = new THREE.Mesh(detenido(i, '#3a4a5e'), mat);
    e.position.set(x, altura(x, z) + 0.05, z);
    e.rotation.y = R0 + 0.12;
    e.castShadow = true;
    e.name = 'parque';
    escena.add(e);
    caj(Q(x, z, R0 + 0.12), -0.95, 0.95, -2.6, 2.6, altura(x, z) + 1.7);
  }

  {
    // plátano seco al final del seto
    const m = qe(15.6, 9.6);
    const y = m.y;
    m.cil(0.11, 0.19, 3.3, 0, y - 0.1, 0, '#8a7458', 8);
    for (let i = 0; i < 7; i++) {
      m.cil(0.17, 0.13, 0.16, 0, y + 0.7 + i * 0.38, 0, '#6f5a42', 7);
    }

    [
      [.2, .9, '#7f9a4a', 2], [1.7, .5, '#94a552', 1.5], [2.9, -.1, '#8b7a4e', 1.6],
      [4.1, -.8, '#8a6d48', 1.7], [5.2, -1.1, '#77593c', 1.4],
    ].forEach(([a, e, k, l]) =>
      m.add(
        new THREE.SphereGeometry(1, 7, 5)
          .scale(l / 2, 0.05, 0.2)
          .translate(l / 2, 0, 0)
          .rotateZ(e)
          .rotateY(a),
        k,
        0,
        y + 3.2,
        0,
      ),
    );
  }
}

/** Setos altos a los dos lados de la entrada del casino y reja de tablas blancas. */
export function entradaCasino(escena) {
  tramo([610, 2262], [605.9, 2283.6], 1.5, seto, 1.9, 0.65);
  tramo([600.2, 2299.6], [594.4, 2314.5], 1.5, seto, 1.9, 0.65);
  tramo(
    [584.4, 2333],
    [575.4, 2372],
    2.4,
    (q, l) => {
      for (let k = 0; k < 9; k++) {
        q.caja(0.13, 1.85, 0.05, -l / 2 + ((k + 0.5) * l) / 9, q.y + 0.05, 0, '#f6f5f1');
      }

      for (const h of [0.45, 1.45]) {
        q.caja(l, 0.08, 0.06, 0, q.y + h, -0.05, '#e6e5e0');
      }

      q.caja(0.16, 2.05, 0.16, -l / 2, q.y, 0, '#f6f5f1');
    },
    1.9,
    0.1,
  );
  porticoCasino(escena);
}

/** Quioscos con toldos y puesto de madera. */
export function quioscos() {
  // quioscos con toldos y puesto de madera
  [
    [592.3, 2321.4, '#3b63b8'],
    [590.6, 2325.8, '#7a6ab0'],
    [588.9, 2330.1, '#3b63b8'],
  ].forEach(([x, z, k], i) => {
    const q = Q(x, z, 1.195);
    const y = q.y;
    q.caja(2.5, 2, 0.7, 0, y, -0.7, '#a5302a');
    for (let h = 0; h < 4; h++) {
      q.caja(2.4, 0.04, 0.5, 0, y + 0.35 + h * 0.45, -0.2, B);
      for (let e = 0; e < 9; e++) {
        q.caja(
          0.19,
          0.28,
          0.2,
          -1.05 + e * 0.26,
          y + 0.39 + h * 0.45,
          -0.15,
          ['#e2483d', '#f2c63c', '#38a0c8', '#4fae5c', '#e07b2a', '#f3f1ea'][(e * 5 + h * 3 + i) % 6],
        );
      }
    }

    q.caja(0.8, 1, 0.6, 1.8, y, 0.1, B);
    q.cil(0.04, 0.04, 2.6, 0, y, 0.5, B, 5);
    q.add(new THREE.ConeGeometry(2.1, 0.8, 8), k, 0, y + 2.85, 0.1);
    q.cil(2.1, 2.1, 0.16, 0, y + 2.32, 0.1, k, 8);
    caj(q, -1.3, 2.2, -1, 0.3, y + 2);
    if (!i) {
      rot(q, 0, 0.36, y + 2.02, {
        w: 2.4,
        h: 0.4,
        caja: 0.06,
        t: 'Península Cavancha',
        f: '#7a2f28',
        c: '#fff',
        k: 's',
      });
    }
  });
  const q = Q(597.4, 2334.5, 1.195);
  const y = q.y;
  q.caja(1.2, 2.3, 1.2, 0, y - 0.1, 0, '#93402e');
  q.caja(1.5, 0.2, 1.5, 0, y + 2.2, 0, '#2f6b45');
  q.caja(1.24, 0.1, 1.24, 0, y + 1, 0, '#6e2a20');
  caj(q, -0.6, 0.6, -0.6, 0.6, y + 2.2);
}

/** Vegetación, banderas y muro de la casa de piedra. */
export function casaDePiedra() {
  // vegetación, banderas y muro de la casa de piedra
  const S0 = [688, 2256];
  const sd = [-0.273, 0.962];
  const h = [S0[0] + sd[0] * 43 - sd[1] * 34, S0[1] + sd[1] * 43 + sd[0] * 34];
  const q = Q(...h, -PI + Math.atan2(0.962, 0.273));
  const y = q.y;
  VERDE.push([...en(q, 9.4, 6.6), 'palma', 1.5], [...en(q, 27, 3), 'arb', 1.1]);
  for (const [u, k] of [
    [4.6, 0],
    [6, 1],
  ]) {
    q.cil(0.04, 0.06, 4.6, u, y - 0.2, 6.2, B, 6);
    if (k) {
      q.caja(0.12, 2, 0.75, u, y + 2.3, 6.6, '#5fb0dc');
    } else {
      q.caja(0.1, 1.9, 0.4, u, y + 2.4, 6.45, '#f6f4ee');
      q.caja(0.1, 1.9, 0.4, u, y + 2.4, 6.85, '#d0342c');
      q.caja(0.13, 0.7, 0.4, u, y + 3.6, 6.45, '#24489a');
    }
  }

  for (let i = 0; i < 26; i++) {
    mata(
      q,
      15 + (azar(i) - 0.5) * 5,
      y + 1 + azar(i + 0.3) * 2.6,
      4.6 + (azar(i + 0.7) - 0.5) * 2,
      ['#c23a5c', '#4d7433', '#d8557f', '#5a8a3c'][i % 4],
      0.8,
    );
  }
}

/** Ciudad Cavancha: pilones azul marino, losa blanca curva, portones y casa blanca. */
export function ciudadCavancha() {
  // Ciudad Cavancha: pilones azul marino, losa blanca curva, portones y casa blanca
  const N = '#1f2c4e';
  const q = Q(683.2, 2151, -PI / 2 + 0.12);
  const y = q.y;

  const pil = (u, a, b, h) => {
    const s = new THREE.Shape(
      [
        [-a / 2, 0],
        [a / 2, 0],
        [b / 2, h],
        [-b / 2, h],
      ].map(k => new THREE.Vector2(...k)),
    );

    q.add(
      new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }).translate(0, 0, -0.35),
      N,
      u,
      y - 0.1,
      0,
    );
  };

  pil(0, 1.5, 2.6, 5.4);
  pil(-6.4, 0.7, 0.8, 5.4);
  pil(6.4, 0.7, 0.8, 5.4);
  {
    const s = new THREE.Shape(
      [
        [-0.35, 0],
        [0.35, 0],
        [0.95, 3],
        [-0.95, 3],
      ].map(k => new THREE.Vector2(...k)),
    );

    q.add(
      new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }).translate(0, 0, -0.4),
      B,
      0,
      y + 2.2,
      0,
    );
  }

  rot(q, 0, 0.44, y + 4, {
    w: 1.7,
    h: 0.8,
    caja: 0.04,
    t: 'Ciudad',
    s: 'Cavancha',
    f: '#f3f1ea',
    c: N,
    k: 's',
  });
  for (let i = 0; i < 12; i++) {
    const u = -8.2 + i * 1.5;
    const f = (i - 5.5) / 5.5;
    q.add(new THREE.BoxGeometry(1.56, 0.28, 3).rotateZ(-0.06 * f), B, u, y + 5.55 - f * f * 0.35, 0.2);
  }

  for (const s of [-1, 1]) {
    for (let k = 0; k < 18; k++) {
      q.caja(0.05, 1.9, 0.05, s * (1 + k * 0.3), y + 0.1, -0.5, B);
    }
  }

  for (const s of [-1, 1]) {
    for (const e of [0.25, 1.1, 1.95]) {
      q.caja(5.2, 0.07, 0.07, s * 3.6, y + e, -0.5, B);
    }
  }

  caj(q, -6.8, 6.8, -0.55, 0.35, y + 2.2);
  const c = Q(735, 2130, -PI / 2);
  const yc = base(c, -8, 8, -9, 0);
  c.caja(16, 7.6, 9, 0, yc - 1, -4.5, '#f4f4f1');
  c.caja(16.3, 0.3, 9.4, 0, yc + 6.5, -4.5, '#d9dcdc');
  c.caja(5, 0.25, 2.4, 0, yc + 3, 1, '#a5673a');
  for (const u of [-2.2, 2.2]) {
    c.caja(0.3, 3, 0.3, u, yc, 2, '#a5673a');
  }

  puerta(c, 0, yc, '#33454f', 0.02, 1.8);
  for (const u of [-6, -3.4, 3.4, 6]) {
    for (const h of [0.9, 4]) {
      vent(c, u, yc + h, 1.7, 1.6, 0, '#cfd3d3');
    }
  }

  caj(c, -8, 8, -9, 0, yc + 6.7);
}

/** Suelo entre la avenida y las torres, estacionamiento y autos. */
export function suelosAvenida(autoFijo) {
  // suelo entre la avenida y las torres, estacionamiento y autos
  pasto([
    [680, 2076.6], [682, 2076], [745, 2076], [745, 2146], [677.5, 2146], [679.4, 2110],
  ], 21);
  pasto([
    [683, 2157], [745, 2156], [745, 2166], [722, 2166], [690, 2172], [681, 2172],
  ], 22);
  pinta([
    [683, 2146.6], [716, 2146.6], [745, 2146.6], [745, 2155.6], [716, 2155.6], [682.4, 2155.6],
  ], '#5a5a5c');
  pasto([
    [691, 2170], [706, 2168], [692, 2192], [683, 2212], [678, 2212],
  ], 23);
  pinta([
    [679, 2173], [690, 2173], [684, 2192], [677, 2213], [668, 2234], [656.5, 2234], [665, 2206],
  ], '#59595b');
  const a = [679.6, 2178];
  const b = [663, 2230];
  const t = Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i < 19; i++) {
    const f = i / 18;
    const x = a[0] + (b[0] - a[0]) * f;
    const z = a[1] + (b[1] - a[1]) * f;
    const n = [Math.cos(t), -Math.sin(t)];
    pinta(
      [
        [x - n[0] * 2.4, z - n[1] * 2.4],
        [x + n[0] * 2.4, z + n[1] * 2.4],
      ],
      '#e6e4dc',
      0.13,
    );
    if (i < 18 && azar(i * 2.9) > 0.3) {
      const g = (i + 0.5) / 18;
      autoFijo(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, t + PI / 2, i + 40);
    }
  }

  for (const [x, z, k] of [
    [694, 2084, 1.2], [700, 2100, 1.35], [692, 2126, 1.1], [686.5, 2176, 1.45], [683, 2196, 1.2],
    [675, 2216, 1.3], [694, 2162, 1.2],
  ]) {
    VERDE.push([x, z, 'palma', k]);
  }

  for (const [x, z] of [
    [699, 2090],
    [696, 2118],
    [712, 2120],
    [690, 2166],
  ]) {
    VERDE.push([x, z, 'arb', 0.8]);
  }
}

/** Rótulo vertical del hotel de vidrio. */
export function rotuloTerrado() {
  // rótulo vertical del hotel de vidrio
  const r = -0.86;
  const q = Q(606.5, 2458, r);
  const [x, z] = en(q, -16.1, -15.55);
  const y0 = Math.max(0.6, q.y);
  [...'TERRADO'].forEach((l, i) =>
    avisos.push({
      x,
      z,
      y: y0 + 40.6 - i * 2.1,
      r: r + PI,
      w: 2.1,
      h: 2.1,
      caja: 0.1,
      t: l,
      f: '#3f98a0',
      c: '#f0803a',
      k: 's',
    }),
  );
}

/** Letreros de la vereda. */
export function letrerosVereda() {
  for (const [z, d, r] of [
    [2118, 9.2, PI / 2],
    [2196, 14.3, 1.23],
    [2250, 14.6, 1.2],
    [2322, 5.4, 1.2],
  ]) {
    const x = enZ(W, z) - d;
    const q = Q(x, z, r);
    q.caja(0.6, 0.9, 0.6, 0, q.y + 0.1, 0, '#2f9a4a');
    q.caja(0.66, 0.1, 0.68, 0, q.y + 1, 0, '#237a3a');
  }
}
