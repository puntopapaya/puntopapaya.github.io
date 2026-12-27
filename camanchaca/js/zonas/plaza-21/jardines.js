// Jardinera, mirador y piscina del hotel.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { alza, AZ, GB, suma } from './base.js';
import { mastil } from './monumentos.js';

function poli(q, h) {
  const s = new THREE.Shape(q.map(([x, z]) => new THREE.Vector2(x, -z)));
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-PI / 2);
}

const p = new Pieza();

const S = [
  [-9, 966],
  [5, 943],
  [24, 961],
  [7, 981],
];

const ax = 19 / 26.2;
const az = 18 / 26.2;
const r = Math.atan2(-az, ax);

/** Jardinera curva. */
function jardinera(y) {
  const c = [6.7, 963];
  p.add(poli(S, 5.4), '#e9e7e1', 0, y - 1, 0);
  p.add(poli(S, 8), '#b9b2a5', 0, y - 8.9, 0);
  const g = S.map(([x, z]) => [c[0] + (x - c[0]) * 1.03, c[1] + (z - c[1]) * 1.03]);
  p.add(poli(g, 0.8), AZ, 0, y + 4.4, 0);
  p.add(
    poli(
      S.map(([x, z]) => [c[0] + (x - c[0]) * 0.97, c[1] + (z - c[1]) * 0.97]),
      0.1,
    ),
    '#4b484b',
    0,
    y + 5.2,
    0,
  );
  p.add(poli(g, 0.9), AZ, 0, y - 0.7, 0);
  for (let i = 0; i < 24; i++) {
    const t = 1.6 + i;
    p.caja(0.42, 2.6, 0.5, 5 + ax * t + az * 0.35, y + 0.2, 943 + az * t - ax * 0.35, '#f4f3ee', r);
  }
}

function pilarAzul(y) {
  // pilar azul con el nombre
  const px = 2.2;
  const pz = 942.4;
  const py = alza(px, pz) - 0.3;
  p.caja(3.4, 10.4, 1.5, px, py, pz, AZ, r);
  solido(
    [
      [px - 1.6, pz - 1.4],
      [px + 1.7, pz + 1.4],
      [px + 0.6, pz + 2.2],
      [px - 2.2, pz - 0.4],
    ],
    py + 10.4,
  );
  for (let i = 0; i < 3; i++) {
    mastil(p, -4.5 - i * 1.7, alza(-6, 938), 937.6 - i * 0.4, 8.5, i === 1);
  }

  solido(S, y + 5.3);
}

/** Terraza y baranda de madera. */
function miradorDeMadera() {
  const Tq = [
    [-78, 951], [-69, 936], [-52, 932], [-41, 936], [-41, 965], [-57, 967], [-68, 964],
  ];

  const ty = Math.max(1.6, ...Tq.map(q => altura(...q))) + 0.5;
  p.add(poli(Tq, ty + 6), '#c4bdb0', 0, -6, 0);
  solido(Tq, ty);
  ciudad.terrazaG = ty;
  Tq.forEach((a, i) => {
    const b = Tq[(i + 1) % Tq.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (i === 3) {
      return;
    }

    p.caja(
      L,
      1,
      0.18,
      (a[0] + b[0]) / 2,
      ty,
      (a[1] + b[1]) / 2,
      '#eceae4',
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
    );
  });
  p.add(poli([
    [-52, 936], [-43, 938], [-43, 961], [-52, 963],
  ], 0.06), '#2f6f6a', 0, ty, 0);
  for (const x of [-51.4, -47.6, -43.6]) {
    p.caja(0.08, 0.03, 22, x, ty + 0.06, 949.5, '#f0f0ea');
  }

  p.caja(9, 1, 0.05, -47.5, ty + 0.05, 949.5, '#e8e8e2');
  return ty;
}

function piscinaDelHotel(ty) {
  const pool = [
    [-75.4, 953.5], [-67.6, 939.5], [-61.5, 939.5], [-66.8, 951.6], [-58.5, 956.4], [-62, 961.6],
  ];

  p.add(
    poli(
      pool.map(([x, z]) => [-67 + (x + 67) * 1.1, 950 + (z - 950) * 1.1]),
      0.1,
    ),
    '#efece4',
    0,
    ty,
    0,
  );
  p.add(poli(pool, 0.06), '#35b3bd', 0, ty + 0.1, 0);
  for (let i = 0; i < 7; i++) {
    const x = -59 + (i % 2) * 2.4;
    const z = 942 + i * 2.2;
    if (i < 5) {
      p.caja(0.7, 0.3, 1.8, x, ty, z, '#f4f3ee');
    }
  }

  suma(GB, [new Pieza(), p], 0, 0, 0, 0); // entrada y estacionamiento
}

/** Jardines, bancas y bolardos de la plaza. */
export function jardinesDeLaPlaza() {
  const y = Math.max(...S.map(q => alza(...q))) - 0.4;
  jardinera(y);
  pilarAzul(y);
  const ty = miradorDeMadera();
  piscinaDelHotel(ty);
}
