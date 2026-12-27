// Dónde toca la banda: la terraza de las gradas del Teatro Municipal.
import { altura } from '../ciudad/relieve.js';
import { THREE } from '../nucleo/motor3d.js';
import { PI } from '../nucleo/utilidades.js';
import { TEATRO } from '../zonas/plaza-prat/medidas.js';

const [TX, TZ, TA] = TEATRO;
export const GIRO = TA - PI;
const FONDO = 6.3; // la banda queda alineada con la fachada, a FONDO metros de las puertas
export const ESC = { x: TX + Math.sin(TA) * FONDO, z: TZ + Math.cos(TA) * FONDO };
export const piso = () => Math.max(0.6, altura(TX, TZ)) + 0.96;

export const lugar = (x, z) => [
  ESC.x + x * Math.cos(GIRO) + z * Math.sin(GIRO),
  ESC.z - x * Math.sin(GIRO) + z * Math.cos(GIRO),
];

export const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

export function malla(p, escena, n) {
  const m = new THREE.Mesh(p.geo(), mat);
  m.name = n;
  m.castShadow = m.receiveShadow = true;
  escena.add(m);
  return m;
}
