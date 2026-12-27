// Carrocerías y ruedas hechas en Blender (modelos/autos.py), pintadas del color de cada auto.
import { cargarKit, marcar, pintar } from '../nucleo/kit.js';
import { THREE } from '../nucleo/motor3d.js';
import { ficha, MODELOS } from './catalogo.js';

const TONOS = {
  vidrio: '#1d2c35',
  negro: '#15181a',
  gris: '#50555a',
  cromo: '#c9cdce',
  patente: '#ecebe4',
  faro: '#fff3d0',
  freno: '#b0151a',
  blanco: '#eef0ec',
  goma: '#17181a',
  llanta: '#c9cdce',
};

let kit;
const hechas = {};

export async function cargarAutos() {
  kit = await cargarKit('autos/autos.bin');
}

/** Carrocería del modelo i; nivel 0 de cerca, 1 a media distancia y 2 de lejos (estos dos ya traen ruedas). */
export function carroceria(i, tinta, nivel = 0) {
  const pieza = MODELOS[i][1];
  return (hechas[`${pieza} ${tinta} ${nivel}`] ||= marcar(
    kit,
    pintar(kit, pieza, nivel, {
      ...TONOS,
      pintura: tinta,
      techo: pieza === 'patrulla' ? TONOS.blanco : tinta,
      oscura: new THREE.Color(tinta).multiplyScalar(0.72),
    }),
    pieza,
    nivel,
    ['faro', 'freno'],
  ));
}

/** Rueda de radio 1. */
export function ruedaDe(i) {
  const { rueda } = ficha(i);
  return (hechas[rueda] ||= pintar(kit, rueda, 0, TONOS));
}

/** Auto estacionado: carrocería y ruedas en una sola malla. */
export function detenido(i, tinta) {
  const m = ficha(i);
  const partes = [carroceria(i, tinta)];
  for (const z of m.ejes) {
    for (const k of [-1, 1]) {
      partes.push(
        ruedaDe(i)
          .clone()
          .scale(m.rr, m.rr, m.rr)
          .translate(k * (m.w / 2 - 0.1), m.rr, z),
      );
    }
  }

  const o = new THREE.BufferGeometry();
  const total = partes.reduce((a, g) => a + g.attributes.position.count, 0);
  const indices = [];
  let base = 0;
  for (const nombre of ['position', 'normal', 'color']) {
    const { array, normalized } = partes[0].attributes[nombre];
    o.setAttribute(nombre, new THREE.BufferAttribute(new array.constructor(total * 3), 3, normalized));
  }

  for (const g of partes) {
    for (const nombre of ['position', 'normal', 'color']) {
      o.attributes[nombre].array.set(g.attributes[nombre].array, base * 3);
    }

    for (const v of g.index.array) {
      indices.push(v + base);
    }

    base += g.attributes.position.count;
  }

  o.setIndex(indices);
  return o;
}
