// Estacionamiento del paseo.
import { autosLejos } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { VERDE } from '../plaza-prat/jardines.js';
import { banca, lampara, P, Q, rect } from './base.js';
import { BVE, cada, DIEN2, DIENTES, enBoca, PASEL, PSO, PU, PW } from './trazado.js';

function sol(L, w = 0.24, h = 0.17) {
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1];
    const b = L[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / 1.1));
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      P(x, z).caja(
        l / n - 0.025,
        h + 0.1,
        w,
        x,
        altura(x, z) - 0.1,
        z,
        (i + j) % 3 ? '#dedbd2' : '#cfcbc0',
        r,
      );
    }
  }
}

const bo = new Pieza();

/** Caseta y barrera del estacionamiento. */
function casetaDeCobro() {
  const x = 646;
  const z = 2022.5;
  const q = Q(x, z, -PI / 2);
  const y = q.y;
  for (const u of [-1.5, 1.5]) {
    for (const k of [-1.3, 1.3]) {
      q.cil(0.04, 0.04, 2.3, u, y, k, '#d8d8d8', 6);
    }
  }

  q.add(new THREE.ConeGeometry(2.35, 0.9, 4).rotateY(PI / 4), '#f08a3c', 0, y + 2.65, 0);
  q.caja(3.1, 0.3, 0.04, 0, y + 1.95, 1.32, '#e87a2c');
  q.caja(3.1, 2, 0.05, 0, y + 0.1, -1.32, '#ee8238');
  q.caja(0.05, 2, 2.6, -1.52, y + 0.1, 0, '#ee8238');
  q.caja(2.9, 0.08, 0.9, 0, y + 0.8, 0.9, '#7a5a3a');
  q.caja(2.9, 0.7, 0.05, 0, y + 0.1, 1.33, '#2d4f9e');
  for (let i = 0; i < 22; i++) {
    q.caja(
      0.16,
      0.1 + azar(i) * 0.16,
      0.16,
      -1.3 + (i % 11) * 0.26,
      y + 0.88,
      0.68 + Math.floor(i / 11) * 0.36,
      ['#e2492b', '#f3c22f', '#3d8fd6', '#4aa651', '#e85fa0'][i % 5],
    );
  }

  rect(x, z, -PI / 2, 1.55, 1.35, 2.4);
  for (const [u, k, c] of [
    [2.9, 0.6, '#2f9a55'],
    [-2.9, 0.8, '#2a55b8'],
  ]) {
    q.cil(0.03, 0.03, 2.4, u, y, k, '#dcdcdc', 6);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      const b = a + PI / 4;
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [0, 0.5, 0, Math.cos(b) * 1.35, 0, Math.sin(b) * 1.35, Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35],
          3,
        ),
      );
      q.add(g, i % 2 ? '#f2efe8' : c, u, y + 2.05, k);
    }
  }
}

/** Estacionamiento: soleras blancas en zigzag, bolardos negro y amarillo que no frenan a los autos, luminarias, bancas y puesto naranjo. */
export function estacionamiento(escena) {
  sol(DIENTES);
  sol(DIEN2);
  sol([[658, 1879.5], [653, 1884.5], DIENTES[0]]);
  sol([DIENTES[DIENTES.length - 1], [648.4, 2038.5], [652.4, 2044.5]]);
  cada(PASEL, 2.7, (x, z, a, i) => {
    if (enBoca(z, 0.3)) {
      return;
    }

    const y = altura(x, z);
    const t = azar(i * 3.3) < 0.16 ? 0.22 : 0;
    [
      [0, .5, '#1d1e20'], [.5, .16, '#f0b429'], [.66, .1, '#1d1e20'], [.76, .16, '#f0b429'],
      [.92, .06, '#1d1e20'],
    ].forEach(([h, l, c]) =>
      bo.add(
        new THREE.CylinderGeometry(0.055, 0.055, l, 8).translate(0, h + l / 2, 0).rotateZ(t),
        c,
        x,
        y,
        z,
      ),
    );
    bo.cil(0.11, 0.12, 0.05, x, y + 0.03, z, '#1d1e20', 8);
  });
  const g = bo.geo();
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.castShadow = true;
  m.name = 'paseo';
  escena.add(m);
  for (let z = 1896; z < 2036; z += 28) {
    const x = PSO(z) - 0.4;
    const cabe = (w, d) => PSO(w) - Math.max(...BVE.filter(q => Math.abs(q[1] - w) < 3).map(q => q[0])) > d;
    lampara(x, z, 0);
    if (cabe(z + 9, 1.5)) {
      banca(PSO(z + 9) - 0.9, z + 9, -PI / 2);
    }

    if (cabe(z + 16, 1.8)) {
      VERDE.push([PSO(z + 16) - 0.9, z + 16, 'arb', 0.5]);
    }
  }

  casetaDeCobro();
}

/** Autos en diagonal junto a la vereda. */
export function autosEnDiagonal(escena) {
  const cu = new Map();
  for (let i = 0; i + 1 < DIENTES.length / 2; i++) {
    if (azar(i * 7.7) < 0.16 || i > 49) {
      continue;
    }

    const a = DIENTES[i * 2];
    const x = a[0] + PW[0] * 1.2 + PU[0] * 2.45;
    const z = a[1] + PW[1] * 1.2 + PU[1] * 2.45;
    const m = elegir(azar(i * 17 + 3));
    const c = color(m, azar(i * 5 + 1));
    const id = m + c;
    if (!cu.has(id)) {
      cu.set(id, [m, c, []]);
    }

    cu.get(id)[2].push([x, z, -1.05]);
  }

  const mc = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const [m, c, L] of cu.values()) {
    const I = new THREE.InstancedMesh(detenido(m, c), mc, L.length);
    L.forEach(([x, z, r], i) => {
      I.setMatrixAt(i, new THREE.Matrix4().makeRotationY(r).setPosition(x, altura(x, z) + 0.06, z));
      rect(x, z, r, 0.85, 2, 1.4);
    });
    I.castShadow = true;
    escena.add(I);
    autosLejos(I, m, c);
  }
}
