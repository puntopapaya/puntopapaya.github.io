// Trazado del frente de mar.
import { E } from '../../ciudad/ajuste-avenida.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';

export const B = '#f4f3ee';

const EJE = new THREE.CatmullRomCurve3(
  E.filter(q => q[1] > 1300 && q[1] < 1650)
    .sort((a, b) => a[1] - b[1])
    .map(q => new THREE.Vector3(q[0], 0, q[1])),
  false,
  'centripetal',
)
  .getSpacedPoints(400)
  .map(p => [p.x, p.z]);

const L0 = EJE.reduce((a, q, i) => {
  a.push(i ? a[i - 1] + Math.hypot(q[0] - EJE[i - 1][0], q[1] - EJE[i - 1][1]) : 0);
  return a;
}, []);

export const sZ = z => L0[EJE.findIndex(q => q[1] > z)];

// punto a s metros por la avenida y d metros hacia el cerro; (tx,tz) hacia el sur
export function en(s, d) {
  let i = 1;
  while (i < EJE.length - 1 && L0[i] < s) {
    i++;
  }

  const a = EJE[i - 1];
  const b = EJE[i];
  const l = L0[i] - L0[i - 1] || 1;
  const t = (s - L0[i - 1]) / l;
  const tx = (b[0] - a[0]) / l;
  const tz = (b[1] - a[1]) / l;
  return { x: a[0] + (b[0] - a[0]) * t + tz * d, z: a[1] + (b[1] - a[1]) * t - tx * d, tx, tz };
}

export const C0 = [453, 1393];

export function banda(z0, z1, d) {
  const r = [];
  for (let s = sZ(z0); s <= sZ(z1); s += 3) {
    const p = en(s, d);
    r.push([p.x, p.z]);
  }

  return r;
}

export const PLAZA = [...banda(1362, 1444, 3.7), [479.6, 1446], [482.3, 1400], [484, 1362]];
export const FILA = 9.2;
export const cel = new Map();

export function Pz(x, z) {
  const k = Math.floor(x / 120) + ',' + Math.floor(z / 120);
  if (!cel.has(k)) {
    cel.set(k, new Pieza());
  }

  return cel.get(k);
}

export const avisos = [];
