// Herramientas de la avenida Arturo Prat.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';

export const B = '#f3f1ea';
export const G = '#33373a';
export const MAD = '#9a7048';
export const MAO = '#5b3d28';
export const V = '#3b4f5a';
export const VE = '#3f7d4f';
export const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
export const cel = new Map();
export const aire = new Pieza();
export const avisos = [];

export function P(x, z) {
  const k = Math.floor(x / 120) + ',' + Math.floor(z / 120);
  if (!cel.has(k)) {
    cel.set(k, new Pieza());
  }

  return cel.get(k);
}

export const Q = (x, z, r = 0, p = P(x, z)) => Object.assign(marco(p, x, z, r), { y: altura(x, z), x, z, r });

export const en = (q, u, w) => [
  q.x + u * Math.cos(q.r) + w * Math.sin(q.r),
  q.z - u * Math.sin(q.r) + w * Math.cos(q.r),
];

export function huella(p, a) {
  if (a > 45 && a < 3000) {
    (ciudad.huellas ??= []).push(p);
  }

  return p;
}

export const caj = (q, a, b, c, d, top) =>
  solido(
    huella(
      [
        [a, c],
        [b, c],
        [b, d],
        [a, d],
      ].map(u => en(q, ...u)),
      Math.abs((b - a) * (d - c)),
    ),
    top,
  );

export function rot(q, u, w, y, o) {
  const [x, z] = en(q, u, w);
  avisos.push({ x, z, y, r: q.r, ...o });
}

export const base = (q, a, b, c, d) =>
  Math.max(
    ...[
      [a, c],
      [b, c],
      [b, d],
      [a, d],
    ].map(u => altura(...en(q, ...u))),
  );

export function aspas(q, a, b, x, y, z, k, h = 1.05) {
  const L = b - a;
  const n = Math.max(1, Math.round(L / 1.5));
  const u = L / n;
  for (const e of [0.08, h]) {
    q.caja(L, 0.09, 0.09, x + (a + b) / 2, y + e, z, k);
  }

  for (let i = 0; i <= n; i++) {
    q.caja(0.11, h + 0.1, 0.11, x + a + i * u, y, z, k);
  }

  const l = Math.hypot(u, h - 0.1);
  const t = Math.atan2(h - 0.1, u);
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) {
      q.add(
        new THREE.BoxGeometry(l, 0.07, 0.06).rotateZ(s * t),
        k,
        x + a + (i + 0.5) * u,
        y + h / 2 + 0.06,
        z,
      );
    }
  }
}

export function vent(q, x, y, a, h, z = 0, m = B) {
  q.caja(a + 0.24, h + 0.24, 0.1, x, y - 0.12, z + 0.03, m);
  q.caja(a, h, 0.1, x, y, z + 0.06, V);
  q.caja(0.07, h, 0.1, x, y, z + 0.08, m);
}

export function puerta(q, x, y, k = '#5d3a26', z = 0, a = 1.1) {
  q.caja(a + 0.3, 2.5, 0.1, x, y, z + 0.03, B);
  q.caja(a, 2.35, 0.1, x, y, z + 0.06, k);
}

export const mata = (q, x, y, z, k, r = 0.6) => q.add(new THREE.IcosahedronGeometry(r, 0), k, x, y, z);

// volúmenes por contorno (puntos u,w del marco): prisma, contorno metido hacia adentro, esquinas redondeadas, vidrios y baranda
export const prisma = (q, p, y, h, k) =>
  q.add(
    new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([u, w]) => new THREE.Vector2(u, -w))), {
      depth: h,
      bevelEnabled: false,
    }).rotateX(-PI / 2),
    k,
    0,
    y,
    0,
  );

export function mete(p, d) {
  let a = 0;
  const n = p.length;
  p.forEach((u, i) => {
    const o = p[(i + 1) % n];
    a += u[0] * o[1] - o[0] * u[1];
  });
  const s = Math.sign(a) * d;
  return p.map((c, i) => {
    const A = p[(i + n - 1) % n];
    const E = p[(i + 1) % n];
    const l = Math.hypot(c[0] - A[0], c[1] - A[1]);
    const m = Math.hypot(E[0] - c[0], E[1] - c[1]);
    const x = -(c[1] - A[1]) / l;
    const y = (c[0] - A[0]) / l;
    const X = -(E[1] - c[1]) / m;
    const Y = (E[0] - c[0]) / m;
    const k = s / (1 + x * X + y * Y);
    return [c[0] + (x + X) * k, c[1] + (y + Y) * k];
  });
}

export const perim = (p, paso, f, abierto) =>
  p.forEach((a, i) => {
    if (abierto && i === p.length - 1) {
      return;
    }

    const b = p[(i + 1) % p.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(L / paso));
    const r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, L / n, r, i, j);
    }
  });

export function vidrio(q, p, y, h, paso, cs, m, sem = 0, ab) {
  let i = 0;
  perim(
    p,
    paso,
    (u, w, l, r) => {
      q.caja(l - 0.06, h, 0.08, u, y, w, cs[Math.floor(azar(sem + i++ * 3.7) * cs.length)], r);
      q.caja(0.09, h, 0.12, u + (Math.cos(r) * l) / 2, y, w - (Math.sin(r) * l) / 2, m, r);
    },
    ab,
  );
}

export const lad = (q, r) =>
  Object.assign(marco(P(q.x, q.z), q.x, q.z, q.r + r), { x: q.x, z: q.z, r: q.r + r, y: q.y });

export const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];

export const AZV = ['#3f4f63', '#55677b', '#31404f', '#6f8494', '#46586b', '#8c9ba3'];

// suelo: pintura sobre la malla del terreno
export const baldosas = new Map();

function baldosa(x, z) {
  const ox = ciudad.x0 + Math.floor((x - ciudad.x0) / 100) * 100;
  const oz = ciudad.z0 + Math.floor((z - ciudad.z0) / 100) * 100;
  const k = ox + ',' + oz;
  if (!baldosas.has(k)) {
    const c = document.createElement('canvas');
    c.width = c.height = LIVIANO ? 512 : 1024;
    c.nitido = 1;
    const g = c.getContext('2d');
    if (LIVIANO) {
      g.scale(0.5, 0.5);
    }

    baldosas.set(k, { ox, oz, c, g });
  }

  return baldosas.get(k);
}

export function pinta(q, col, w, d) {
  const T_ = new Set();
  for (const [x, z] of q) {
    T_.add(baldosa(x, z));
  }

  for (const t of T_) {
    const s = 10.24;
    const g = t.g;
    g.beginPath();
    q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo']((u[0] - t.ox) * s, (u[1] - t.oz) * s));
    if (w) {
      g.lineWidth = w * s;
      g.strokeStyle = col;
      g.setLineDash(d ? d.map(v => v * s) : []);
      g.stroke();
    } else {
      g.closePath();
      g.fillStyle = col;
      g.fill();
    }
  }
}

export function pasto(q, k) {
  (ciudad.mapa ??= []).push([q, '#5f7f45']);
  pinta(q, '#688a3f');
  const X = q.map(u => u[0]);
  const Z = q.map(u => u[1]);
  const a = Math.min(...X);
  const b = Math.min(...Z);
  const w = Math.max(...X) - a;
  const d = Math.max(...Z) - b;
  for (const t of new Set(q.map(u => baldosa(...u)))) {
    const g = t.g;
    g.save();
    g.beginPath();
    q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo']((u[0] - t.ox) * 10.24, (u[1] - t.oz) * 10.24));
    g.clip();
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = ['rgba(120,150,75,.45)', 'rgba(66,92,42,.45)', 'rgba(128,112,70,.25)'][i % 3];
      g.fillRect(
        (a + azar(i + k) * w - t.ox) * 10.24,
        (b + azar(i * 1.7 + k) * d - t.oz) * 10.24,
        2 + (i % 5),
        2 + (i % 4),
      );
    }

    g.restore();
  }
}

export function tramo(a, b, paso, f, alto, g = 0.15) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(L / paso));
  const r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    f(Q(a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n, r), L / n, i);
  }

  const m = Q((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r);
  caj(m, -L / 2, L / 2, -g, g, m.y + alto);
}

export const A = (s, d) => [365 + 0.736 * s - 0.677 * d, 1365 + 0.677 * s + 0.736 * d];
export const RA = Math.atan2(0.677, -0.736);

// la palmera que pisaba la ciclovía queda en el pasto
VERDE.push([618.4, 1786.5, 'palma', 1]);
