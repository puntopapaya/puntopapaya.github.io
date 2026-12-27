// Quita lo que quedaría dentro de edificios y piscinas.
import { ciudad } from '../../ciudad/datos.js';
import { FAROLES, VERDE } from '../plaza-prat/jardines.js';
import { dentro, ES } from './base.js';
import { casinoZ } from './cavancha.js';

// después de poner el parque: saca palmeras y árboles que cayeron sobre lo construido
export function despejar() {
  const [cx, cz, r] = casinoZ;
  const L = (u, w) => [cx + u * Math.cos(r) + w * Math.sin(r), cz - u * Math.sin(r) + w * Math.cos(r)];

  const Z = [
    [L(-33, -54), L(33, -54), L(33, 6), L(-33, 6)],
    ES,
    [
      [688, 2256],
      [762, 2280],
      [727, 2388],
      [653, 2364],
    ],
    [
      [714, 1822],
      [728, 1822],
      [728, 1914],
      [714, 1914],
    ],
    [
      [728, 1921],
      [741, 1921],
      [741, 1959],
      [728, 1959],
    ],
    [
      [736, 2008],
      [772, 2008],
      [772, 2046],
      [736, 2046],
    ],
    [
      [590, 2446],
      [618, 2440],
      [628, 2462],
      [600, 2476],
    ],
    [
      [2, 2445],
      [80, 2445],
      [80, 2500],
      [2, 2500],
    ],
  ];

  const fuera = q => Z.some(p => dentro(p, q[0], q[1]));
  ciudad.arboles = ciudad.arboles.filter(q => !fuera(q) && Math.hypot(q[0] - 572, q[1] - 2483) > 15);
  for (const A of [VERDE, FAROLES]) {
    for (let i = A.length; i--; ) {
      if (fuera(A[i])) {
        A.splice(i, 1);
      }
    }
  }

  for (const [u, w] of [
    [-30, 5.4],
    [30, 5.4],
    [-9, 5.4],
    [9, 5.4],
  ]) {
    FAROLES.push([...L(u, w), 1]);
  }
}
