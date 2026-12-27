// Los detalles lejanos se cambian por siluetas.
import { LIVIANO } from '../nucleo/aparato.js';
import { THREE } from '../nucleo/motor3d.js';
import { ritmo } from '../nucleo/ritmo.js';
import { MODELOS } from '../vehiculos/catalogo.js';
import { silueta } from '../vehiculos/siluetas.js';

const G = [];
const sil = new Map();
const matS = new THREE.MeshLambertMaterial({ vertexColors: true });
let ux = 1e9;
let uz = 1e9;
let ul = 1; // último acortamiento aplicado

function formaDe(i) {
  const f = MODELOS[i][1];
  if (!sil.has(f)) {
    sil.set(f, silueta(f));
  }

  return sil.get(f);
}

// I: malla de instancias ya armada; simple: geometría lejana; r1: hasta dónde va completa; r2: hasta dónde se ve
export function porDistancia(I, { simple, matS: mS = I.material, color, r1 = 45, r2 = 420 }) {
  const n = I.count;
  const A = I.instanceMatrix.array.slice(0, n * 16);
  const F = new THREE.InstancedMesh(simple, mS, n);
  F.name = I.name;
  F.receiveShadow = I.receiveShadow;
  F.castShadow = false;
  if (color) {
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      F.setColorAt(i, c);
    }
  }

  I.parent.add(F);
  G.push({ I, F, A, n, r1: LIVIANO ? r1 * 0.7 : r1, r2: LIVIANO ? r2 * 0.7 : r2 });
  I.count = F.count = 0;
  I.visible = F.visible = false;
}

export const autosLejos = (I, mod, color) =>
  porDistancia(I, { simple: formaDe(mod), matS, color, r1: 38, r2: 460 });

// un auto suelto usa el mismo recurso con una sola instancia
export function autoSuelto(o, mod, color) {
  o.updateMatrix();
  const I = new THREE.InstancedMesh(o.geometry, o.material, 1);
  I.setMatrixAt(0, o.matrix);
  I.castShadow = true;
  I.name = o.name;
  o.parent.add(I);
  o.parent.remove(o);
  autosLejos(I, mod, color);
  return I;
}

function pon(M, L, A) {
  L.forEach((i, k) => {
    for (let j = 0; j < 16; j++) {
      M.instanceMatrix.array[k * 16 + j] = A[i * 16 + j];
    }
  });
  M.count = L.length;
  M.visible = L.length > 0;
  if (L.length) {
    M.instanceMatrix.needsUpdate = true;
    M.boundingSphere = null;
    M.computeBoundingSphere();
  }
}

// Los detalles de una zona (bancos, faroles, locales) se ocultan cuando quedarían de unos pocos píxeles; lo alto se ve desde más lejos.
const ZONAS = /^(parque|paseo3d|cavancha2v?|cavancha3d|brava3d|frente3d|plaza21|liceo|baquedano.*)$/;
const Z = [];

export function prepararZonas(escena) {
  for (const o of escena.children) {
    if (o.isMesh && !o.isInstancedMesh && o.visible && ZONAS.test(o.name)) {
      const g = o.geometry;
      if (!g.boundingBox) {
        g.computeBoundingBox();
      }

      if (!g.boundingSphere) {
        g.computeBoundingSphere();
      }

      const h = g.boundingBox.max.y - g.boundingBox.min.y;
      const c = g.boundingSphere.center.clone().applyMatrix4((o.updateMatrixWorld(), o.matrixWorld));
      Z.push({
        o,
        x: c.x,
        z: c.z,
        r: g.boundingSphere.radius,
        l: LIVIANO ? Math.min(900, Math.max(240, h * 50)) : Math.max(450, h * 70),
      });
    }
  }
}

export function actualizarLejania(x, z) {
  if (Math.hypot(x - ux, z - uz) < 6 && ul === ritmo.lejos) {
    return;
  }

  ux = x;
  uz = z;
  ul = ritmo.lejos;
  for (const q of Z) {
    q.o.visible = Math.hypot(q.x - x, q.z - z) - q.r < q.l * ul;
  }

  for (const g of G) {
    const c = [];
    const l = [];
    for (let i = 0; i < g.n; i++) {
      const d = Math.hypot(g.A[i * 16 + 12] - x, g.A[i * 16 + 14] - z);
      if (d < g.r1 * ul) {
        c.push(i);
      } else if (d < g.r2 * ul) {
        l.push(i);
      }
    }

    const k = c.join() + '|' + l.join();
    if (k === g.k) {
      continue;
    }

    g.k = k;
    pon(g.I, c, g.A);
    pon(g.F, l, g.A);
  }
}
