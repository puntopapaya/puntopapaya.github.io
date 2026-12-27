// Personajes modelados en Blender: carga su malla, que usa el mismo esqueleto que los demás.
import { THREE } from '../nucleo/motor3d.js';

/** Lee el archivo que genera `modelos/ladron.py`. Los datos van en el mismo orden en que se escriben allá. */
export async function cargarEsculpido(nombre) {
  const r = await fetch(`datos/personajes/${nombre}.bin`);
  if (!r.ok) {
    throw new Error(`No se pudo cargar el personaje ${nombre}`);
  }

  const datos = await r.arrayBuffer();
  const [n, indices] = new Uint32Array(datos, 0, 2);
  let lugar = 8;
  const leer = (Tipo, cuantos) => {
    const a = new Tipo(datos.slice(lugar, lugar + cuantos * Tipo.BYTES_PER_ELEMENT));
    lugar += a.byteLength;
    return a;
  };

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(leer(Float32Array, n * 3), 3));
  g.setIndex(new THREE.BufferAttribute(leer(Uint16Array, indices), 1));
  g.setAttribute('normal', new THREE.BufferAttribute(leer(Int8Array, n * 3), 3, true));

  // el color viene como raíz cuadrada, para no perder tonos oscuros
  const color = Float32Array.from(leer(Uint8Array, n * 3), v => (v / 255) ** 2);
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setAttribute('borde', new THREE.BufferAttribute(Float32Array.from(leer(Uint8Array, n)), 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(leer(Uint8Array, n * 4), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(leer(Uint8Array, n * 4), 4, true));
  return g;
}
