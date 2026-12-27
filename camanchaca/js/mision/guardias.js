// El dueño y los pacos: lo que ven y cómo reaccionan.
import { tono } from '../audio/efectos.js';
import { altura } from '../ciudad/relieve.js';
import { alto } from '../nucleo/cuerpos.js';
import { escena } from '../nucleo/escena.js';
import { jugador } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { animar } from '../personajes/animacion.js';
import { seVe } from '../transito/autos.js';
import { parkour } from './emboscadas.js';
import { mision } from './estado.js';
import { dif, hyJ, hyp } from './mision.js';

export const UNI = {
  ropa: '#3f6b4a',
  pant: '#25382c',
  larga: 1,
  gorro: 'jockey',
  cap: '#25382c',
  franja: '#cfe24a',
};

// campo de visión en el piso
export function vista(r, a) {
  const g = new THREE.CircleGeometry(r, 18, PI / 2 - a, a * 2).rotateX(-PI / 2).scale(1, 1, -1);

  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: '#ffd04a',
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  m.renderOrder = 3;
  m.visible = false;
  m.name = 'paseo';
  escena.add(m);
  return m;
}

export function mostrarVista(p, v, c) {
  p.vista.visible = v;
  if (v) {
    p.vista.position.set(p.x, p.y + 0.07, p.z);
    p.vista.rotation.y = p.a;
    p.vista.material.color.set(c);
  }
}

export function ve(o, [r, a]) {
  const d = hyJ(o);
  return d < r && Math.abs(dif(Math.atan2(jugador.x - o.x, jugador.z - o.z), o.a)) < a ? 1 - d / r : 0;
}

export function pito() {
  for (const t of [0, 0.22]) {
    tono(2350, t, 0.16, 0.06);
    tono(2480, t, 0.16, 0.05);
  }
}

export function aY(p) {
  p.y = Math.max(altura(p.x, p.z), alto(p.x, p.z) < altura(p.x, p.z) + 0.55 ? alto(p.x, p.z) : -9);
}

export function aPie(dt) {
  for (const p of mision.pacos) {
    if (!p.g.visible) {
      continue;
    }

    const d = hyp(p, mision.demio);
    if ((d > 25 && !seVe(p.x, p.z, 90)) || d > 95) {
      p.g.visible = false;
      p.x = 1e6;
      continue;
    }

    p.tl = 9;
    if (!p.trepa) {
      p.v = mezclar(p.v, d < 4 ? 0 : 7.5, 1 - Math.exp(-3 * dt));
      p.a = girarHacia(p.a, Math.atan2(mision.demio.x - p.x, mision.demio.z - p.z), 1 - Math.exp(-6 * dt));
    }

    if (p.v < 0.6 && !p.trepa) {
      p.vv = 0;
      aY(p);
      animar(p, dt);
    } else {
      parkour(p, dt, 99);
    }
  }
}
