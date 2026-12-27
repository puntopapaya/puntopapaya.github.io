// Vista de la portada: la cámara se acerca despacio a la Torre Reloj.
import { hc, ponerHora } from '../ambiente/hora.js';
import { altura } from '../ciudad/relieve.js';
import { cam, cielo, luzAmbiente, sol } from '../nucleo/escena.js';
import { partida } from '../nucleo/estado.js';

export function portada(t) {
  const an = innerWidth > innerHeight;
  const k = 0.78 + 0.2 * Math.sin(t / 9000);
  const x = 37 - 1.2 * k;
  const z = 14 + 1.8 * k;
  const y = altura(37, 14) + 1.15 + 0.1 * k;
  cam.position.set(x, y, z);
  cam.lookAt(an ? 4.4 : 4, y + (an ? 7.4 : 1.2), an ? -2.6 : -2);
  if (cam.fov !== (an ? 44 : 50)) {
    cam.fov = an ? 44 : 50;
    cam.updateProjectionMatrix();
  }

  if (!portada.on) {
    portada.on = 1;
    ponerHora();
    const u = cielo.material.uniforms;
    if (partida.modo !== 'noche') {
      u.s.value.set(-0.79, partida.modo === 'dia' ? 0.55 : 0.17, -0.61).normalize();
      hc.set(-0.25, partida.modo === 'dia' ? 0.7 : 0.34, 0.95).normalize();
    }

    if (partida.modo === 'sunset') {
      sol.color.set('#ffb070');
      sol.intensity = 3.6;
      luzAmbiente.color.set('#a9b6d2');
      luzAmbiente.intensity = 1.35;
    }
  }
}
