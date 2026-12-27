// Ex Estadio Municipal.
import { E as CE, enZ } from '../../ciudad/ajuste-avenida.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { arco } from '../baquedano/base.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { alza, B, libre, linea, V, vl } from './base.js';

const S0 = [688, 2256];
const sd = [-0.273, 0.962];
const pt = (a, n) => [S0[0] + sd[0] * a + sd[1] * n, S0[1] + sd[1] * a - sd[0] * n];
const r = -Math.PI + Math.atan2(0.962, 0.273);

function qs(a, n, k = 0) {
  const [x, z] = pt(a, n);
  return Object.assign(marco(libre, x, z, r + k), { y: alza(x, z), x, z });
}

const muroE = [];
const piedra = ['#8a7768', '#7d6a5c', '#97836f', '#6f5e52'];

/** Muro perimetral del estadio. */
function muroDelEstadio() {
  linea(
    muroE.filter(u => u[1] < 2286),
    3.4,
    (x, y, z, k, u, i) => {
      const q = marco(libre, x, z, k);
      for (let e = 0; e < 3; e++) {
        q.caja(u / 3 - 0.04, 1, 0.46, -u / 3 + (e * u) / 3, y, 0, piedra[(i + e) % 4]);
      }

      q.caja(u, 0.16, 0.6, 0, y + 1, 0, '#e9e6dd');
      for (let e = 0; e < 5; e++) {
        q.caja(
          u / 5 - 0.05,
          1.95,
          0.08,
          -u / 2 + ((e + 0.5) * u) / 5,
          y + 1.16,
          0,
          e % 2 ? '#e4e5e2' : '#d3d6d6',
        );
      }
    },
  );
  linea(
    muroE.filter(u => u[1] > 2308),
    3.4,
    (x, y, z, k, u, i) => {
      const q = marco(libre, x, z, k);
      for (let e = 0; e < 3; e++) {
        q.caja(u / 3 - 0.04, 1, 0.46, -u / 3 + (e * u) / 3, y, 0, piedra[(i * 2 + e) % 4]);
      }

      q.caja(u, 0.16, 0.6, 0, y + 1, 0, '#d9d5ca');
      for (let e = 0; e < 5; e++) {
        q.caja(
          u / 5 - 0.05,
          1.95 + (i % 3 ? 0 : 0.5),
          0.08,
          -u / 2 + ((e + 0.5) * u) / 5,
          y + 1.16,
          0,
          e % 2 ? '#e8e8e4' : '#d6d8d6',
        );
      }
    },
  );
}

/** Frontis: tres pisos de piedra café, vanos ojivales blancos, balcones y portón de madera. */
function frontisDelEstadio() {
  const [a, n] = [43, -34];
  const q = qs(a, n);
  const y = q.y - 0.1;
  const F = marco(libre, q.x, q.z, r);
  const GV = marco(vl, q.x, q.z, r);
  F.caja(21, 10.6, 8, 0, y - 1, 0, '#7f6654');
  for (let i = 0; i < 90; i++) {
    F.caja(
      0.5 + azar(i) * 0.9,
      0.25 + azar(i + 0.3) * 0.35,
      0.06,
      -10 + azar(i * 3.1) * 20,
      y + azar(i * 1.7) * 9,
      4.02,
      piedra[i % 4],
    );
  }

  F.caja(22.6, 0.35, 10, 0, y + 9.6, 0.4, '#4a3226');
  F.caja(20.5, 0.5, 7.6, 0, y + 9.9, 0, '#8d8a84');
  for (let i = 0; i < 16; i++) {
    F.caja(0.2, 0.22, 1.2, -10.2 + i * 1.36, y + 9.35, 4.8, '#3b271d');
  }

  const oji = (x, h, w, H) => {
    for (const [e, c, d] of [
      [0.32, '#f3f1ea', 0.1],
      [0.14, '#ddd8cc', 0.16],
    ]) {
      F.add(
        new THREE.ExtrudeGeometry(
          new THREE.Shape(
            [
              [-w / 2 - e, 0],
              [w / 2 + e, 0],
              [w / 2 + e, H * 0.7],
              [w / 4, H * 0.86 + e],
              [0, H + e * 1.6],
              [-w / 4, H * 0.86 + e],
              [-w / 2 - e, H * 0.7],
            ].map(u => new THREE.Vector2(...u)),
          ),
          { depth: d, bevelEnabled: false },
        ),
        c,
        x,
        y + h,
        4,
      );
    }

    GV.add(
      new THREE.ExtrudeGeometry(
        new THREE.Shape(
          [
            [-w / 2, 0.1],
            [w / 2, 0.1],
            [w / 2, H * 0.68],
            [0, H * 0.94],
            [-w / 2, H * 0.68],
          ].map(u => new THREE.Vector2(...u)),
        ),
        { depth: 0.2, bevelEnabled: false },
      ),
      V,
      x,
      y + h,
      4.02,
    );
    F.caja(0.09, H * 0.8, 0.1, x, y + h, 4.25, B);
    F.caja(w, 0.08, 0.1, x, y + h + H * 0.45, 4.25, B);
  };

  F.caja(4.4, 10.4, 1, -8.4, y - 1, 4.3, '#715a49');
  for (const x of [-4.4, 4.4, 8]) {
    for (const h of [0.9, 3.7]) {
      oji(x, h, 1.3, 2);
    }
  }

  oji(0, 3.7, 2.2, 2);
  const F0 = marco(libre, q.x + Math.sin(r) * 0.82, q.z + Math.cos(r) * 0.82, r);
  for (const h of [3.6, 6.7]) {
    for (const s of [-0.8, 0.8]) {
      const o = (w, e, k, d) => {
        const S = new THREE.Shape();
        S.moveTo(-w / 2, 0);
        S.lineTo(-w / 2, 1.2);
        S.absarc(0, 1.2, w / 2, PI, 0, true);
        S.lineTo(w / 2, 0);
        F0.add(new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: false }), k, -8.4 + s, y + h + e, 4);
      };

      o(1.45, -0.12, B, 0.1);
      o(1, 0, V, 0.16);
    }
  }

  for (const x of [-3.6, 0.4, 4.4, 8.2]) {
    F.caja(3.5, 2.1, 0.1, x, y + 6.95, 4.02, B);
    F.caja(3.1, 1.75, 0.12, x, y + 7.1, 4.05, '#4a4a48');
    GV.caja(2.9, 1.6, 0.1, x, y + 7.15, 4.1, V);
    for (const u of [-0.75, 0.75]) {
      F.caja(0.12, 1.7, 0.1, x + u, y + 7.1, 4.16, B);
    }
  }

  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      F.caja(0.75, 0.62, 0.34, s * (2.75 - i * 0.42), y + 2 + i * 0.52, 4.02, '#f5f3ec');
    }
  }

  F.caja(2.2, 0.6, 0.34, 0, y + 4.05, 4.02, '#f5f3ec');
  F.caja(16.4, 0.24, 1.3, 2.2, y + 5.85, 4.6, '#efece3');
  F.caja(16.4, 0.8, 0.16, 2.2, y + 6.05, 5.2, '#f7f5ef');
  for (let i = 0; i < 5; i++) {
    F.caja(0.4, 1, 0.4, -5.8 + i * 4, y + 6.05, 5.2, '#f7f5ef');
  }

  arco(F, 4.2, 3.4, 0, y - 0.1, 4.02, '#efe9da', 0.2);
  arco(F, 3.5, 3.05, 0, y - 0.1, 4.1, '#7a4b2c', 0.2);
  for (let i = 0; i < 9; i++) {
    F.cil(0.035, 0.035, 2.6 - Math.abs(i - 4) * 0.16, -1.52 + i * 0.38, y, 4.4, '#23201e', 5);
  }

  solido(
    [
      [-10.5, -4],
      [10.5, -4],
      [10.5, 4],
      [-10.5, 4],
    ].map(([u, w]) => [q.x + u * Math.cos(r) + w * Math.sin(r), q.z - u * Math.sin(r) + w * Math.cos(r)]),
    y + 9.6,
  );
}

/** Tribuna poniente, de espaldas a la calle. */
function tribunaPoniente() {
  const q = qs(56, -8);
  const y = q.y;
  for (let i = 0; i < 9; i++) {
    q.caja(70, 0.4 * (i + 1), 1.05, 0, y - 0.2, i * 1.05, i % 2 ? '#c9c4b8' : '#dcd8cd');
    for (let k = 0; k < 6; k++) {
      q.caja(0.9, 0.4 * (i + 1) + 0.03, 1.06, -29 + k * 11.6, y - 0.2, i * 1.05, '#a59e92');
    }
  }

  q.caja(70, 5.2, 0.35, 0, y - 0.5, 9.8, '#d5cfc1');
  q.caja(34, 0.22, 9.4, -6, y + 7.6, 6, '#9aa0a2', 0, -0.06);
  for (let k = 0; k <= 6; k++) {
    q.caja(0.2, 7.6, 0.2, -22.6 + k * 5.6, y, 9.4, '#6d7274');
    q.caja(0.14, 7.4, 0.14, -22.6 + k * 5.6, y, 2.2, '#6d7274');
  }

  solido([pt(21, -7.5), pt(91, -7.5), pt(91, -18), pt(21, -18)], y + 3.4);
  for (const [a, n, w, d, h, c] of [
    [8, -20, 15, 11, 4.2, '#d9d4c6'],
    [98, -20, 14, 10, 4, '#cfc8b8'],
    [75, -25, 18, 7, 3.6, '#c9b79a'],
  ]) {
    const m = qs(a, n);
    m.caja(w, h, d, 0, m.y - 0.4, 0, c);
    m.caja(w + 0.8, 0.25, d + 0.8, 0, m.y + h - 0.4, 0, '#8f9394');
    solido(
      [
        pt(a - w / 2, n - d / 2),
        pt(a + w / 2, n - d / 2),
        pt(a + w / 2, n + d / 2),
        pt(a - w / 2, n + d / 2),
      ],
      m.y + h - 0.4,
    );
  }
}

/** Tribuna oriente techada y galpones del fondo. */
function tribunaOriente() {
  const q = qs(27, 86, PI);
  const y = q.y;
  for (let i = 0; i < 8; i++) {
    q.caja(46, 0.42 * (i + 1), 1, 0, y - 0.2, i, i % 2 ? '#b5aea1' : '#c6bfb1');
  }

  q.caja(47, 0.25, 12, 0, y + 6.6, 4.4, '#3d4246', 0, -0.08);
  for (let k = 0; k <= 7; k++) {
    q.caja(0.18, 6.6, 0.18, -22.6 + k * 6.45, y, 8.6, '#595e61');
  }

  solido([pt(4, 86), pt(50, 86), pt(50, 95), pt(4, 95)], y + 3.2);
  for (const [a, n, w, d, c] of [
    [72, 88, 22, 10, '#a8483a'],
    [100, 86, 16, 12, '#8f9394'],
  ]) {
    const m = qs(a, n);
    m.caja(w, 4, d, 0, m.y - 0.4, 0, '#d8d0be');
    m.caja(w + 0.8, 0.3, d + 0.8, 0, m.y + 3.6, 0, c);
    solido(
      [
        pt(a - w / 2, n - d / 2),
        pt(a + w / 2, n - d / 2),
        pt(a + w / 2, n + d / 2),
        pt(a - w / 2, n + d / 2),
      ],
      m.y + 3.6,
    );
  }
}

/** Arcos, torres de luz y árboles. */
function arcosYTorresDeLuz() {
  for (const [a, k] of [
    [8, 0],
    [102, PI],
  ]) {
    const q = qs(a, 40, PI / 2 + k);
    const y = q.y;
    for (const u of [-3.66, 3.66]) {
      q.cil(0.07, 0.07, 2.44, u, y, 0, '#f5f5f2', 8);
    }

    q.caja(7.4, 0.12, 0.12, 0, y + 2.4, 0, '#f5f5f2');
    for (let i = 0; i < 14; i++) {
      q.caja(0.02, 2.4, 0.02, -3.4 + i * 0.52, y, -1.4, '#cfd3d3');
    }
  }

  for (const [a, n] of [
    [4, 0],
    [106, 0],
    [4, 80],
    [106, 80],
  ]) {
    const q = qs(a, n);
    q.cil(0.18, 0.28, 20, 0, q.y, 0, '#a7abad', 8);
    q.caja(3, 1.6, 0.4, 0, q.y + 19.4, 0, '#d9dcdc');
  }

  linea([pt(-2, -28), pt(-2, 84)], 3, (x, y, z, k, u) =>
    marco(libre, x, z, k).caja(u, 3, 0.25, 0, y, 0, '#d5d0c4'),
  );
  linea([pt(112, -30), pt(112, 80)], 3, (x, y, z, k, u) =>
    marco(libre, x, z, k).caja(u, 3, 0.25, 0, y, 0, '#cbb9a0'),
  );
  for (let i = 0; i < 15; i++) {
    const z = 2250 + i * 8.4;
    if (z > 2280 && z < 2314) {
      continue;
    }

    VERDE.push([enZ(CE, z) + 11.5, z, 'arb', 1.25 + azar(i) * 0.5]);
  }
}

/** Piscina del condominio y Ex Estadio Municipal. */
export function estadioMunicipal() {
  for (let z = 2246; z <= 2374; z += 8) {
    muroE.push([enZ(CE, z) + 8, z]);
  }

  muroDelEstadio();
  frontisDelEstadio();
  tribunaPoniente();
  tribunaOriente();
  arcosYTorresDeLuz();
}
