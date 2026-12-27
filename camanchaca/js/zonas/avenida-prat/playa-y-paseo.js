// Recinto infantil, puestos y mirador junto a la playa.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { aire, aspas, B, base, caj, en, G, MAD, MAO, mata, P, pinta, Q, rot } from './base.js';

function puesto(x, z, r, k, juguetes) {
  const q = Q(x, z, r);
  const y = q.y;
  q.caja(2.6, 1, 1, 0, y, 0, k);
  q.caja(2.8, 0.08, 1.2, 0, y + 1, 0, B);
  for (const u of [-1.3, 1.3]) {
    q.cil(0.04, 0.04, 2.5, u, y, -0.5, B, 5);
  }

  q.add(new THREE.BoxGeometry(3, 0.07, 2).rotateX(0.18), k, 0, y + 2.55, 0);
  q.caja(3, 0.3, 0.05, 0, y + 2.1, 1, B);
  for (let i = 0; i < 9; i++) {
    q.add(
      juguetes ? new THREE.SphereGeometry(0.17, 8, 7) : new THREE.BoxGeometry(0.24, 0.3, 0.2),
      ['#e2483d', '#f2c63c', '#38a0c8', '#4fae5c', '#d86ab0'][i % 5],
      -1.1 + i * 0.27,
      y + 1.25 + (juguetes && i % 2 ? 0.3 : 0),
      0.1,
    );
  }

  if (juguetes) {
    for (const [u, c] of [
      [-2.1, '#2f6fc0'],
      [2.2, '#d8332b'],
    ]) {
      q.cil(0.03, 0.03, 2.2, u, y, 0.2, B, 5);
      q.add(new THREE.ConeGeometry(1.1, 0.5, 8), c, u, y + 2.3, 0.2);
    }
  }

  caj(q, -1.3, 1.3, -0.5, 0.5, y + 1.05);
}

const a = 4.8;
const b = 7.6;

/** Recinto infantil con muralla pintada: cielo violeta, mar, arena y palma. */
function recintoInfantil() {
  const q = Q(640.5, 2116);
  const y = base(q, -a, a, -b, b) - 0.1;
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 192;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 130);
  [
    [0, '#2b2a6b'],
    [0.45, '#6a4aa8'],
    [1, '#c79ad6'],
  ].forEach(u => gr.addColorStop(...u));
  g.fillStyle = gr;
  g.fillRect(0, 0, 2048, 192);
  g.fillStyle = '#2f78c4';
  g.beginPath();
  g.moveTo(0, 192);
  for (let x = 0; x <= 2048; x += 8) {
    g.lineTo(x, 122 + Math.sin(x * 0.049) * 7);
  }

  g.lineTo(2048, 192);
  g.fill();
  g.strokeStyle = '#a9d6ee';
  g.lineWidth = 3;
  for (const o of [9, 20]) {
    g.beginPath();
    for (let x = 0; x <= 2048; x += 8) {
      g.lineTo(x, 122 + o + Math.sin(x * 0.049 + o) * 5);
    }

    g.stroke();
  }

  g.fillStyle = '#b9b2a6';
  g.beginPath();
  g.moveTo(0, 192);
  for (let x = 0; x <= 2048; x += 8) {
    g.lineTo(x, 158 + Math.sin(x * 0.021) * 6);
  }

  g.lineTo(2048, 192);
  g.fill();
  for (let i = 0; i < 9; i++) {
    const x = 110 + i * 225;
    const h = 74 + azar(i) * 26;
    g.strokeStyle = '#7a5b34';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x, 172);
    g.quadraticCurveTo(x + 14, 130, x + 8, 172 - h);
    g.stroke();
    g.strokeStyle = i % 2 ? '#8ed13f' : '#5fb84a';
    g.lineWidth = 6;
    for (let k = 0; k < 7; k++) {
      const t = PI + (k * PI) / 6;
      g.beginPath();
      g.moveTo(x + 8, 172 - h);
      g.quadraticCurveTo(
        x + 8 + Math.cos(t) * 24,
        160 - h + Math.sin(t) * 24,
        x + 8 + Math.cos(t) * 46,
        176 - h + Math.sin(t) * 14,
      );
      g.stroke();
    }

    const u = x + 105;
    g.fillStyle = ['#e2483d', '#f2c63c', '#38a0c8'][i % 3];
    g.beginPath();
    g.arc(u, 152, 20, PI, 0);
    g.fill();
    g.fillRect(u - 1.5, 152, 3, 26);
    g.strokeStyle = '#f4f0ff';
    g.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      g.arc(u - 30 + k * 28, 80 - k * 12, 7, PI, 0);
      g.moveTo(u - 16 + k * 28 + 14, 80 - k * 12);
      g.arc(u - 16 + k * 28, 80 - k * 12, 7, PI, 0);
      g.stroke();
    }
  }

  for (const x of [300, 1300]) {
    g.fillStyle = '#f6edc4';
    g.beginPath();
    g.arc(x, 42, 24, 0, 7);
    g.fill();
  }

  g.fillStyle = '#fff';
  for (let i = 0; i < 120; i++) {
    g.fillRect(azar(i) * 2048, azar(i + 0.5) * 70, 2, 2);
  }

  return { q, y, c };
}

/** Toldo tensado y su contorno. */
function toldoCelesteDePlaya(c, nitidez, q, y, escena) {
  const pos = [];
  const uv = [];
  const nor = [];
  const L = (a + b) * 4;

  const es = [
    [-a, b],
    [a, b],
    [a, -b],
    [-a, -b],
  ];

  let s = 0;
  const ge = new THREE.BufferGeometry();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = nitidez;
  es.forEach((p, i) => {
    const o = es[(i + 1) % 4];
    const l = Math.hypot(o[0] - p[0], o[1] - p[1]);
    const A = en(q, ...p);
    const D = en(q, ...o);

    const n = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ][i];

    const u0 = s / L;
    const u1 = (s + l) / L;
    s += l;

    const V4 = [
      [A, 0, u0],
      [D, 0, u1],
      [D, 1, u1],
      [A, 0, u0],
      [D, 1, u1],
      [A, 1, u0],
    ];

    for (const [r, h, u] of V4) {
      pos.push(r[0], y + h * 3 - (h ? 0 : 0.8), r[1]);
      uv.push(u, h);
      nor.push(n[0], 0, n[1]);
    }
  });
  for (const [k, w, n] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['normal', nor, 3],
  ]) {
    ge.setAttribute(k, new THREE.Float32BufferAttribute(w, n));
  }

  const m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
  m.castShadow = true;
  m.name = 'mural';
  escena.add(m);
  for (const [w, d, x, z] of [
    [2 * a + 0.2, 0.22, 0, b],
    [2 * a + 0.2, 0.22, 0, -b],
    [0.22, 2 * b, a, 0],
    [0.22, 2 * b, -a, 0],
  ]) {
    q.caja(w, 0.16, d, x, y + 3, z, '#e9e2f0');
    q.caja(w, 0.05, d > 1 ? d : 0.05, x, y + 3.6, z, G);
    const n = Math.round(Math.max(w, d) / 1.2);
    for (let i = 0; i <= n; i++) {
      q.caja(
        0.05,
        0.6,
        0.05,
        w > d ? -w / 2 + (i * w) / n : x,
        y + 3.05,
        w > d ? z : -d / 2 + (i * d) / n,
        G,
      );
    }
  }

  q.caja(1.5, 2.3, 0.14, -1.5, y, b + 0.06, '#2f62a6');
  q.caja(1, 1.2, 0.5, 1.4, y, b + 0.2, '#3a74b8');
  q.caja(3, 0.3, 3, 0.5, y + 3.4, -3.5, MAD);
}

function mobiliarioDePlaya(q, y) {
  for (const [u, w] of [
    [-0.9, -4.9],
    [1.9, -4.9],
    [1.9, -2.1],
    [-0.9, -2.1],
  ]) {
    q.cil(0.12, 0.14, 5.4, u, y, w, MAO, 7);
  }

  q.add(new THREE.ConeGeometry(2.9, 2.2, 8), '#c2a263', 0.5, y + 6.4, -3.5);
  for (const [u, w, h] of [
    [-2.6, 2, 9.5],
    [1.6, 3, 8.2],
  ]) {
    q.cil(0.07, 0.13, h, u, y, w, '#6b4a2e', 7);
    q.add(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 5).rotateZ(PI / 2), '#6b4a2e', u, y + h * 0.72, w);
    q.add(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 5).rotateZ(PI / 2), '#6b4a2e', u, y + h * 0.88, w);
    q.caja(3, h * 0.22, 0.05, u, y + h * 0.49, w, '#efe8d8');
    q.caja(0.9, 0.5, 0.04, u + 0.5, y + h - 0.55, w, '#1f2226');
  }

  caj(q, -a, a, -b, b, y + 3.1);
  for (let i = 0; i < 22; i++) {
    const e = i % 2 ? 1 : -1;
    const w = -b + (i >> 1) * 1.5;
    if (e < 0) {
      continue;
    }

    const [x, z] = en(q, a + 0.9, w);
    const y2 = altura(x, z);
    mata(q, a + 0.9, y2 + 0.3, w, ['#8a3f7a', '#b8475c', '#4d6f35'][i % 3], 0.5);
  }
}

/** Playa y paseo de Cavancha. */
export function playaYPaseoCavancha(escena, nitidez) {
  const { q, y, c } = recintoInfantil();
  toldoCelesteDePlaya(c, nitidez, q, y, escena);
  mobiliarioDePlaya(q, y);
}

/** Torre de salvavidas, caja a rayas y letrero de la playa. */
export function torreDeSalvavidas() {
  // torre de salvavidas, caja a rayas y letrero de la playa
  const c = Q(584, 2068, 0.4);
  for (let i = 0; i < 6; i++) {
    c.caja(2.6, 0.28, 1.3, 0, c.y + i * 0.28, 0, i % 2 ? '#d22f27' : '#f0c23c');
  }

  c.caja(2.8, 0.1, 1.5, 0, c.y + 1.68, 0, '#8a2a22');
  caj(c, -1.3, 1.3, -0.65, 0.65, c.y + 1.7);
  const l = Q(587, 2077, 1.2);
  for (const u of [-1.35, 1.35]) {
    l.cil(0.06, 0.06, 2.9, u, l.y - 0.2, 0, B, 6);
  }

  l.caja(2.7, 1.8, 0.08, 0, l.y + 0.95, 0, '#1f5fa8');
  rot(l, 0, 0.06, l.y + 1, {
    w: 2.5,
    h: 1.6,
    caja: 0.1,
    t: 'Playa Cavancha',
    s: 'Arena, salvavidas y mar',
    ic: 'ola',
    f: '#1f5fa8',
    c: '#fff',
    k: 's',
  });
}

/** Puestos de playa. */
export function puestosDePlaya() {
  puesto(635, 2020, PI / 2, '#e07b2a', 1);
  puesto(635.2, 2030, PI / 2, '#d8332b', 0);
}

/** Dos sitios preferentes, alineados con los demás. */
export function estacionamientoPreferente() {
  // dos sitios preferentes, alineados con los demás
  for (const i of [58, 59]) {
    const z = 2028.7 + (i - 58) * 2.775;
    const X = 650.4;
    const c = [X, z];
    const u = [Math.cos(0.52), -Math.sin(0.52)];
    const w = [-u[1], u[0]];
    const f = (a, b) => [c[0] + u[0] * a + w[0] * b, c[1] + u[1] * a + w[1] * b];
    pinta([f(-2.3, -1.15), f(2.3, -1.15), f(2.3, 1.15), f(-2.3, 1.15)], '#2a66b4');
    const m = Q(X, z, 0.52 - PI / 2, aire);
    const y = m.y + 0.1;
    const f2 = (w, d, u, e, q = 0) => m.add(new THREE.BoxGeometry(w, 0.03, d).rotateY(q), '#fff', u, y, e);
    m.add(
      new THREE.TorusGeometry(0.46, 0.055, 4, 22, 4.6).rotateX(-PI / 2).rotateY(2.5),
      '#fff',
      -0.08,
      y,
      0.3,
    );
    m.add(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 12), '#fff', -0.12, y, -0.8);
    f2(0.12, 0.75, -0.1, -0.22);
    f2(0.5, 0.11, 0.14, -0.2);
    f2(0.55, 0.12, 0.15, 0.14);
    f2(0.12, 0.55, 0.45, 0.38, 0.3);
    f2(0.3, 0.1, 0.66, 0.64);
  }
}

/** Letras y casa de salvavidas. */
export function letrasYSalvavidas() {
  const q = Q(627.3, 1797.9, 2.12);
  const y = Math.max(q.y, base(q, -7, 7, -0.4, 0.4));
  const K = ['#d8332b', '#ef8a2a', '#f0c23c', '#4fae5c', '#2f8fc8', '#5a5ab8', '#c05aa0'];
  q.caja(16.6, 0.7, 1.7, 0, y - 0.5, 0, '#e4e0d6');

  const F = {
    I: [[0.45, 2.2, 0, 0]],
    Q: [
      [.42, 2.2, -.55, 0], [.42, 2.2, .55, 0], [1.5, .42, 0, 0], [1.5, .42, 0, 1.78],
    ],
    U: [
      [0.42, 2.2, -0.55, 0],
      [0.42, 2.2, 0.55, 0],
      [1.5, 0.42, 0, 0],
    ],
    E: [
      [.42, 2.2, -.45, 0], [1.3, .42, 0, 0], [1.1, .42, -.1, .9], [1.3, .42, 0, 1.78],
    ],
  };

  let x = -7.45;
  [...'IQUIQUE'].forEach((l, i) => {
    const w = l === 'I' ? 1.2 : 2.3;
    x += w / 2;
    for (const [a, h, u, e] of F[l]) {
      q.caja(a, h, 0.6, x + u, y + 0.2 + e, 0, K[i]);
    }

    if (l === 'Q') {
      q.add(new THREE.BoxGeometry(0.38, 0.9, 0.62).rotateZ(0.75), K[i], x + 0.55, y + 0.38, 0.03);
    }

    x += w / 2;
  });
  caj(q, -7.6, 7.6, -0.4, 0.4, y + 2.4);
}

/** Norte de la playa: gradas, baranda de aspas, toldo, pino y mirador. */
export function miradorNorte() {
  const t = Q(386, 1447, 0.5);
  for (const [u, w] of [
    [-1.6, -1.6],
    [1.6, -1.6],
    [1.6, 1.6],
    [-1.6, 1.6],
  ]) {
    t.cil(0.05, 0.05, 2.6, u, t.y - 0.1, w, B, 5);
  }

  t.add(new THREE.ConeGeometry(2.7, 1.1, 4).rotateY(PI / 4), '#f0c23c', 0, t.y + 3, 0);
  t.caja(1.6, 0.7, 0.7, 0, t.y, 0, '#d22f27');
  t.cil(0.04, 0.04, 4.4, 2.4, t.y, 0, B, 5);
  t.caja(1.1, 0.7, 0.04, 2.95, t.y + 3.7, 0, '#d22f27');
  const m = Q(329, 1376, -PI / 2 - 0.5);
  const ym = Math.max(m.y, base(m, -5.5, 5.5, -4, 4)) + 0.3;
  m.caja(11, 4.5, 8, 0, ym - 4.5, 0, '#c4beb1');
  caj(m, -5.5, 5.5, -4, 4, ym);
  aspas(m, -5.4, -1, 0, ym, 3.85, '#2f78c4');
  aspas(m, 1, 5.4, 0, ym, 3.85, '#2f78c4');
  for (const s of [-1, 1]) {
    aspas(marco(P(329, 1376), ...en(m, s * 5.4, 0), m.r + PI / 2), -3.8, 3.8, 0, ym, 0, '#2f78c4');
  }

  for (let i = 0; i < 8; i++) {
    m.caja(1.9, 0.19, 0.42, 0, ym - 0.19 * (i + 1), 4.2 + i * 0.4, '#b7b2a6');
    caj(m, -0.95, 0.95, 4 + i * 0.4, 4.4 + i * 0.4, ym - 0.19 * i);
  }

  for (let i = 0; i < 4; i++) {
    m.caja(3, 0.17, 0.42, 0, ym - 0.17 * (i + 1), -4.2 - i * 0.4, '#b7b2a6');
  }
}
