// Pileta, pérgolas, toldos y tranvía.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { pisable } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { mueblesPaseo, rielX } from '../baquedano/piso.js';
import { JARDINERAS, PRADOS } from './jardines.js';

const p = new Pieza();
const y0 = (x, z) => altura(x, z);
const mad = '#8b7762';
const agua = new THREE.BufferGeometry();

const ma = new THREE.MeshPhongMaterial({
  color: '#3f86cf',
  specular: '#ffffff',
  shininess: 120,
  transparent: true,
  opacity: 0.88,
  side: THREE.DoubleSide,
});

const cg = new Pieza();

function toldosDelTeatro() {
  const piedra = '#6f6c67';

  const borde = (a, b, h = 0.42, w = 0.35, c = piedra) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(L / 5);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      p.caja(L / n + 0.1, h + 0.3, w, x, y0(x, z) - 0.3, z, c, -Math.atan2(b[1] - a[1], b[0] - a[0]));
    }
  };

  for (const g of PRADOS) {
    g.forEach((q, i) => borde(q, g[(i + 1) % g.length]));
  }

  // toldos azules al costado oriente del teatro
  for (let i = 0; i < 4; i++) {
    const x = 27.2 - i * 0.55;
    const z = 76 + i * 4.6;
    const y = y0(x, z);
    for (const u of [-1.5, 1.5]) {
      for (const w of [-1.6, 1.6]) {
        p.cil(0.045, 0.045, 2.3, x + u, y, z + w, '#d9dcde', 6);
      }
    }

    const g = new THREE.CylinderGeometry(0.12, 2.55, 0.85, 4).rotateY(PI / 4);
    p.add(g, i % 2 ? '#2f74c4' : '#3f8bd6', x, y + 2.7, z);

    p.caja(3.4, 0.22, 3.5, x, y + 2.1, z, i % 2 ? '#2a68b0' : '#387fc4');
    p.caja(0.8, 0.8, 2.6, x + 0.9, y, z, '#e9e6df');
    for (let k = 0; k < 4; k++) {
      p.caja(
        0.4,
        0.22,
        0.4,
        x + 0.9,
        y + 0.8,
        z - 0.95 + k * 0.62,
        ['#c8452f', '#e2b23c', '#3f7f5a', '#7a4d8a'][(k + i) % 4],
      );
    }
  }

  for (const [x, z, r] of JARDINERAS) {
    const y = y0(x, z);
    p.add(new THREE.TorusGeometry(r, 0.16, 6, 18).rotateX(PI / 2), '#d9d4c8', x, y + 0.35, z);
    p.cil(r, r, 0.4, x, y, z, '#77716a', 18);
    p.esf(r * 0.8, x, y + 0.5, z, azar(x) < 0.5 ? '#5c7a3f' : '#486631', 0.75, 9);
  }
}

/** Pérgolas y arbustos de flores rojas. */
function arbustosYPergolas() {
  const pergola = (x, z, a = 0) => {
    const y = y0(x, z);
    const s = Math.sin(a);
    const c = Math.cos(a);
    const q = (u, w) => [x + c * u + s * w, z - s * u + c * w];
    for (const u of [-1.1, 1.1]) {
      for (const w of [-2.8, 0, 2.8]) {
        const [X, Z] = q(u, w);
        p.caja(0.14, 2.5, 0.14, X, y, Z, '#4c4a47', a);
      }
    }

    for (let i = 0; i < 12; i++) {
      const [X, Z] = q(0, -3.1 + i * 0.56);
      p.caja(2.9, 0.08, 0.22, X, y + 2.5, Z, mad, a);
    }

    for (const u of [-0.65, 0.65]) {
      const [X, Z] = q(u, 0);
      p.caja(0.55, 0.1, 5, X, y + 0.45, Z, mad, a);
      p.caja(0.4, 0.45, 0.3, X, y, Z, '#4c4a47', a);
    }
  };

  for (const z of [-51, -36, -22, -7, 25, 41]) {
    pergola(-29.5, z);
  }

  for (const z of [-20, -2, 14, 40]) {
    pergola(37.5, z);
  }

  for (const x of [-10.5, 11]) {
    pergola(x, -61.5, PI / 2);
  }

  // arbusto de flores rojas del costado oriente
  for (let i = 0; i < 84; i++) {
    const x = 26.1 + azar(i) * 1.7;
    const z = 2.8 + (i / 84) * 8;
    const k = azar(i + 4);
    p.esf(
      0.2 + k * 0.22,
      x,
      y0(x, z) + 0.22 + azar(i + 9) * 0.5,
      z,
      i % 4 === 0 ? '#4c5f34' : i % 3 ? '#a3222f' : '#7e1a26',
      0.85,
      6,
    );
  }
}

/** Pileta: dos espejos que se abren hacia el sur, con pasarela de tablas. */
function piletaDeLaPlaza(nivel) {
  for (const s of [-1, 1]) {
    const Q = [
      [1.6, 9.5],
      [3.6, 9.5],
      [5.8, 28.3],
      [1.6, 28.3],
    ].map(([u, z]) => [5 + s * u, z]);

    Q.forEach((a, i) => {
      const b = Q[(i + 1) % 4];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      p.caja(
        L + 0.3,
        0.55,
        0.3,
        (a[0] + b[0]) / 2,
        nivel - 0.3,
        (a[1] + b[1]) / 2,
        '#2f62ad',
        -Math.atan2(b[1] - a[1], b[0] - a[0]),
      );
    });
  }

  p.caja(3, 0.3, 19.4, 5, nivel - 0.14, 19, '#8d8272');
  for (let i = 0; i < 48; i++) {
    p.caja(3.02, 0.012, 0.05, 5, nivel + 0.155, 9.5 + i * 0.4, '#5f564b');
  }

  p.caja(3, 0.3, 0.5, 5, nivel - 0.33, 9.08, '#7d7263');
  {
    const caja = (x0, x1, z0, z1, t) =>
      pisable(
        [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ],
        t,
      );

    caja(3.5, 6.5, 9.3, 28.7, nivel + 0.165);
    caja(3.5, 6.5, 8.83, 9.33, nivel - 0.03);
    for (const s of [-1, 1]) {
      pisable(
        [
          [5 + s * 1.5, 9.5],
          [5 + s * 3.7, 9.5],
          [5 + s * 5.9, 28.3],
          [5 + s * 1.5, 28.3],
        ],
        nivel + 0.02,
      );
    }
  } // se camina sobre las tablas, y en el agua hasta los tobillos
}

/** Bancas y tranvía turístico. */
function tranvia() {
  mueblesPaseo(p, y0, mad);
  // tranvía turístico
  if (ciudad.paseo) {
    const x = rielX(132);
    const z = 132;
    const y = y0(x, z);
    const R = '#8c2f23';
    const K = '#a87a45';
    p.caja(2, 0.3, 7.4, x, y + 0.55, z, '#2b2b2b');
    p.caja(2.1, 0.9, 7, x, y + 0.85, z, R);
    for (let i = 0; i < 7; i++) {
      for (const s of [-1, 1]) {
        p.caja(0.1, 1.5, 0.1, x + s * 0.98, y + 1.7, z - 3 + i, K);
      }
    }

    p.caja(2.3, 0.18, 7.8, x, y + 3.2, z, K);
    p.caja(1.5, 0.35, 6.4, x, y + 3.35, z, K);
    for (const u of [-2.2, 2.2]) {
      for (const s of [-1, 1]) {
        p.add(
          new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14).rotateZ(PI / 2),
          '#222',
          x + s * 0.75,
          y + 0.38,
          z + u,
        );
      }
    }

    for (let i = 0; i < 6; i++) {
      p.caja(1.8, 0.1, 0.4, x, y + 1.6, z - 2.6 + i * 1.05, K);
    }
  }
}

/** Agua y chorros de la pileta. */
function chorrosPileta(nivel) {
  const P = [];
  const ch = [];
  for (const s of [-1, 1]) {
    const q = [
      [1.7, 9.7],
      [3.5, 9.7],
      [5.65, 28.1],
      [1.7, 28.1],
    ].map(([u, z]) => [5 + s * u, nivel + 0.12, z]);

    P.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
  }

  agua.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  agua.computeVertexNormals();
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const z = 10.5 + t * 16.8;
      const a = 5 + s * (3.3 + t * 2);
      const g = new THREE.TorusGeometry(1 + t * 0.5, 0.035, 4, 10, PI);
      g.applyMatrix4(new THREE.Matrix4().makeTranslation((a + 5 + s * 1.9) / 2, nivel + 0.1, z));
      ch.push(g);
    }
  }

  ch.forEach(g => cg.add(g, '#eef6fb'));
}

export function mobiliario() {
  toldosDelTeatro();
  arbustosYPergolas();
  // pileta: dos espejos que se abren hacia el sur, con pasarela de tablas
  const nivel = Math.max(y0(5, 10), y0(5, 28)) + 0.12;
  piletaDeLaPlaza(nivel);
  tranvia();
  chorrosPileta(nivel);

  const chorros = new THREE.Mesh(
    cg.geo(),
    new THREE.MeshBasicMaterial({ color: '#eaf4fb', transparent: true, opacity: 0.55 }),
  );

  return { fijo: p.geo(), agua: new THREE.Mesh(agua, ma), chorros };
}
