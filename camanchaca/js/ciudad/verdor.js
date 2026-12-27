// Palmeras, árboles, postes y faroles hechos en Blender: de cerca completos y de lejos en versión liviana.
import { LIVIANO } from '../nucleo/aparato.js';
import { escena } from '../nucleo/escena.js';
import { cargarKit, marcar, pintar } from '../nucleo/kit.js';
import { pinturaConLuz } from '../nucleo/luces.js';
import { THREE } from '../nucleo/motor3d.js';
import { ritmo } from '../nucleo/ritmo.js';

const COLORES = {
  tronco: '#94785c',
  anillo: '#6a4f48',
  base: '#d6d2c8',
  hoja: '#5f9a34',
  hoja2: '#357a3c',
  cogollo: '#a07a34',
  madera: '#7a5236',
  copa: '#4f7f38',
  copa2: '#86a040',
  gris: '#8f8b84',
  cruceta: '#6a5a48',
  aislador: '#3c4a4a',
  metal: '#77787a',
  luz: '#ffe3a8',
  fierro: '#6a3f28',
  verde: '#14584a',
  verde2: '#3f5a4c',
};

const CABEN = { palma: 700, arb: 900, poste: 700, farol: 220, farol2: 90 };
const CERCA = LIVIANO ? 26 : 60; // hasta dónde se ve la versión completa
const PASO = 8; // cada cuántos metros se vuelve a repartir
const puestos = {};
const ultimo = { x: 1e9, z: 1e9 };

export async function cargarVerdor() {
  const kit = await cargarKit('ciudad/adornos.bin');
  const m = pinturaConLuz({ side: THREE.DoubleSide });
  for (const k in CABEN) {
    const mallas = [0, 1].map(nivel => {
      const g = marcar(kit, pintar(kit, k, nivel, COLORES), k, nivel, ['luz']);
      const q = new THREE.InstancedMesh(g, m, CABEN[k]);
      q.castShadow = true;
      q.frustumCulled = false;
      q.count = 0;
      escena.add(q);
      return q;
    });
    puestos[k] = { mallas, L: [] };
  }
}

export function vaciarVerdor() {
  for (const k in puestos) {
    puestos[k].L.length = 0;
  }

  ultimo.x = 1e9;
}

export function plantar(k, x, z, matriz) {
  if (puestos[k].L.length < CABEN[k]) {
    puestos[k].L.push({ x, z, m: matriz.clone() });
  }
}

/** Reparte cada adorno entre la versión completa y la liviana, según qué tan cerca está. */
export function repartirVerdor(x, z) {
  if (Math.hypot(x - ultimo.x, z - ultimo.z) < PASO) {
    return;
  }

  ultimo.x = x;
  ultimo.z = z;
  const r = CERCA * ritmo.lejos;
  for (const k in puestos) {
    const { mallas, L } = puestos[k];
    mallas[0].count = mallas[1].count = 0;
    for (const p of L) {
      const q = mallas[Math.hypot(p.x - x, p.z - z) < r ? 0 : 1];
      q.setMatrixAt(q.count++, p.m);
    }

    for (const q of mallas) {
      q.visible = q.count > 0;
      q.instanceMatrix.needsUpdate = true;
    }
  }
}
