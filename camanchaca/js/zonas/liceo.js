// Liceo de la esquina, con sus pabellones y cierres.
import { v } from '../ciudad/ajuste-avenida.js';
import { ciudad } from '../ciudad/datos.js';
import { extra } from '../ciudad/letreros.js';
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { solido } from '../nucleo/solidos.js';
import { PI } from '../nucleo/utilidades.js';
import { baranda } from './baquedano/base.js';
import { marco } from './baquedano/marco.js';
import { horario, tapa } from './cavancha/base.js';
import { VERDE } from './plaza-prat/jardines.js';

const CR = '#f1efe6';
const MO = '#d9a63c';
const BU = '#8a2f3c';
const MA = '#4b3527';
const VI = '#54707c';

export function ajustarLiceo() {
  ciudad.edif = ciudad.edif.filter(e => !(e.x > 333 && e.x < 482 && e.z > 1242 && e.z < 1347));
}

const NORTE = v(1, [865, 150], [1345, 150], [1345, 214], [865, 214]);
const ESQ = v(1, [812, 140], [865, 140], [865, 243], [815, 243]);
const DIAG = v(1, [815, 243], [865, 243], [1067, 487], [1070, 372], [1115, 376], [1108, 552], [1055, 548]);
const ALA = v(1, [1140, 214], [1178, 214], [1178, 325], [1142, 325]);
const GIMN = v(1, [1135, 505], [1285, 508], [1285, 556], [1135, 556]);
const ROJO = v(1, [1190, 225], [1290, 225], [1290, 352], [1185, 352]);
const AZUL = v(1, [1140, 365], [1335, 368], [1335, 498], [1137, 498]);
const PORT = v(1, [811, 190])[0];

function pabellon(p, q0, pisos, techo, y0) {
  const q = horario(q0);
  const H = pisos * 3.5 + 0.9;
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) {
      return;
    }

    const nx = (b[1] - a[1]) / L;
    const nz = -(b[0] - a[0]) / L;
    const m = marco(p, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(nx, nz));
    m.caja(L, H + 1.6, 0.24, 0, y0 - 1.6, -0.12, CR);
    m.caja(L + 0.1, 1, 0.12, 0, y0 - 0.4, 0.04, BU);
    m.caja(L + 0.1, 0.85, 0.2, 0, y0 + H - 0.85, 0.04, MO);
    for (const y of [H - 0.98, H - 0.06]) {
      m.caja(L + 0.14, 0.14, 0.28, 0, y0 + y, 0.06, BU);
    }

    m.caja(L, 0.12, 0.14, 0, y0 + 3.45, 0.03, BU);
    if (L < 5) {
      return;
    }

    const n = Math.max(1, Math.round(L / 5.6));
    const u = L / n;
    for (let j = 0; j < n; j++) {
      const x = -L / 2 + (j + 0.5) * u;
      for (let k = 0; k < pisos; k++) {
        const y = y0 + k * 3.5 + 1.15;
        const w = u - 1.5;
        m.caja(w + 0.24, 1.72, 0.08, x, y - 0.06, 0.03, MA);
        const c = Math.max(2, Math.round(w / 0.95));
        for (let e = 0; e < c; e++) {
          for (const [h, d] of [
            [0, 0.95],
            [1.05, 0.5],
          ]) {
            m.caja(w / c - 0.12, d, 0.06, x - w / 2 + ((e + 0.5) * w) / c, y + h + 0.02, 0.07, VI);
          }
        }

        m.caja(w + 0.5, 0.16, 0.3, x, y - 0.24, 0.1, BU);
      }
    }

    for (let j = 0; j <= n; j++) {
      m.caja(0.42, H - 0.9, 0.16, -L / 2 + j * u, y0, 0.05, '#e4dfd0');
    }
  });
  tapa(p, q, y0 + H - 0.1, techo);
  solido(q, y0 + H);
  (ciudad.huellas ??= []).push(q);
  return H;
}

const p = new Pieza();
const y = (...q) => Math.max(...(q.flat(1).map ? q.map(u => altura(...u)) : [0]));

// reja de tablas blancas con borde ondulado
function cerco(L, bajo) {
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1];
    const b = L[i];
    const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(D / 3.2);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      const q = marco(p, x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]));
      const Y = altura(x, z);
      const u = D / n;
      if (bajo) {
        q.caja(u + 0.03, 0.3, 0.2, 0, Y - 0.15, 0, '#a59d90');
        for (const h of [0.3, 1.15]) {
          q.caja(u, 0.06, 0.06, 0, Y + h, 0, '#23272a');
        }

        for (let k = 0; k < 14; k++) {
          q.caja(0.04, 1.05, 0.04, -u / 2 + ((k + 0.5) * u) / 14, Y + 0.1, 0, '#23272a');
        }

        if ((i + j) % 3) {
          const [mx, mz] = [x + Math.sin(q.r || 0), z];
          for (let k = 0; k < 3; k++) {
            p.add(
              new THREE.IcosahedronGeometry(0.42 + ((k + j) % 3) * 0.12, 0),
              ['#5d8a3c', '#4d7433', '#6b8a48'][(k + j) % 3],
              mx + 1.3 + k * 0.3,
              altura(mx + 1.3, mz) + 0.45,
              mz - 0.6 + k * 0.5,
            );
          }
        }

        continue;
      }

      q.caja(u, 0.65, 0.24, 0, Y - 0.15, 0, BU);
      q.caja(0.36, 2, 0.36, -u / 2, Y - 0.15, 0, BU);
      q.caja(0.46, 0.12, 0.46, -u / 2, Y + 1.85, 0, CR);
      for (const h of [0.65, 1.25]) {
        q.caja(u, 0.07, 0.05, 0, Y + h, 0, '#e8e6de');
      }

      for (let k = 0; k < 13; k++) {
        q.caja(
          0.14,
          1.05 + Math.sin((k / 12) * PI) * 0.32,
          0.05,
          -u / 2 + 0.28 + (k * (u - 0.5)) / 12.6,
          Y + 0.5,
          0.05,
          '#fbfaf6',
        );
      }
    }

    const nx = ((b[1] - a[1]) / D) * 0.15;
    const nz = (-(b[0] - a[0]) / D) * 0.15;
    solido(
      [
        [a[0] + nx, a[1] + nz],
        [b[0] + nx, b[1] + nz],
        [b[0] - nx, b[1] - nz],
        [a[0] - nx, a[1] - nz],
      ],
      Math.min(altura(...a), altura(...b)) + 1.6,
    );
  }
}

/** Pabellones. */
function pabellones(yb) {
  pabellon(p, ESQ, 2, '#8d8983', yb);
  pabellon(p, NORTE, 2, '#8d8983', y(...NORTE) + 0.1);
  pabellon(p, DIAG, 2, '#8d8983', y(...DIAG) + 0.1);
  pabellon(p, ALA, 2, '#8d8983', y(...ALA) + 0.1);
  pabellon(p, GIMN, 2, '#a5a29b', y(...GIMN) + 0.1);
}

/** Techos a dos aguas: salón rojo y multicancha azul. */
function techos() {
  for (const [q, c, h, muro] of [
    [ROJO, '#b8493a', 5, 1],
    [AZUL, '#3c5cab', 6, 0],
  ]) {
    const X = q.map(u => u[0]);
    const Z = q.map(u => u[1]);
    const x = (Math.min(...X) + Math.max(...X)) / 2;
    const z = (Math.min(...Z) + Math.max(...Z)) / 2;
    const w = Math.max(...X) - Math.min(...X);
    const d = Math.max(...Z) - Math.min(...Z);
    const Y = y(...q);
    const m = marco(p, x, z, 0);
    if (muro) {
      m.caja(w - 1, h, d - 1, 0, Y - 0.5, 0, CR);
      m.caja(w - 0.9, 0.9, d - 0.9, 0, Y - 0.4, 0, BU);
      for (let i = 0; i < 5; i++) {
        for (const s of [-1, 1]) {
          m.caja(0.1, 1.4, 3, s * (w / 2 - 0.46), Y + 2.3, -d / 2 + 3 + (i * (d - 6)) / 4, VI);
        }
      }

      solido(
        [
          [x - w / 2, z - d / 2],
          [x + w / 2, z - d / 2],
          [x + w / 2, z + d / 2],
          [x - w / 2, z + d / 2],
        ],
        Y + h,
      );
    } else {
      for (const a of [-1, -0.33, 0.33, 1]) {
        for (const b of [-1, 0, 1]) {
          m.cil(0.16, 0.16, h, a * (w / 2 - 0.5), Y, b * (d / 2 - 0.5), '#c9ccd0', 8);
        }
      }
    }

    const an = Math.atan2(1.8, d / 2);
    for (const s of [-1, 1]) {
      m.add(
        new THREE.BoxGeometry(w + 0.6, 0.16, Math.hypot(d / 2, 1.8) + 0.3).rotateX(s * an),
        c,
        0,
        Y + h + 0.8,
        (s * d) / 4,
      );
    }
  }
}

/** Portada de la esquina: muro burdeo, cuatro columnas mostaza, losa y escalinata. */
function portada(yb) {
  const q = marco(p, ...PORT, -PI / 2);
  const Y = yb;
  q.caja(13.4, 8.2, 0.5, 0, Y - 0.3, 0.2, BU);
  q.caja(13.8, 1.5, 3.1, 0, Y + 6.9, 1.5, BU);
  q.caja(14.2, 0.22, 3.5, 0, Y + 8.4, 1.5, '#a0404c');
  q.caja(13.9, 0.14, 3.2, 0, Y + 6.8, 1.5, MO);
  for (const x of [-6.1, -2.1, 2.1, 6.1]) {
    q.caja(0.72, 6.8, 0.72, x, Y, 2.5, '#c08a3c');
    q.caja(0.95, 0.4, 0.95, x, Y, 2.5, '#8a5a2c');
    q.caja(0.95, 0.3, 0.95, x, Y + 6.5, 2.5, '#8a5a2c');
  }

  for (let i = 0; i < 4; i++) {
    q.caja(14.4 - i * 0.2, 0.18, 5.2 - i * 0.5, 0, Y - 0.75 + i * 0.18, 2, i % 2 ? '#a34a45' : '#8f3b38');
  }

  q.caja(3, 3.6, 0.2, 0, Y, 0.45, '#c08a3c');
  for (const s of [-1, 1]) {
    q.caja(1.1, 3, 0.16, s * 0.6, Y, 0.55, '#6a4128');
    for (const h of [0.4, 1.7]) {
      q.caja(0.7, 1, 0.06, s * 0.6, Y + h, 0.65, '#87552f');
    }

    for (const h of [1.2, 4.5]) {
      q.caja(2.5, 1.8, 0.12, s * 4.1, Y + h, 0.48, CR);
      for (let k = 0; k < 4; k++) {
        q.caja(0.5, 1.5, 0.06, s * 4.1 - 0.87 + k * 0.58, Y + h + 0.15, 0.56, VI);
      }
    }
  }

  q.caja(2, 1.5, 0.1, 0, Y + 4.7, 0.48, VI);
  solido(
    [
      [PORT[0] - 2.9, PORT[1] - 6.5],
      [PORT[0], PORT[1] - 6.5],
      [PORT[0], PORT[1] - 6.1],
      [PORT[0] - 2.9, PORT[1] - 6.1],
    ],
    Y + 0.4,
  );
}

/** Puerta de Libertad con balcón enrejado. */
function puertaLibertad() {
  const [x, z] = v(1, [1040, 150])[0];
  const q = marco(p, x, z, PI);
  const Y = y(...NORTE) + 0.1;
  q.caja(5, 7.6, 0.4, 0, Y - 0.3, 0.2, BU);
  q.caja(5.5, 0.5, 0.9, 0, Y + 7.1, 0.4, MO);
  for (const s of [-1, 1]) {
    q.caja(1.35, 2.9, 0.12, s * 0.7, Y - 0.1, 0.46, MO);
    q.caja(0.9, 0.9, 0.06, s * 0.7, Y + 1.5, 0.54, '#c08e2b');
  }

  q.caja(3.8, 0.2, 1.3, 0, Y + 3.5, 0.9, CR);
  baranda(q, 3.8, 0, Y + 3.7, 1.5, '#2b2624', 1);
  q.caja(2, 2.2, 0.1, 0, Y + 3.8, 0.44, VI);
}

/** Cercos perimetrales y árboles. */
function cercos() {
  cerco(v(1, [790, 252], [880, 372], [1036, 560]), 1);
  cerco(v(1, [800, 132], [1018, 132]));
  cerco(v(1, [1062, 132], [1345, 132]));
  cerco(v(1, [786, 246], [782, 222]), 1);
  cerco(v(1, [786, 158], [800, 132]), 1);
  for (const [a, b, k, e] of [
    [785, 150, 'palma', 1.1], [835, 285, 'palma', 1.25], [868, 335, 'palma', 1.05],
    [925, 405, 'palma', 1.3], [795, 146, 'arb', .6], [790, 240, 'arb', .6], [800, 236, 'arb', .5],
    [806, 255, 'arb', .45], [850, 300, 'arb', .5], [905, 375, 'arb', .45], [960, 440, 'arb', .5],
    [905, 245, 'arb', 1.2], [960, 235, 'arb', 1.1], [940, 285, 'arb', 1.3], [1020, 385, 'palma', 1.2],
    [985, 300, 'arb', .9],
  ]) {
    VERDE.push([...v(1, [a, b])[0], k, e]);
  }
}

/** Malla única del liceo. */
function mallaLiceo(escena) {
  const g = p.geo();
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  m.name = 'liceo';
  escena.add(m);
}

/** Letreros. */
function letrerosLiceo(yb) {
  extra.push(letrero => {
    const [x, z] = PORT;
    letrero({
      x: x - 3.1,
      z,
      y: yb + 7.05,
      r: -PI / 2,
      w: 11.6,
      h: 1.1,
      caja: 0.06,
      t: 'LICEO POLITÉCNICO',
      f: BU,
      c: '#e0b25a',
      k: 't',
    });
    letrero({
      x: x - 0.72,
      z,
      y: yb + 3.7,
      r: -PI / 2,
      w: 2.9,
      h: 0.8,
      caja: 0.12,
      t: 'José Gutiérrez',
      s: 'de la Fuente',
      f: '#7c2834',
      c: '#f6e6c0',
      k: 't',
    });
  });
}

export function liceo(escena) {
  const yb = Math.max(...ESQ.map(u => altura(...u)), ...NORTE.slice(0, 1).map(u => altura(...u))) + 0.15;
  pabellones(yb);
  techos();
  portada(yb);
  puertaLibertad();
  cercos();
  mallaLiceo(escena);
  letrerosLiceo(yb);
}
