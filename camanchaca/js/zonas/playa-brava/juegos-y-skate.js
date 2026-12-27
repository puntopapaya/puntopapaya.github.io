// Juegos infantiles, skatepark y plaza de aguas.
import { altura } from '../../ciudad/relieve.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { chorros, G, P, Q } from './base.js';
import { sendaPlaya, punto, PILA, SKATE } from './trazado.js';

// juegos infantiles con velas
function juego(s, d, g, C) {
  const q = Q(s, d, g);
  const y = q.y;
  for (const [u, w] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    q.cil(0.09, 0.09, 3, u, y, w, C[0], 6);
  }

  q.caja(2.2, 0.14, 2.2, 0, y + 1.35, 0, C[1]);
  q.add(new THREE.ConeGeometry(1.8, 1.1, 4).rotateY(PI / 4), C[2], 0, y + 3.5, 0);
  q.add(new THREE.BoxGeometry(0.8, 0.1, 3.4).rotateX(0.43), C[3], 0, y + 0.72, 2.55);
  for (const e of [-0.42, 0.42]) {
    q.add(new THREE.BoxGeometry(0.07, 0.3, 3.4).rotateX(0.43), C[1], e, y + 0.86, 2.55);
  }

  for (let i = 0; i < 5; i++) {
    q.caja(0.8, 0.06, 0.08, 0, y + 0.22 + i * 0.25, -1.25, G);
  }

  for (const e of [-1.1, 1.1]) {
    q.caja(0.06, 0.7, 2.1, e, y + 1.5, 0, C[1]);
  }
}

function columpio(s, d, g, c) {
  const q = Q(s, d, g);
  const y = q.y;
  for (const u of [-2.2, 2.2]) {
    for (const w of [-0.8, 0.8]) {
      q.add(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 6).rotateX(-w * 0.38), c, u, y + 1.25, w * 0.6);
    }
  }

  q.caja(4.6, 0.1, 0.1, 0, y + 2.5, 0, c);
  for (const u of [-1, 1]) {
    for (const e of [-0.22, 0.22]) {
      q.caja(0.025, 1.9, 0.025, u + e, y + 0.6, 0, '#777');
    }

    q.caja(0.5, 0.06, 0.24, u, y + 0.56, 0, '#2b2e30');
  }
}

function vela(s, d, a, b, h, c) {
  const V = [
    [-a, -b, h + 0.9],
    [a, -b, h],
    [a, b, h + 1],
    [-a, b, h - 0.1],
  ].map(([u, w, k]) => {
    const [x, z] = punto(s + u, d + w);
    const y = altura(...punto(s, d));
    P(x, z).cil(0.08, 0.12, k + 0.3, x, y - 0.2, z, '#e9e9e4', 7);
    return [x, y + k, z];
  });

  const g = new THREE.BufferGeometry();
  const N = 6;

  const pt = (i, j) => {
    const f = i / N;
    const e = j / N;
    const sag = Math.sin(f * PI) * Math.sin(e * PI) * 0.5;
    return [0, 1, 2].map(
      k => mezclar(mezclar(V[0][k], V[1][k], f), mezclar(V[3][k], V[2][k], f), e) - (k === 1 ? sag : 0),
    );
  };

  const A = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      A.push(
        ...pt(i, j),
        ...pt(i, j + 1),
        ...pt(i + 1, j),
        ...pt(i + 1, j),
        ...pt(i, j + 1),
        ...pt(i + 1, j + 1),
      );
    }
  }

  g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3));
  P(...punto(s, d)).add(g, c);
}

const CJ = [
  ['#d23c33', '#f0b429', '#2f6fb0', '#e8772e'],
  ['#2f7f4a', '#e8772e', '#d23c33', '#f0c53a'],
  ['#2f6fb0', '#d23c33', '#f0b429', '#3a9a58'],
];

/** Juegos, columpios, velas de sombra y barco de madera. */
export function juegosInfantiles() {
  juego(-33, 25, 0, CJ[0]);
  juego(-10, 30, 1, CJ[1]);
  juego(12, 25, 2.4, CJ[2]);
  columpio(-22, 33, 0, '#d23c33');
  columpio(0, 21, 0, '#2f6fb0');
  vela(-33, 26, 7, 5.5, 4.6, '#e6dcc4');
  vela(-9, 28, 8, 6, 5.1, '#d8ccb0');
  vela(13, 26, 6.5, 5, 4.5, '#2f5f9a');
  juego(917, 31, 0.5, CJ[0]);
  juego(929, 32, 2, CJ[1]);
  columpio(922, 25, 0, '#e8772e');
  const q = Q(893, 30, 0.35);
  const y = q.y;
  for (let i = 0; i < 6; i++) {
    q.caja(
      2.6 + Math.sin(i * 0.6) * 0.7,
      0.5,
      1.5,
      0,
      y + 0.1,
      -3.8 + i * 1.5,
      i % 2 ? '#7a4a2c' : '#8d5a36',
    );
  }

  for (const e of [-1.7, 1.7]) {
    q.add(new THREE.BoxGeometry(0.18, 1.1, 9), '#6b3f25', e, y + 1, 0);
  }

  q.cil(0.11, 0.16, 7, 0, y + 0.5, 0, '#7a5236', 7);
  q.add(new THREE.CylinderGeometry(0.09, 0.12, 7.5, 6).rotateX(1.05), '#8d5a36', 0, y + 3, -6.5);
  q.caja(3.6, 0.1, 0.1, 0, y + 5.4, 0, '#7a5236');
  q.add(new THREE.BoxGeometry(3.2, 2.6, 0.05), '#e9e2cf', 0, y + 4, 0); // barco de madera
}

const GR = '#b4b2ab';

function copa(s, d, r, h = 1.5) {
  const [x, z] = punto(s, d);

  const g = new THREE.LatheGeometry(
    [
      [r + 3.1, -0.3],
      [r + 1.9, h * 0.55],
      [r + 1.1, h],
      [r, h],
      [r - 0.5, h * 0.52],
      [r - 1.4, h * 0.2],
      [r - 2.6, 0.1],
      [0.01, 0.07],
    ].map(u => new THREE.Vector2(...u)),
    30,
  );

  P(x, z).add(g, GR, x, altura(x, z), z);
  P(x, z).add(
    new THREE.TorusGeometry(r + 0.02, 0.05, 5, 34).rotateX(PI / 2),
    '#7f8a8c',
    x,
    altura(x, z) + h,
    z,
  );
}

function cuarto(s, d, g, w, h, c) {
  const q = Q(s, d, g);
  const S = new THREE.Shape();
  S.moveTo(0, 0);
  S.lineTo(h * 1.7, 0);
  for (let i = 0; i <= 7; i++) {
    const t = ((i / 7) * PI) / 2.15;
    S.lineTo(h * 1.7 - Math.sin(t) * h * 1.35, h - Math.cos(t) * h);
  }

  S.lineTo(0, h);
  q.add(
    new THREE.ExtrudeGeometry(S, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2),
    c,
    0,
    q.y - 0.05,
    0,
  );
}

/** Rampas y cajones. */
function rampas() {
  for (const [s, d, g, w, h, l] of [
    [196, 26, 0, 3, .5, 5], [128, 27, .4, 2.4, .6, 4], [188, 47, .2, 3.4, .45, 4],
    [164, 47, 0, 1.2, .5, 6], [122, 38, 1, 2, .7, 3.6],
  ]) {
    const q = Q(s, d, g);
    q.caja(w, h, l, 0, q.y, 0, '#9d9b95');
    q.caja(w + 0.1, 0.07, l + 0.1, 0, q.y + h, 0, '#c9c7bf');
    for (const e of [-1, 1]) {
      q.add(
        new THREE.BoxGeometry(w, 0.12, 2.2).rotateX(e * 0.32),
        '#a8a69f',
        0,
        q.y + h * 0.5,
        e * (l / 2 + 0.95),
      );
    }
  }

  for (const [s, d, g] of [
    [199, 40, 0.2],
    [146, 20, 0],
    [125, 46, 0.1],
  ]) {
    const q = Q(s, d, g);
    q.caja(5, 0.07, 0.07, 0, q.y + 0.5, 0, '#c74a34');
    for (const u of [-2, 0, 2]) {
      q.caja(0.06, 0.5, 0.06, u, q.y, 0, '#c74a34');
    }
  }
}

/** Muros con manchas de color, sin copiar ningún rayado real. */
function murosDeColor() {
  for (let i = 0; i < 26; i++) {
    const t = PI * (0.12 + (i / 25) * 0.76);
    const s = SKATE[0] - Math.cos(t) * 54;
    const d = SKATE[1] + Math.sin(t) * 22.6;
    const q = Q(s, d);
    if (i > 21 || i < 2) {
      continue;
    }

    const g = Math.atan2(-Math.cos(t) * 22.6, Math.sin(t) * 54);
    q.caja(5.2, 1.15, 0.28, 0, q.y - 0.1, 0, '#d9d6cd', -g * 1);
    if (i % 2) {
      q.caja(
        2.6,
        0.7,
        0.32,
        0.4,
        q.y + 0.15,
        0,
        ['#5a62a8', '#c9566b', '#d99a3a', '#3f9a94', '#8a5aa0'][i % 5],
        -g,
      );
    }
  }
}

/** Pérgola con puntales turquesa. */
function pergolaTurquesa() {
  for (let i = 0; i <= 15; i++) {
    const t = PI * (0.22 + (i / 15) * 0.56);
    const q = Q(SKATE[0] - Math.cos(t) * 50, SKATE[1] + Math.sin(t) * 19.5);
    const g = -Math.atan2(-Math.cos(t) * 19.5, Math.sin(t) * 50);
    for (let j = 0; j < 4; j++) {
      q.caja(4.6, 0.1, 0.34, 0, q.y + 3.5 + j * 0.1, -1.6 + j * 0.95, '#6b4630', g);
    }

    if (i % 2 === 0) {
      q.add(new THREE.BoxGeometry(0.6, 4.6, 0.3).rotateX(-0.36), '#2f9a8c', 0, q.y + 1.8, 1.1);
      q.caja(1, 0.7, 1.2, 0, q.y - 0.1, 1.9, '#c9c6be');
    }
  }

  {
    const q = Q(206, 15.6);
    for (let u = -6; u <= 6; u += 0.3) {
      q.caja(0.05, 1.1, 0.05, u, q.y, 0, '#2a5a43');
    }

    q.caja(12.2, 0.09, 0.09, 0, q.y + 1.1, 0, '#2a5a43');
  }
}

/** Skatepark: fuentes, rampas, cajones y pérgola con puntales turquesa. */
export function skatepark() {
  copa(178, 37, 9, 1.7);
  copa(152, 30, 7, 1.4);
  copa(136, 41, 6, 1.2);
  cuarto(206, 32, 0, 14, 1.9, '#aeaca5');
  cuarto(114, 33, PI, 13, 1.8, '#aeaca5');
  cuarto(165, 18.5, -PI / 2, 12, 1.3, '#b9b7b0');
  rampas();
  murosDeColor();
  pergolaTurquesa();
}

const H = 3;

const FL = [
  [0, ['#f4c430', '#f4c430', '#24429a', '#c8202f']], [0, ['#f4c430', '#24429a', '#c8202f']],
  [1, ['#c8202f', '#f4f4f0', '#c8202f']], [0, ['#c8202f', '#f4d03a', '#2f8a4a']], [2, []],
  [0, ['#79b4de', '#f4f4f0', '#79b4de']], [0, ['#f4f4f0', '#3f6fb8', '#f4f4f0', '#3f6fb8', '#f4f4f0']],
  [0, ['#c8202f', '#f4f4f0', '#24429a']], [3, []], [0, ['#2f8a4a', '#f4f4f0', '#24429a', '#c8202f']],
  [0, ['#f4c430', '#f4c430', '#24429a', '#c8202f']], [3, []],
];

/** Espejo de agua y su borde. */
function espejoDeAgua(y, X, Z, p, an, escena) {
  const agua = new THREE.MeshLambertMaterial({ color: '#7fd0cb', transparent: true, opacity: 0.82 });
  p.cil(22, 22, 0.35, X, y - 0.2, Z, '#bfe0da', 48);
  an(21.3, 22.2, 0.75, '#eef1ec', -0.1);
  an(14.6, 15.2, 0.8, '#dfe9e4');
  an(8.2, 8.8, 0.95, '#dfe9e4');
  const me = new THREE.Mesh(new THREE.RingGeometry(0.1, 21.4, 48).rotateX(-PI / 2), agua);
  me.position.set(X, y + 0.42, Z);
  me.name = 'paseo';
  escena.add(me);
  for (let i = 0; i < 46; i++) {
    const t = (i / 46) * PI * 1.25 - 0.4;
    const r = 9.5 + azar(i) * 3.5;
    p.add(
      new THREE.BoxGeometry(1.6 + azar(i + 0.2) * 1.6, 1 + azar(i + 0.4) * 1.5, 1.3 + azar(i + 0.6)),
      ['#c9b391', '#b8a07c', '#d6c3a2'][i % 3],
      X + Math.cos(t) * r,
      y + 0.7,
      Z + Math.sin(t) * r,
      azar(i) * 3,
    );
  }

  for (let i = 0; i < 9; i++) {
    const t = (i / 9) * 2 * PI;
    const r = i % 3 ? 17.6 : 5;
    chorros.push([X + Math.cos(t) * r, y + 0.4, Z + Math.sin(t) * r, i % 3 ? 5.2 : 7]);
  }
}

function letrasCorporeas(ps) {
  // letras corpóreas, miran a la avenida
  const TR = {
    I: [[0.3, 0, 0.4, 1]],
    Q: [
      [0, 0, .24, 1], [.76, 0, .24, 1], [0, 0, 1, .2], [0, .8, 1, .2], [.6, -.08, .34, .3],
    ],
    U: [
      [0, 0, 0.24, 1],
      [0.76, 0, 0.24, 1],
      [0, 0, 1, 0.2],
    ],
    E: [
      [0, 0, 0.26, 1], [0, 0, 0.95, 0.2], [0, 0.4, 0.8, 0.2], [0, 0.8, 0.95, 0.2],
    ],
  };

  const CL = ['#d23c33', '#e8772e', '#f0b429', '#3a9a58', '#2f9ab0', '#2f5fb0', '#8a4aa0'];
  const w = Q(ps - 6, sendaPlaya(ps) + 6.4, PI);
  [...'IQUIQUE'].forEach((l, i) => {
    for (const [a, b, c, e] of TR[l]) {
      w.caja(c * 1.5, e * 2.1, 0.55, -6.2 + i * 1.95 + (a + c / 2) * 1.5, w.y + 0.35 + b * 2.1, 0, CL[i]);
    }
  });
  w.caja(14.4, 0.35, 1.3, -0.2, w.y, 0, '#e9e7e0');
}

/** Vela azul y naranja de los juegos de 2027. */
function velaDeJuegos(ps) {
  const S = new THREE.Shape();
  const k = Q(ps - 42, 24, PI);
  S.moveTo(-1.9, 0);
  S.bezierCurveTo(-2.4, 3.2, -1.2, 5.6, 1.5, 7.4);
  S.bezierCurveTo(0.9, 5.6, 1.6, 4.8, 2.4, 3.3);
  S.bezierCurveTo(2.9, 2, 2.6, 0.8, 2.1, 0);
  k.add(
    new THREE.ExtrudeGeometry(S, { depth: 0.5, bevelEnabled: false, curveSegments: 14 }),
    '#24489a',
    0,
    k.y + 0.7,
    -0.25,
  );
  k.add(
    new THREE.ExtrudeGeometry(S, { depth: 0.34, bevelEnabled: false, curveSegments: 14 }).scale(
      1.12,
      1.05,
      1,
    ),
    '#d9743a',
    0,
    k.y + 0.7,
    -0.17,
  );
  k.caja(7, 0.8, 2.6, 0, k.y - 0.05, 0, '#2a55ac');
}

/** Pileta grande con sus chorros. */
export function plazaDeAguas(escena) {
  const [ps, pd] = PILA;
  const q = Q(ps, pd);
  const y = q.y + 0.02;
  const X = q.x;
  const Z = q.z;
  const p = P(X, Z);

  const an = (r0, r1, h, c, y0 = 0) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r1, 0, 2 * PI);
    const o = new THREE.Path();
    o.absarc(0, 0, r0, 0, 2 * PI, true);
    s.holes.push(o);
    p.add(
      new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(-PI / 2),
      c,
      X,
      y + y0,
      Z,
    );
  };

  espejoDeAgua(y, X, Z, p, an, escena);
  FL.forEach(([m, C], i) => {
    const t = -0.95 + i * 0.13;
    const w = Q(ps - 27 * Math.cos(t + 0.35), pd + 27 * Math.sin(t + 0.35) + 2);
    const yb = w.y;
    w.cil(0.06, 0.11, 11, 0, yb - 0.2, 0, '#eceeee', 7);
    const v = yb + 8.7;
    const B_ = (a, h, u, k, c, e = 0) => w.caja(a, h, 0.05 + e, 0.1 + u + a / 2, v + k, 0, c, 0);
    if (m === 2) {
      B_(H, 1.9, 0, 0, '#2f8f46');
      B_(1.5, 0.95, 0.75, 0.47, '#f3cf2f', 0.02);
      B_(0.6, 0.6, 1.2, 0.65, '#24429a', 0.04);
    } else if (m === 3) {
      B_(H, 0.95, 0, 0, '#c8202f');
      B_(H, 0.95, 0, 0.95, '#f4f4f0');
      B_(1, 0.95, 0, 0.95, '#24429a', 0.02);
      B_(0.3, 0.3, 0.35, 1.28, '#fff', 0.04);
    } else {
      C.forEach((c, j) =>
        m
          ? B_(H / C.length, 1.9, (j * H) / C.length, 0, c)
          : B_(H, 1.9 / C.length, 0, 1.9 - ((j + 1) * 1.9) / C.length, c),
      );
    }
  });
  letrasCorporeas(ps);
  velaDeJuegos(ps);
}

/** Calistenia sobre la arena. */
export function calistenia() {
  const q = Q(512, 62);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      const u = -7 + i * 4.4;
      const w = j * 3.4;
      const c = ['#e0a92f', '#3a8a55', '#2f6fb0', '#c94a3a'][i];
      const h = 2.3 + (i % 2) * 0.4;
      q.cil(0.06, 0.06, h, u, q.y - 0.1, w, c, 6);
      q.cil(0.06, 0.06, h, u + 2.4, q.y - 0.1, w, c, 6);
      q.caja(2.4, 0.06, 0.06, u + 1.2, q.y + h - 0.15, w, c);
      if (!j) {
        q.caja(0.06, 0.06, 3.4, u, q.y + h - 0.15, 1.7, c);
      }
    }
  }

  const r = Q(980, 26);
  for (let i = 0; i < 4; i++) {
    r.cil(0.06, 0.06, 2.5, -4 + i * 2.6, r.y, -1.5, '#2b2e30', 6);
    r.cil(0.06, 0.06, 2.5, -4 + i * 2.6, r.y, 1.5, '#2b2e30', 6);
    r.caja(0.06, 0.06, 3, -4 + i * 2.6, r.y + 2.45, 0, '#2b2e30');
  }

  for (const w of [-1.5, 1.5]) {
    r.caja(7.9, 0.06, 0.06, -0.1, r.y + 2.45, w, '#2b2e30');
  }
}
