// Parte visible de la ciudad: el recorrido de la misión y las calles activadas.
import { avisar } from '../interfaz/avisos.js';
import { ciudad } from './datos.js';

/**
 * Calles principales abiertas además del recorrido. Para activar una, se agrega su nombre
 * tal como aparece en los datos; por ejemplo, 'AVENIDA HEROES DE LA CONCEPCION'.
 */
const CALLES_ACTIVAS = [];

/** Metros visibles a cada lado del recorrido y de cada calle activada. */
const ANCHO = 130;
const ANCHO_CALLE = 70;

/** Metros que quedan entre el borde de lo visible y el punto donde se detiene el jugador. */
const MARGEN = 55;

/** Desde aquí hacia el sur se ve todo el lado del mar: playas, paseo y península. */
const INICIO_COSTANERA = 985;

/** Plaza Prat, Paseo Baquedano y la costanera hasta Bajo Molle. */
const RECORRIDO = [
  [25, -45], [25, 60], [43, 150], [43, 900], [88, 985], [418, 1404],
  [668, 1843], [661, 2155], [586, 2382], [578, 2440], [534, 2659], [559, 2730],
  [608, 2804], [1048, 3167], [1197, 3344], [1359, 3568], [1866, 4463], [1911, 4607],
  [2021, 4859], [2369, 5450], [2412, 5546], [2432, 5666], [2455, 6199], [2370, 6681],
  [2390, 6862], [2668, 7547], [2616, 7920], [2611, 8800],
];

let abiertas = [];

/** Distancia de un punto a una línea quebrada y si cae a la derecha, que hacia el sur es el lado del mar. */
function medir(linea, x, z) {
  let d = Infinity;
  let derecha = false;
  for (let i = 1; i < linea.length; i++) {
    const [ax, az] = linea[i - 1];
    const dx = linea[i][0] - ax;
    const dz = linea[i][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const lejos = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (lejos < d) {
      d = lejos;
      derecha = dx * (z - az) - dz * (x - ax) > 0;
    }
  }

  return { d, derecha };
}

/** ¿El punto está en la parte abierta de la ciudad? El margen positivo la achica y el negativo la agranda. */
export function enRecorrido(x, z, margen = 0) {
  const { d, derecha } = medir(RECORRIDO, x, z);
  return (
    d < ANCHO - margen ||
    (derecha && z > INICIO_COSTANERA) ||
    abiertas.some(calle => medir(calle.p, x, z).d < ANCHO_CALLE - margen)
  );
}

/** Impide salir de la parte abierta y avisa por qué. */
export function calleCerrada({ x, z }) {
  if (enRecorrido(x, z, MARGEN)) {
    return false;
  }

  avisar('Esta calle todavía está cerrada', 2);
  return true;
}

/** Deja solo las calles, casas, manzanas y árboles de la parte abierta. */
export function recortarCiudad() {
  abiertas = ciudad.calles.filter(c => CALLES_ACTIVAS.includes(c.nom));

  const toca = ({ p }) => p.some(([x, z]) => enRecorrido(x, z));
  ciudad.calles = ciudad.calles.filter(toca);
  ciudad.manzanas = ciudad.manzanas.filter(toca);
  ciudad.edif = ciudad.edif.filter(e => enRecorrido(e.x, e.z));
  ciudad.arboles = ciudad.arboles.filter(([x, z]) => enRecorrido(x, z));

  const visibles = new Set(ciudad.calles);
  for (const nodo of ciudad.nodos.values()) {
    const quedan = nodo.a.filter(([calle]) => visibles.has(calle));
    nodo.cortado = quedan.length < nodo.a.length;
    nodo.a = quedan;
  }
}

/** Saca de la escena las piezas hechas a mano que quedan fuera de la parte abierta y libera su memoria. */
export function quitarLejanas(escena) {
  const MAYOR = 300; // el suelo, el mar y los cerros son más grandes y siempre se ven
  for (const o of [...escena.children]) {
    if (!o.isMesh || o.isInstancedMesh) {
      continue;
    }

    if (!o.geometry.boundingSphere) {
      o.geometry.computeBoundingSphere();
    }

    const { center, radius } = o.geometry.boundingSphere;
    const [x, z] = [center.x + o.position.x, center.z + o.position.z];
    if (radius < MAYOR && !enRecorrido(x, z, -radius * 0.3)) {
      escena.remove(o);
      o.geometry.dispose();
    }
  }
}
