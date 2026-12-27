// Kits de piezas hechas en Blender: se leen una vez y cada pieza se pinta con los colores que pida el juego.
import { abrir } from './descargas.js';
import { THREE } from './motor3d.js';

const FINO = 8; // las medidas vienen con 12 bits y se usan con 15

/** Lee un kit de `modelos/taller.py`: sus piezas y los datos de todos sus vértices. */
export async function cargarKit(archivo) {
  const { cabecera, columna } = await abrir(archivo);
  const [x, y, z] = ['x', 'y', 'z'].map(c => columna(c));
  const [nx, ny, nz] = ['nx', 'ny', 'nz'].map(c => columna(c));
  const posicion = new Int16Array(x.length * 3);
  const normal = new Int8Array(x.length * 3);
  for (let i = 0; i < x.length; i++) {
    posicion.set([x[i] * FINO, y[i] * FINO, z[i] * FINO], i * 3);
    normal.set([nx[i] * 4, ny[i] * 4, nz[i] * 4], i * 3);
  }

  const kit = {
    ...cabecera,
    posicion,
    normal,
    indices: columna('indices', Uint16Array),
    zona: columna('zona', Uint8Array),
    sombra: columna('sombra', Uint8Array),
  };

  if (cabecera.columnas.hueso) {
    kit.hueso = columna('hueso', Uint8Array);
    kit.peso = columna('peso', Uint8Array);
  }

  return kit;
}

/** Tramo de una pieza en su nivel de detalle: 0 es de cerca y los siguientes son más livianos. */
export function tramo(kit, nombre, nivel = 0) {
  const n = kit.partes[nombre].n;
  const [v0, v, i0, i] = n[Math.min(nivel, n.length - 1)];
  return { v0, v, i0, i };
}

/** Malla de una pieza; colores da el tono de cada zona, y las zonas que ya son un color se usan tal cual. */
export function pintar(kit, nombre, nivel, colores) {
  const t = tramo(kit, nombre, nivel);
  const escala = kit.tope / 32767;
  const pos = new Float32Array(t.v * 3);
  const col = new Float32Array(t.v * 3);
  const tonos = kit.zonas.map(z => new THREE.Color(colores[z] ?? (z[0] === '#' ? z : '#ff00ff')));
  for (let i = 0; i < t.v; i++) {
    const c = tonos[kit.zona[t.v0 + i] & 127];
    const s = kit.sombra[t.v0 + i] / 170;
    col[i * 3] = c.r * s;
    col[i * 3 + 1] = c.g * s;
    col[i * 3 + 2] = c.b * s;
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = kit.posicion[(t.v0 + i) * 3 + k] * escala;
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute(
    'normal',
    new THREE.BufferAttribute(kit.normal.slice(t.v0 * 3, (t.v0 + t.v) * 3), 3, true),
  );
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(kit.indices.slice(t.i0, t.i0 + t.i), 1));
  return g;
}

/** Marca con 1 los vértices de ciertas zonas, por ejemplo las luces que se encienden de noche. */
export function marcar(kit, g, nombre, nivel, zonas) {
  const t = tramo(kit, nombre, nivel);
  const si = kit.zonas.map(z => (zonas.includes(z) ? 1 : 0));
  g.setAttribute(
    'luz',
    new THREE.BufferAttribute(
      Uint8Array.from({ length: t.v }, (_, i) => si[kit.zona[t.v0 + i] & 127]),
      1,
    ),
  );
  return g;
}
