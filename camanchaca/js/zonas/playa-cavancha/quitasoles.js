// Quitasoles, toallas y bañistas.
import { porDistancia } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { techo } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { LIMPIO } from '../avenida-prat/avenida-prat.js';
import { enVia } from '../paseo-cavancha/trazado.js';
import { aire, porZ, TORRES } from './base.js';
import { orilla } from './playa.js';

const S = [];
const mv = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

const PAR = [
  ['#d83a2e', '#d83a2e'], ['#2f62b8', '#f4f2ea'], ['#f0c52c', '#f0c52c'], ['#2f9a5a', '#f0c52c'],
  ['#e2502f', '#f4f2ea'], ['#7b4fa8', '#e86aa0'], ['#23365f', '#2f8fd0'], ['#ef7f2a', '#f0c52c'],
  ['#2ba6a6', '#f4f2ea'], ['#c63a6a', '#c63a6a'],
];

/** Elige los sitios sin que se topen. */
function repartirSitios(ocupa) {
  const total = LIVIANO ? 150 : 430;
  for (let i = 0; i < 6000 && S.length < total; i++) {
    const j = Math.floor(azar(i * 1.37) * orilla.length);
    const z0 = orilla[j][1];
    const llena = z0 > 1560 && z0 < 1900 ? 1 : z0 < 1470 || z0 > 2240 ? 0.15 : 0.55;
    if (azar(i * 3.7) > llena) {
      continue;
    }

    const d = 13 + Math.pow(azar(i * 2.3 + 0.2), 1.35) * 25;
    const [x, z] = aire(j, d);
    if (
      altura(x, z) < 0.45 ||
      enVia(x, z, 2) ||
      techo(x, z) > altura(x, z) + 0.4 ||
      LIMPIO.some(e => Math.hypot(e[0] - x, e[1] - z) < e[2] + 1) ||
      ocupa.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2]) ||
      S.some(h => Math.hypot(h[0] - x, h[1] - z) < 2.9)
    ) {
      continue;
    }

    S.push([x, z, d]);
  }
}

/** Toallas y sillas. */
function sillasYToallas(pon) {
  const blanco = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  const PA = ['#d9534f', '#3e7fb5', '#f0e2c0', '#57a77b', '#e58fb0', '#efb33a', '#5b4f9a'];
  pon(
    new THREE.BoxGeometry(0.8, 0.03, 1.75),
    S.flatMap(([x, z], i) =>
      [
        [0.95, 0.2],
        [-0.4, 1.25],
      ]
        .slice(0, 1 + (i % 2))
        .map(([a, b]) => [x + a, altura(x + a, z + b) + 0.03, z + b, azar(i) * 1.2]),
    ),
    blanco,
    PA,
  );
  {
    const p = new Pieza();
    p.add(new THREE.BoxGeometry(0.52, 0.04, 0.5), '#ffffff', 0, 0.3, 0);
    p.add(new THREE.BoxGeometry(0.52, 0.62, 0.04).rotateX(-0.35), '#ffffff', 0, 0.6, -0.34);
    for (const s of [-0.27, 0.27]) {
      p.add(new THREE.BoxGeometry(0.03, 0.62, 0.03).rotateX(0.6), '#c9ccca', s, 0.26, 0.02);
      p.add(new THREE.BoxGeometry(0.03, 0.62, 0.03).rotateX(-0.6), '#c9ccca', s, 0.26, 0.02);
      p.add(new THREE.BoxGeometry(0.05, 0.03, 0.5), '#c9ccca', s, 0.54, -0.02);
    }

    pon(
      p.geo(),
      S.filter((_, i) => i % 2 === 0).map(([x, z], i) => [
        x - 1,
        altura(x - 1, z - 0.3),
        z - 0.3,
        -PI / 2 + (azar(i) - 0.5) * 1.1,
      ]),
      mv,
      ['#2f6fa8', '#d9534f', '#efece2', '#3a9a6a', '#efb33a'],
    );
  }

  {
    const p = new Pieza();
    p.add(new THREE.BoxGeometry(0.5, 0.34, 0.32), '#ffffff', 0, 0.17, 0);
    p.add(new THREE.BoxGeometry(0.52, 0.06, 0.34), '#f4f2ea', 0, 0.37, 0);
    pon(
      p.geo(),
      S.filter((_, i) => i % 3 === 0).map(([x, z], i) => [x + 0.3, altura(x + 0.3, z - 0.8), z - 0.8, i]),
      mv,
      ['#d83a2e', '#2f62b8', '#3a9a6a'],
    );
  }
}

/** Bañistas sentados y tendidos. */
function banistas(pon) {
  // bañistas: sentados y tendidos
  const gente = (tend, piel, traje, pelo, fem, lj) => {
    const p = new Pieza();
    const k1 = lj ? 1 : 3;
    const k2 = lj ? 4 : 8;
    const e1 = lj ? 5 : 10;
    const e2 = lj ? 4 : 8;

    const cap = (r, l, a, b, c, rx, rz, col) =>
      p.add(new THREE.CapsuleGeometry(r, l, k1, k2).rotateX(rx).rotateZ(rz), col, a, b, c);

    if (tend) {
      cap(0.15, 0.36, 0, 0.19, -0.28, PI / 2, 0, fem ? traje : piel);
      cap(0.15, 0.12, 0, 0.18, 0.02, PI / 2, 0, traje);
      for (const s of [-0.09, 0.09]) {
        cap(0.075, 0.68, s, 0.13, 0.55, PI / 2, 0, piel);
        cap(0.05, 0.42, s * 2.9, 0.12, -0.22, PI / 2, s, piel);
      }

      p.add(new THREE.SphereGeometry(0.12, e1, e2), piel, 0, 0.2, -0.7);
      p.add(new THREE.SphereGeometry(0.128, e1, e2).scale(1, 0.9, 0.9), pelo, 0, 0.185, -0.755);
    } else {
      cap(0.15, 0.32, 0, 0.42, -0.05, -0.18, 0, fem ? traje : piel);
      cap(0.16, 0.08, 0, 0.17, 0, PI / 2, 0, traje);
      for (const s of [-1, 1]) {
        p.add(new THREE.CapsuleGeometry(0.075, 0.36, k1, k2).rotateX(0.95), piel, s * 0.11, 0.3, 0.24);
        p.add(new THREE.CapsuleGeometry(0.06, 0.36, k1, k2).rotateX(-0.75), piel, s * 0.11, 0.25, 0.56);
        p.add(new THREE.CapsuleGeometry(0.048, 0.5, k1, k2).rotateX(-0.95), piel, s * 0.2, 0.5, 0.16);
      }

      p.add(new THREE.SphereGeometry(0.125, e1, e2), piel, 0, 0.84, -0.06);
      p.add(new THREE.SphereGeometry(0.134, e1, e2).scale(1, 0.95, 0.92), pelo, 0, 0.875, -0.09);
      if (fem) {
        p.add(new THREE.CapsuleGeometry(0.075, 0.18, k1, k2), pelo, 0, 0.7, -0.18);
      }
    }

    return p.geo();
  };

  const V = [
    [0, '#b97a52', '#2f62b8', '#241a15', 0], [0, '#d39a72', '#c63a6a', '#3a2519', 1],
    [1, '#a86c46', '#d83a2e', '#1f1714', 0], [1, '#c98c62', '#2ba6a6', '#2c1d16', 1],
    [0, '#8f5a3a', '#f0c52c', '#18120f', 1], [0, '#c08558', '#3a9a6a', '#4a3524', 0],
  ];

  V.forEach((a, k) =>
    pon(
      gente(...a),
      S.filter((_, i) => i % 7 === k).map(([x, z], i) => {
        const u = a[0] ? [0.95, 0.2] : [0.45, 0.75];
        return [
          x + u[0],
          altura(x + u[0], z + u[1]) + (a[0] ? 0.02 : 0),
          z + u[1],
          a[0] ? azar(i * 7) * 1.2 : -PI / 2 + (azar(i) - 0.5) * 1.4,
          0.95 + azar(i * 2.2) * 0.14,
        ];
      }),
      mv,
      null,
      gente(...a, 1),
    ),
  );
}

/** Quitasoles de colores, toallas, sillas y bañistas, todos en instancias. */
export function quitasoles(escena) {
  const ocupa = [
    ...TORRES.map(([z, d]) => [...porZ(z, d), 7]),
    [...porZ(1600, 38), 6],
    ...[1735, 1965].map(z => [...porZ(z, 37), 7]),
    [...porZ(1795, 41), 9],
    [...porZ(1843, 10), 9],
  ];

  repartirSitios(ocupa);

  const pon = (g, L, mt = mv, cols, simple) => {
    if (!L.length) {
      return;
    }

    const I = new THREE.InstancedMesh(g, mt, L.length);
    const m = new THREE.Matrix4();
    const k = new THREE.Color();
    L.forEach(([x, y, z, r, e = 1, inc = 0], i) => {
      I.setMatrixAt(
        i,
        m.compose(
          new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(inc, r, inc * 0.6, 'YXZ')),
          new THREE.Vector3(e, e, e),
        ),
      );
      if (cols) {
        I.setColorAt(i, k.set(cols[i % cols.length]));
      }
    });
    I.computeBoundingSphere();
    I.castShadow = true;
    I.receiveShadow = true;
    escena.add(I);
    if (simple) {
      porDistancia(I, { simple, r1: 32, r2: 330 });
    }
  };

  PAR.forEach(([a, b], k) => {
    const p = new Pieza();
    const R = 1.25;
    const F = (i, r, y) => [Math.cos((i * PI) / 4) * r, y, Math.sin((i * PI) / 4) * r];
    p.cil(0.022, 0.022, 2.15, 0, 0, 0, '#e4e4de', 5);
    for (let i = 0; i < 8; i++) {
      const c = i % 2 ? a : b;

      const tri = (V, c2) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(V.flat(), 3));
        p.add(g, c2);
      };

      const A = F(i, R * 0.55, 2.12);
      const D = F(i + 1, R * 0.55, 2.12);
      const E = F(i, R, 1.8);
      const H = F(i + 1, R, 1.8);
      const t = [0, 2.28, 0];
      tri([t, D, A], c);
      tri([A, D, H, A, H, E], c);
      const e2 = F(i, R, 1.68);
      const h2 = F(i + 1, R, 1.68);
      tri([E, H, h2, E, h2, e2], c);
    }

    p.esf(0.05, 0, 2.31, 0, '#e4e4de', 1, 6);
    pon(
      p.geo(),
      S.filter((_, i) => i % 10 === k).map(([x, z], i) => [
        x,
        altura(x, z) - 0.1,
        z,
        i,
        0.88 + azar(x) * 0.34,
        (azar(z) - 0.5) * 0.26,
      ]),
    );
  });
  sillasYToallas(pon);
  banistas(pon);
}
