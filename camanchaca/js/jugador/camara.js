// La cámara sigue al jugador sin atravesar muros.
import { altura } from '../ciudad/relieve.js';
import { cam } from '../nucleo/escena.js';
import { jugador, partida } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { visible } from '../nucleo/solidos.js';
import { acotar, mezclar } from '../nucleo/utilidades.js';

const cp = new THREE.Vector3();
const ct = new THREE.Vector3();

export function camara(dt) {
  if (jugador.cine) {
    cam.position.set(...jugador.cine.p);
    cam.lookAt(...jugador.cine.q);
    if (Math.abs(cam.fov - 50) > 0.1) {
      cam.fov = 50;
      cam.updateProjectionMatrix();
    }

    return;
  }

  const h = jugador.auto ? 1.35 : 1.55;
  const tx = jugador.x;

  const ty =
    (jugador.cy =
      jugador.auto || Math.abs((jugador.cy ?? 1e9) - jugador.y) > 6
        ? jugador.y
        : mezclar(jugador.cy, jugador.y, 1 - Math.exp(-14 * dt))) + h;

  const tz = jugador.z;
  const c = Math.cos(jugador.pit);
  const d = jugador.dist;
  const X = tx + Math.sin(jugador.yaw) * c * d;
  const Z = tz + Math.cos(jugador.yaw) * c * d;
  const Y = ty + Math.sin(jugador.pit) * d + (jugador.auto ? 0.9 : 0);
  let k = visible(tx, ty, tz, X, Y, Z);
  k = Math.max(0.12, k - 0.06);
  jugador.k = k < (jugador.k ?? 1) ? k : mezclar(jugador.k ?? 1, k, 1 - Math.exp(-4 * dt));
  cp.set(mezclar(tx, X, jugador.k), mezclar(ty, Y, jugador.k), mezclar(tz, Z, jugador.k));
  cp.y = Math.max(cp.y, altura(cp.x, cp.z) + 0.35, 0.5);
  cam.position.copy(cp);
  ct.set(tx, ty, tz);
  cam.lookAt(ct);
  const f =
    62 +
    (jugador.auto ? acotar(Math.abs(jugador.auto.v) * 0.35, 0, 12) : acotar((partida.yo.v - 6) * 2, 0, 9));
  if (Math.abs(cam.fov - f) > 0.1) {
    cam.fov = mezclar(cam.fov, f, 0.08);
    cam.updateProjectionMatrix();
  }
}
