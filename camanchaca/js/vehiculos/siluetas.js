// Versión simple de los autos para verlos de lejos.
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { PI } from '../nucleo/utilidades.js';
import { F, ficha, MODELOS } from './catalogo.js';

// silueta liviana para los autos lejanos; el color lo pone cada instancia
export const FORMAS = Object.keys(F);

export function silueta(f) {
  const i = MODELOS.findIndex(m => m[1] === f);
  const m = ficha(i);
  const s = F[f];
  const a = m.l / 2;
  const p = new Pieza();
  const zA = a - s.cap;
  const zB = zA - s.par;
  const zC = -a + s.fin;
  const zD = -a + s.luna;
  const bk = s.mal || s.belt + s.sub;

  const per = (q, W, c) =>
    p.add(
      new THREE.ExtrudeGeometry(new THREE.Shape(q.map(u => new THREE.Vector2(...u))), {
        depth: W,
        bevelEnabled: false,
      })
        .translate(0, 0, -W / 2)
        .rotateY(-PI / 2),
      c,
    );

  per(
    [
      [-a, 0.3],
      [-a, bk],
      [zA, s.belt],
      [a - 0.1, s.nar],
      [a, 0.3],
    ],
    m.w,
    '#fff',
  );
  per(
    [
      [zD, bk],
      [zC, m.h - 0.05],
      [zB, m.h - 0.05],
      [zA, s.belt],
    ],
    m.w * 0.87,
    '#1b262c',
  );
  p.caja(m.w * 0.85, 0.06, Math.max(0.3, zB - zC), 0, m.h - 0.06, (zB + zC) / 2, '#fff');
  for (const z of m.ejes) {
    p.add(new THREE.CylinderGeometry(m.rr, m.rr, m.w, 9).rotateZ(PI / 2), '#15181a', 0, m.rr, z);
  }

  return p.geo();
}
