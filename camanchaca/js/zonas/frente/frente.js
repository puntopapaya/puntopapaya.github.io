// Arma el frente de mar.
import { ciudad } from '../../ciudad/datos.js';
import { autoSuelto } from '../../ciudad/lejania.js';
import { extra } from '../../ciudad/letreros.js';
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido } from '../../nucleo/solidos.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { avisos, banda, cel, PLAZA } from './base.js';
import { casasDelFrente } from './casas.js';
import { monumentoEcuestre } from './monumento-ecuestre.js';
import { pavimentosFrente } from './pavimentos.js';

function dentro(q, x, z) {
  let r = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    if (
      q[i][1] > z !== q[j][1] > z &&
      x < ((q[j][0] - q[i][0]) * (z - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]
    ) {
      r = !r;
    }
  }

  return r;
}

export function ajustarFrente() {
  const f = [...banda(1467, 1592, 3), ...banda(1467, 1592, 27).reverse()];
  ciudad.edif = ciudad.edif.filter(
    e => e.torre || !(dentro(f, e.x, e.z) || e.p.some(q => dentro(f, ...q)) || dentro(PLAZA, e.x, e.z)),
  );
}

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const p of cel.values()) {
    const g = p.geo();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(
      g,
      new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    );
    m.castShadow = m.receiveShadow = true;
    m.name = 'frente3d';
    escena.add(m);
  }
}

/** Autos del estacionamiento. */
function autosEstacionados(escena) {
  const mc = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (let i = 0; i < 24; i++) {
    if (azar(i * 3.7) < 0.3) {
      continue;
    }

    const x = 411 + i * 2.9;
    const z = 1358.6;
    if (x > 480) {
      break;
    }

    const k = elegir(azar(i * 19 + 5));
    const m = new THREE.Mesh(detenido(k, color(k, azar(i * 7 + 2))), mc);
    const r = 0.46;
    m.position.set(x, altura(x, z) + 0.05, z);
    m.rotation.y = r;
    m.castShadow = true;
    m.name = 'frente3d';
    escena.add(m);
    autoSuelto(m, k, color(k, azar(i * 7 + 2)));
    solido(
      [
        [-0.85, -2],
        [0.85, -2],
        [0.85, 2],
        [-0.85, 2],
      ].map(([a, b]) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)]),
      altura(x, z) + 1.4,
    );
  }
}

export function frente(escena, nitidez) {
  pavimentosFrente(escena, nitidez);
  monumentoEcuestre();
  casasDelFrente();
  mallasDeVolumen(escena);
  autosEstacionados(escena);
  ciudad.arboles = ciudad.arboles.filter(
    ([x, z]) =>
      !dentro(PLAZA, x, z) && !dentro([...banda(1467, 1592, 3), ...banda(1467, 1592, 27).reverse()], x, z),
  );
  extra.push(letrero => avisos.forEach(letrero));
}
