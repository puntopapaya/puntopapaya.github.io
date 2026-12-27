// Catedral, Aduana, faro, molo y corbeta Esmeralda.
import { focos } from '../ambiente/noche.js';
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { pisable, solido } from '../nucleo/solidos.js';
import { CONTORNO } from './plaza-prat/contorno.js';
import { GRADAS } from './plaza-prat/medidas.js';
import { mobiliario } from './plaza-prat/mobiliario.js';

const B = '#f4f0e6';
const V = '#24343c';
const MAD = '#6a4a34';

function balaustrada(p, w, x, y, z, c, ry = 0) {
  p.caja(w, 0.12, 0.14, x, y + 0.95, z, c, ry);
  p.caja(w, 0.1, 0.14, x, y + 0.08, z, c, ry);
  const n = Math.round(w / 0.45);
  for (let i = 0; i <= n; i++) {
    const o = -w / 2 + (i * w) / n;
    p.caja(0.09, 0.85, 0.09, x + Math.cos(ry) * o, y + 0.12, z - Math.sin(ry) * o, c);
  }
}

function catedral(p) {
  // clásica italiana, dos torres
  p.caja(20, 12, 56, 0, 0, -5, '#e5c98d');
  p.dos(21, 4.5, 56, 0, 12, -5, '#8c8d8a');
  p.caja(28, 11, 14, 0, 0, -18, '#e5c98d');
  p.caja(22, 13, 4, 0, 0, 25, '#efd9a5');
  p.caja(23, 0.8, 5, 0, 12.6, 25.2, B);
  p.dos(13, 4, 4.4, 0, 13.4, 25.2, '#efd9a5');
  p.caja(26, 0.7, 8, 0, 0, 29, '#b9b0a0');
  for (const x of [-4.6, -1.8, 1.8, 4.6]) {
    p.cil(0.5, 0.58, 9.5, x, 0.7, 29.6, B);
    p.caja(1.4, 0.5, 1.4, x, 10.2, 29.6, B);
  }

  p.caja(12.4, 1.2, 4.6, 0, 10.7, 28.4, B);
  for (const x of [-8.2, 8.2]) {
    p.caja(6, 16, 6, x, 0, 25, '#efd9a5');
    p.caja(6.8, 0.6, 6.8, x, 16, 25, B);
    p.caja(4.6, 5, 4.6, x, 16.6, 25, '#efd9a5');
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      p.caja(1.9, 3.4, 0.1, x + Math.sin(a) * 2.3, 17.2, 25 + Math.cos(a) * 2.3, V, a);
    }

    p.caja(5.4, 0.5, 5.4, x, 21.6, 25, B);
    p.esf(2.3, x, 22, 25, '#9aa09c', 0.95);
    p.caja(0.14, 1.8, 0.14, x, 24, 25, '#444');
    p.caja(0.9, 0.14, 0.14, x, 25, 25, '#444');
  }

  p.arco(3, 6, 0.2, 0, 0.7, 27.05, MAD, 0);
  for (const x of [-8.2, 8.2]) {
    p.arco(2, 4.6, 0.2, x, 0.7, 28.05, MAD, 0);
  }

  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      p.caja(0.15, 3.6, 1.6, s * 10.05, 5, -28 + i * 6.4, V);
    }
  }
}

function aduana(p) {
  // casona de dos pisos con corredores
  p.caja(38, 9, 24, 0, 0, 0, '#e9d3a2');
  p.caja(44, 0.4, 30, 0, 9, 0, '#c9bda5');
  p.caja(44, 0.3, 30, 0, 4.4, 0, '#d8c69f');
  p.caja(44, 0.4, 30, 0, 0, 0, '#b3a894');
  p.caja(12, 3, 8, 0, 9.4, 0, '#e9d3a2');
  p.dos(13, 2, 9, 0, 12.4, 0, '#8f8f8a');

  const post = (x, z) => {
    p.caja(0.34, 4.2, 0.34, x, 0.3, z, B);
    p.caja(0.28, 4.4, 0.28, x, 4.7, z, B);
  };

  for (let i = 0; i <= 10; i++) {
    post(-21.6 + i * 4.32, 14.6);
    post(-21.6 + i * 4.32, -14.6);
  }

  for (let i = 1; i < 7; i++) {
    post(-21.6, -14.6 + i * 4.17);
    post(21.6, -14.6 + i * 4.17);
  }

  balaustrada(p, 43, 0, 4.7, 14.6, B);
  balaustrada(p, 43, 0, 4.7, -14.6, B);
  balaustrada(p, 29, 21.6, 4.7, 0, B, Math.PI / 2);
  balaustrada(p, 29, -21.6, 4.7, 0, B, Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    for (const s of [-1, 1]) {
      p.caja(1.5, 3, 0.15, -16.8 + i * 4.8, 0.4, s * 12.05, MAD);
      p.caja(1.5, 2.8, 0.15, -16.8 + i * 4.8, 5, s * 12.05, V);
    }
  }
}

function faro(p) {
  p.cil(4.2, 4.6, 1.2, 0, 0, 0, '#c9c2b4', 20);
  for (let i = 0; i < 6; i++) {
    p.cil(1.15, 1.2, 3.05, 0, 1.2 + i * 3.05, 0, i % 2 ? '#c8372d' : '#f4f1ea', 18);
  }

  p.cil(2.1, 1.7, 0.4, 0, 19.4, 0, '#f4f1ea', 18);
  p.cil(1.05, 1.05, 1.9, 0, 19.8, 0, '#b9dbe0', 12);
  p.add(new THREE.ConeGeometry(1.4, 1.1, 14), '#c8372d', 0, 22.2, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.78;
    const L = Math.hypot(6.5, 17.5);
    const g = new THREE.CylinderGeometry(0.05, 0.05, L, 5);

    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(-Math.cos(a) * 6.5, 17.5, -Math.sin(a) * 6.5).normalize(),
    );

    g.applyQuaternion(q);
    p.add(g, '#3b3b3b', Math.cos(a) * 4.4, 9.4, Math.sin(a) * 4.4);
  }
}

function molo(p) {
  p.cil(3, 3.3, 1, 0, 0, 0, '#bdb6a8', 18);
  p.cil(0.95, 1.6, 9, 0, 1, 0, '#c8372d', 18);
  p.cil(1.7, 1.2, 0.5, 0, 10, 0, '#c8372d', 18);
  p.cil(0.7, 0.7, 1.3, 0, 10.5, 0, '#d98f86', 10);
  p.add(new THREE.ConeGeometry(0.95, 0.8, 12), '#a92c24', 0, 12.2, 0);
}

// casco con proa a +z
const n = 26;
const L = 58;
const sec = [];

/** Mástiles, vergas y jarcias. */
function mastilesCorbeta(p) {
  for (const [z, h] of [
    [16, 27],
    [-2.5, 31],
    [-18, 23],
  ]) {
    p.cil(0.16, 0.36, h, 0, 5, z, '#8a6238', 8);
    [0.42, 0.64, 0.82].forEach((k, i) => {
      const w = 15 - i * 3.8 - (h < 25 ? 3 : 0);
      p.add(
        new THREE.CylinderGeometry(0.12, 0.12, w, 6).rotateZ(Math.PI / 2),
        '#8a6238',
        0,
        5 + h * k,
        z + 0.3,
      );
      p.add(
        new THREE.CylinderGeometry(0.24, 0.24, w * 0.86, 7).rotateZ(Math.PI / 2),
        '#efe8d8',
        0,
        5.32 + h * k,
        z + 0.3,
      );
    });
    p.cil(0.9, 0.8, 0.25, 0, 5 + h * 0.4, z, '#5b4028', 10);
    for (const s of [-1, 1]) {
      for (const o of [-1.6, 0, 1.6]) {
        const a = new THREE.Vector3(s * 4.6, 5.4, z + o * 1.3);
        const b = new THREE.Vector3(0, 5 + h * 0.62, z);
        const d = b.clone().sub(a);

        const g = new THREE.CylinderGeometry(0.035, 0.035, d.length(), 4).applyQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
        );

        a.add(b).multiplyScalar(0.5);
        p.add(g, '#33302c', a.x, a.y, a.z);
      }
    }
  }
}

function corbeta(p) {
  for (let i = 0; i <= n; i++) {
    const t = i / n;

    const f =
      Math.pow(Math.sin(Math.PI * Math.min(1, 0.17 + t * 0.83)), 0.55) *
      (t > 0.7 ? 1 - ((t - 0.7) / 0.3) ** 2 * 0.98 : 1);

    const w = 4.9 * Math.max(0.06, f);
    const z = -L / 2 + t * L;
    const s = 5.2 + 1.3 * (2 * t - 1) ** 2;
    sec.push([
      [-w * 0.3, 0.2, z],
      [-w * 0.85, 1.6, z],
      [-w, 3.4, z],
      [-w * 0.96, s, z],
      [w * 0.96, s, z],
      [w, 3.4, z],
      [w * 0.85, 1.6, z],
      [w * 0.3, 0.2, z],
    ]);
  }

  const tira = (a, b, c) => {
    const P = [];
    for (let i = 0; i < n; i++) {
      const u = sec[i][a];
      const v = sec[i][b];
      const x = sec[i + 1][a];
      const y = sec[i + 1][b];
      P.push(...u, ...x, ...y, ...u, ...y, ...v);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    p.add(g, c);
  };

  tira(0, 1, '#7a3a2c');
  tira(1, 2, '#1c1d20');
  tira(2, 3, '#1c1d20');
  tira(3, 4, '#a5835a');
  tira(4, 5, '#1c1d20');
  tira(5, 6, '#1c1d20');
  tira(6, 7, '#7a3a2c');
  {
    const s = sec[0];
    const P = [];
    for (let i = 1; i < 7; i++) {
      P.push(...s[0], ...s[i], ...s[i + 1]);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    p.add(g, '#1c1d20');
  }

  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      p.caja(0.12, 0.8, 1, s * 4.86, 3.6, -15 + i * 3.7, '#f1ead8');
    }
  }

  p.caja(2, 1.5, 6, 0, 5.2, -6, '#d9cbb0');
  p.cil(0.85, 0.95, 5.5, 0, 5, 1.5, '#23252a', 14);
  p.caja(3, 1.4, 3.5, 0, 5.4, -22, '#7b5637');
  mastilesCorbeta(p);
  p.add(new THREE.CylinderGeometry(0.12, 0.3, 13, 8).rotateX(Math.PI / 2 - 0.3), '#8a6238', 0, 8.6, 33.5);
  p.caja(9, 1.2, 46, 0, -0.9, -1, '#a9a498');
  p.caja(0.06, 1.7, 2.6, 0, 11.6, -29.5, '#d33a30');
  p.caja(0.07, 0.85, 2.6, 0, 12.45, -29.5, '#f7f5ef');
  p.caja(0.08, 0.85, 0.9, 0, 12.45, -28.65, '#27529a');
  p.cil(0.05, 0.05, 8, 0, 5.6, -28.1, '#8a6238', 6);
}

const MODELOS = [
  // x, z, giro, planta sólida [ancho, fondo]
  ...CONTORNO,
  ['catedral', catedral, 283, -249.2, -0.03, [[22, 60, 0, -4]]],
  ['aduana', aduana, -14, -300, 0.24, [[38, 24]]],
  ['faro', faro, -818, -725, 0, [[8, 8]]],
  ['molo', molo, -519, -1516, 0, [[5, 5]]],
  ['corbeta', corbeta, 94, -534, Math.PI - 0.23, [[10, 58]]],
];

export function ponerMonumentos(escena) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const [k, f, x, z, r, sol] of MODELOS) {
    const p = new Pieza();
    f(p);
    const m = new THREE.Mesh(p.geo(), k === 'teatro' ? focos(mat.clone()) : mat);
    const y = Math.max(0.6, altura(x, z));
    m.position.set(x, y, z);
    m.rotation.y = r;
    m.castShadow = m.receiveShadow = true;
    m.name = k;
    escena.add(m);
    const enPlanta = (a, b) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)];
    if (k === 'teatro') {
      GRADAS.forEach(([w, f], i) =>
        pisable(
          [
            [-w / 2, 0],
            [w / 2, 0],
            [w / 2, f],
            [-w / 2, f],
          ].map(q => enPlanta(...q)),
          y + (i + 1) * 0.16,
        ),
      );
    } // se sube caminando por las gradas

    m.updateMatrixWorld(); // altura del techo: mediana de lo que hay sobre la planta

    const cima = (w, d, ox, oz) => {
      const L = [];
      for (const i of [-0.33, 0, 0.33]) {
        for (const j of [-0.33, 0, 0.33]) {
          const a = ox + i * w;
          const b = oz + j * d;

          const c = new THREE.Raycaster(
            new THREE.Vector3(
              x + a * Math.cos(r) + b * Math.sin(r),
              y + 150,
              z - a * Math.sin(r) + b * Math.cos(r),
            ),
            new THREE.Vector3(0, -1, 0),
          ).intersectObject(m)[0];

          if (c && c.point.y > y + 0.5) {
            L.push(c.point.y);
          }
        }
      }

      L.sort((a, b) => a - b);
      return L.length ? L[L.length >> 1] : y + 3;
    };

    for (const [w, d, ox = 0, oz = 0] of sol) {
      solido(
        [
          [-w / 2, -d / 2],
          [w / 2, -d / 2],
          [w / 2, d / 2],
          [-w / 2, d / 2],
        ].map(([a, b]) => {
          a += ox;
          b += oz;
          return [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)];
        }),
        cima(w, d, ox, oz),
      );
    }
  }

  const q = mobiliario();
  const m = new THREE.Mesh(q.fijo, mat);
  m.castShadow = m.receiveShadow = true;
  escena.add(m, q.agua, q.chorros);
}
