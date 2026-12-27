// Arma la Playa Cavancha.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import {
  algas,
  arriendoDeKayaks,
  basurerosYArcos,
  glorieta,
  lagunaDeCamellos,
  postesDeLuz,
  torresDeSalvavidas,
  tractor,
} from './arena.js';
import { cel, porZ } from './base.js';
import { lanchasYFlota } from './lanchas.js';
import { quitasoles } from './quitasoles.js';

export let orilla = null; // puntos de la línea del agua, de norte a sur

const ORI = () =>
  (orilla ??= new THREE.CatmullRomCurve3(
    ciudad.cav.agua.map(u => new THREE.Vector3(u[0], 0, u[1])),
    false,
    'centripetal',
  )
    .getPoints(260)
    .map(p => [p.x, p.z]));

const mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const p of cel.values()) {
    const g = p.geo();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mt);
    m.castShadow = m.receiveShadow = true;
    m.name = 'cavancha3d';
    escena.add(m);
  }
}

export function playaCavancha(escena) {
  if (!ciudad.cav) {
    return;
  }

  ORI();
  torresDeSalvavidas();
  postesDeLuz();
  basurerosYArcos();
  tractor();
  arriendoDeKayaks();
  algas();
  lagunaDeCamellos();
  glorieta();
  lanchasYFlota(escena);
  quitasoles(escena);
  mallasDeVolumen(escena);
}

export function letrerosPlaya(letrero) {
  if (!ciudad.cav) {
    return;
  }

  ORI();

  const pon = (zz, d, r, o) => {
    const [x, z] = porZ(zz, d);
    for (const s of [0, PI]) {
      letrero({
        x: x + Math.sin(r + s) * 0.05,
        z: z + Math.cos(r + s) * 0.05,
        y: altura(x, z) + 1,
        r: r + s,
        w: 2.5,
        h: 1.3,
        ...o,
      });
    }
  };

  pon(1575, 40, PI / 2, { t: 'Quitasoles', s: 'arriendo · bajada', f: '#f4f2ea', c: '#1f4fa8' });
  pon(1790, 46, PI / 2, { t: 'Kayak', s: 'y banano', f: '#efcf2f', c: '#22262a' });
  pon(1925, 40, PI / 2, { t: 'Quitasoles', s: 'arriendo · bajada', f: '#f4f2ea', c: '#1f4fa8' });
}
