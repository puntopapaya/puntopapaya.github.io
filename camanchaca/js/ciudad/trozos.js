// En el teléfono, las piezas grandes se parten en cuadros de terreno: así se dibuja solo lo cercano y lo que se ve.
import { THREE } from '../nucleo/motor3d.js';

const LADO = 48;
const GRANDE = 2500; // triángulos desde los que conviene partir una pieza
const ANCHA = 38; // radio desde el que conviene partirla

/** Parte una malla en una por cuadro de terreno, con los mismos datos, material y posición. */
function partir(o) {
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
  const p = g.attributes.position;
  const celdas = new Map();
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const k = `${Math.floor(x / LADO)},${Math.floor(z / LADO)}`;
    if (!celdas.has(k)) {
      celdas.set(k, []);
    }

    celdas.get(k).push(i);
  }

  for (const L of celdas.values()) {
    const t = new THREE.BufferGeometry();
    for (const n in g.attributes) {
      const { array, itemSize, normalized } = g.attributes[n];
      const a = new array.constructor(L.length * 3 * itemSize);
      L.forEach((i, k) => a.set(array.subarray(i * itemSize, (i + 3) * itemSize), k * 3 * itemSize));
      t.setAttribute(n, new THREE.BufferAttribute(a, itemSize, normalized));
    }

    t.computeBoundingSphere();
    const m = new THREE.Mesh(t, o.material);
    m.name = o.name;
    m.castShadow = o.castShadow;
    m.receiveShadow = o.receiveShadow;
    m.renderOrder = o.renderOrder;
    m.position.copy(o.position);
    m.quaternion.copy(o.quaternion);
    m.scale.copy(o.scale);
    o.parent.add(m);
  }

  o.parent.remove(o);
  o.geometry.dispose();
}

export function trocear(escena) {
  for (const o of [...escena.children]) {
    const fija = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material);
    if (!fija || o.userData.entera || !o.visible) {
      continue;
    }

    const g = o.geometry;
    const n = (g.index ? g.index.count : g.attributes.position.count) / 3;
    if (n < GRANDE || Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute)) {
      continue;
    }

    if (!g.boundingSphere) {
      g.computeBoundingSphere();
    }

    const r = g.boundingSphere.radius;
    if (r > ANCHA && r < 2000) {
      partir(o);
    }
  }
}
