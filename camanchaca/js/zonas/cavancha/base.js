// Herramientas de la península de Cavancha.
import { v } from '../../ciudad/ajuste-avenida.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';

export const B = '#f3f1ea';
export const V = '#33454f';

export function area(q) {
  let a = 0;
  q.forEach((u, i) => {
    const v = q[(i + 1) % q.length];
    a += u[0] * v[1] - v[0] * u[1];
  });
  return a / 2;
}

export const horario = q => (area(q) > 0 ? q : [...q].reverse()); // con z hacia el sur, el exterior de cada arista queda en (dz, -dx)

export function limpio(q, t) {
  // quita vértices que casi no aportan
  q = q.slice();
  for (let s = 1; s && q.length > 4; ) {
    s = 0;
    for (let i = 0; i < q.length && q.length > 4; i++) {
      const a = q[(i + q.length - 1) % q.length];
      const b = q[i];
      const c = q[(i + 1) % q.length];
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
      const d = Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / L;
      if (d < t || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1.1) {
        q.splice(i, 1);
        s = 1;
        i--;
      }
    }
  }

  return q;
}

export function redondo(q, n) {
  for (; n--; ) {
    q = q.flatMap((a, i) => {
      const b = q[(i + 1) % q.length];
      return [
        [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
        [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75],
      ];
    });
  }

  return q;
}

export const adentro = (q, d) =>
  q.map((b, i) => {
    const a = q[(i + q.length - 1) % q.length];
    const c = q[(i + 1) % q.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const m = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const n2 = [(c[1] - b[1]) / m, -(c[0] - b[0]) / m];
    const x = n1[0] + n2[0];
    const z = n1[1] + n2[1];
    const s = Math.min(2, 2 / Math.max(0.6, x * x + z * z));
    return [b[0] - x * s * d, b[1] - z * s * d];
  });

function poner(P, k, n, ...v) {
  for (const p of v) {
    P.P.push(...p);
    P.N.push(...n);
    P.C.push(k.r, k.g, k.b);
  }
}

const C = {};
const col = c => (C[c] = C[c] || new THREE.Color(c));

export function pano_(P, a, b, y0, y1, c, s = 0) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = Math.hypot(dx, dz) || 1;
  const nx = dz / l;
  const nz = -dx / l;
  const A = [a[0] + nx * s, a[1] + nz * s];
  const D = [b[0] + nx * s, b[1] + nz * s];
  const k = col(c);
  const n = [nx, 0, nz];
  poner(
    P,
    k,
    n,
    [A[0], y0, A[1]],
    [D[0], y1, D[1]],
    [D[0], y0, D[1]],
    [A[0], y0, A[1]],
    [A[0], y1, A[1]],
    [D[0], y1, D[1]],
  );
}

export const faja = (P, q, y0, y1, c) => q.forEach((a, i) => pano_(P, a, q[(i + 1) % q.length], y0, y1, c));

export function tapa(P, q, y, c) {
  const v = q.map(u => new THREE.Vector2(...u));
  for (const t of THREE.ShapeUtils.triangulateShape(v, [])) {
    let [i, j, k] = t;
    if ((q[j][1] - q[i][1]) * (q[k][0] - q[i][0]) - (q[j][0] - q[i][0]) * (q[k][1] - q[i][1]) < 0) {
      [j, k] = [k, j];
    }

    poner(P, col(c), [0, 1, 0], ...[i, j, k].map(o => [q[o][0], y, q[o][1]]));
  }
}

export const ES = v(7, [728, 278], [878, 325], [858, 420], [836, 482], [792, 585], [578, 458]);

export function bocaEnt(x, z) {
  const a = x - 615.3;
  const b = z - 2296.7;
  const S = -0.939 * a - 0.344 * b;
  const d = -0.344 * a + 0.939 * b;
  return S < 31 && Math.abs(d) < 11;
}

export const cel = new Map();

export function cg(x, z) {
  const k = Math.floor(x / 260) + ',' + Math.floor(z / 260);
  if (!cel.has(k)) {
    cel.set(k, [new Pieza(), new Pieza()]);
  }

  return cel.get(k);
}

export const alza = (x, z) => Math.max(0.6, altura(x, z));

export const caja = (x, z, r, a, b, z0, z1, top) =>
  solido(
    [
      [a, z0],
      [b, z0],
      [b, z1],
      [a, z1],
    ].map(([u, w]) => [x + u * Math.cos(r) + w * Math.sin(r), z - u * Math.sin(r) + w * Math.cos(r)]),
    top,
  );

export const suma = (G_, L, x, y, z, r) =>
  L.forEach((Q, i) => {
    if (!Q.P.length) {
      return;
    }

    const v = Q.geo().applyMatrix4(new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z)).attributes;
    for (const [d, s] of [
      [G_[i].P, v.position.array],
      [G_[i].N, v.normal.array],
      [G_[i].C, v.color.array],
    ]) {
      for (let j = 0; j < s.length; j++) {
        d.push(s[j]);
      }
    }
  });

export const cr = 2.45;
export const cx = 561;
export const cz = 2318.5;
export const L2 = (x, z, r, u, w) => [
  x + u * Math.cos(r) + w * Math.sin(r),
  z - u * Math.sin(r) + w * Math.cos(r),
];
export const enCas = (u, w) => L2(cx, cz, cr, u, w);

// Terrado y Hilton, en la rotonda
export const tr = -0.86;
export const libre = new Pieza();
export const vl = new Pieza();

// rejas y muros largos: a lo largo de una línea
export function linea(q, h, f, paso = 2.4) {
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i];
    const b = q[i + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(L / paso));
    const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = ((b[1] - a[1]) / L) * 0.15;
    const nz = (-(b[0] - a[0]) / L) * 0.15;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      f(x, alza(x, z) - 0.1, z, r, L / n, j);
    }

    solido(
      [
        [a[0] + nx, a[1] + nz],
        [b[0] + nx, b[1] + nz],
        [b[0] - nx, b[1] - nz],
        [a[0] - nx, a[1] - nz],
      ],
      Math.min(alza(...a), alza(...b)) + h,
    );
  }
}

// rotonda: disco celeste de mosaico rodeado de césped
export const RT = [572, 2483];
export const med = [];

export function dentro(q, x, z) {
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
