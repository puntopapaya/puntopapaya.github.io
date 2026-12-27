// Arma el Paseo Cavancha.
import { E, enZ, v, W } from '../../ciudad/ajuste-avenida.js';
import { cebraCerca } from '../../ciudad/calles.js';
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { detalle, malla } from '../../ciudad/suelo.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { FAROLES, VERDE } from '../plaza-prat/jardines.js';
import { cel, estorba } from './base.js';
import {
  adornosDeOrilla,
  barandaAvenida,
  caminoCostero,
  escalonesYJardineras,
  mobiliarioVereda,
  modulosBlancos,
  ramadaYPasarela,
} from './caminos.js';
import { autosEnDiagonal, estacionamiento } from './estacionamiento.js';
import {
  anfiteatro,
  arenaCavancha,
  barrasEnLaArena,
  cicletero,
  corralDeCamelidos,
  juegosInfantiles,
  plazaColon,
  plazaSlava,
} from './plazas.js';
import {
  ANFI,
  ATALAYA,
  BOCAS,
  BORDE,
  bordeE,
  BVE,
  cada,
  CANCHA,
  CICLO,
  COLON,
  COSTA,
  CRUCES,
  DCI,
  dentro,
  DIEN2,
  DIENTES,
  DSE,
  EJD,
  EJE,
  enA,
  enBoca,
  ESTE,
  GIM,
  HEX,
  ISLAS,
  JUEGOS,
  LADOE,
  LADON,
  LAGUNAS,
  lejos,
  LOBULOS,
  MUELLE,
  NODOS,
  NOR,
  OESTE,
  par,
  PARQUE,
  PASEL,
  PK,
  PLAT,
  PLAYA,
  PU,
  QUIOSCO,
  SLAVA,
  suave,
  TABLAS,
  VERDEN,
  VEREDA,
  YAC,
} from './trazado.js';
import { yacares } from './yacares.js';

const tactil = LIVIANO;
const franja = [];
const mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
let n = 0;

// rutas para la gente: nada pasa por la calzada
function ruta(p, hw, nom) {
  let L = 0;
  const ac = [0];
  for (let k = 1; k < p.length; k++) {
    ac.push((L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])));
  }

  return { nom, p, ac, L, hw, ped: true, n0: { a: [] }, n1: { a: [] } };
}

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const p of cel.values()) {
    const g = p.geo();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mt);
    m.castShadow = m.receiveShadow = true;
    m.name = 'paseo3d';
    escena.add(m);
  }
}

/** Palmeras y árboles de los jardines, lejos de las sendas. */
function jardines() {
  const sendas = [VEREDA, CICLO, COSTA, OESTE, ESTE, BORDE, TABLAS, ...CRUCES, MUELLE];

  const libre = (x, z, d = 3.4) =>
    sendas.every(q => lejos(q, x, z) > d) &&
    LOBULOS.every(l => Math.hypot(l[0] - x, l[1] - z) > l[2] + 1) &&
    ![COLON, JUEGOS, CANCHA, GIM, YAC, PK, ...LAGUNAS].some(q => dentro(q, x, z)) &&
    Math.hypot(x - ANFI[0], z - ANFI[1]) > 20 &&
    Math.hypot(x - 598, z - 1773.5) > 12 &&
    Math.hypot(x - 627, z - 1798) > 10 &&
    Math.hypot(x - QUIOSCO[0], z - QUIOSCO[1]) > 8;

  ciudad.arboles = ciudad.arboles
    .filter(
      ([x, z]) =>
        !(
          z > 1040 &&
          z < 2392 &&
          x < enZ(E, z) + 5 &&
          x > (z < 1400 ? enZ(W, z) - 75 : 400) &&
          !(z > 2262 && x < 545)
        ) || dentro(ATALAYA, x, z),
    )
    .filter(([x, z]) => !(z > 2244 && z < 2368 && x > enZ(E, z) + 6 && x < 778 - (z - 2256) * 0.27));
  for (let i = 0; i < 80; i++) {
    const x = 90 + azar(i * 1.9) * 250;
    const z = 1050 + azar(i * 2.3 + 0.4) * 320;
    if (dentro(VERDEN, x, z) && !dentro(ATALAYA, x, z) && libre(x, z)) {
      VERDE.push([x, z, azar(i + 0.6) < 0.75 ? 'palma' : 'arb', 0.5 + azar(i + 0.1) * 0.7]);
    }
  }

  for (let i = 0; i < 700 && n < 70; i++) {
    const x = 545 + azar(i * 1.7) * 130;
    const z = 1735 + azar(i * 2.9 + 0.3) * 545;
    if (dentro(PARQUE, x, z) && libre(x, z)) {
      VERDE.push([x, z, azar(i + 0.6) < 0.88 ? 'palma' : 'arb', 0.7 + azar(i + 0.1) * 0.55]);
      n++;
    }
  }

  cada(par(VEREDA, -4.4), 13, (x, z, a, i) => {
    if (
      z < 2280 &&
      z > 1385 &&
      Math.hypot(x - 604, z - 1768) > 12 &&
      Math.hypot(x - 628, z - 1797) > 11 &&
      !estorba(x, z, 4) &&
      lejos(TABLAS, x, z) > 2.6 &&
      lejos(OESTE, x, z) > 3.2 &&
      lejos(ESTE, x, z) > 2.6 &&
      !dentro(PK, x, z) &&
      !dentro(YAC, x, z) &&
      Math.hypot(x - 619, z - 2243) > 5 &&
      !CRUCES.some(c => lejos(c, x, z) < 5)
    ) {
      VERDE.push([x, z, i % 3 ? 'palma' : 'arb', i % 3 ? 0.8 + azar(i) * 0.4 : 0.55]);
    }
  });
  for (const [a, b, r] of ISLAS) {
    for (let i = 0; i < 4; i++) {
      const t = i * 1.6 + a;
      const R = r * (0.2 + azar(i + b) * 0.4);
      VERDE.push([
        a + Math.cos(t) * R,
        b + Math.sin(t) * R,
        i < 3 ? 'palma' : 'arb',
        0.75 + azar(i * a) * 0.45,
      ]);
    }
  }
}

// la arena llega hasta el muro del edificio y la bajada del paseo norte

const CES = ['rgba(72,104,44,.35)', 'rgba(150,146,88,.28)', 'rgba(118,146,72,.35)'];
const ARE = ['rgba(255,244,220,.18)', 'rgba(120,95,65,.12)'];
const TIE = ['rgba(90,72,50,.18)', 'rgba(230,214,184,.2)'];

/** Pincel de una baldosa de 100 m: dibuja en metros sobre su propio lienzo. */
function crearPincel(x, z) {
  const N = tactil ? 512 : 1536;
  const s = N / 100;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  c.nitido = 1;
  const g = c.getContext('2d');
  const F = (u, w) => [(u - x) * s, (w - z) * s];

  const tz = (q, k = 1) => {
    g.beginPath();
    q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u[0], u[1])));
    if (k) {
      g.closePath();
    }
  };

  const raya = (q, w, col, d) => {
    tz(q, 0);
    g.strokeStyle = col;
    g.lineWidth = w * s;
    g.setLineDash(d ? d.map(u => u * s) : []);
    g.stroke();
    g.setLineDash([]);
  };

  const disco = (a, b, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(...F(a, b), r * s, 0, 7);
    g.fill();
  };

  const grano = (q, base, L, n, t = 1) => {
    g.save();
    tz(q);
    g.fillStyle = base;
    g.fill();
    g.clip();
    for (let i = 0; i < n; i++) {
      const k = i * 1.31 + x * 3 + z;
      g.fillStyle = L[i % L.length];
      g.beginPath();
      g.ellipse(
        azar(k) * N,
        azar(k + 0.5) * N,
        ((1.5 + azar(k + 0.2) * 5) * t * N) / 512,
        ((1 + azar(k + 0.7) * 2) * t * N) / 512,
        azar(k + 0.9) * 3,
        0,
        7,
      );
      g.fill();
    }

    g.restore();
  };

  g.lineJoin = g.lineCap = 'round';

  const plaza = (q, f) => {
    g.save();
    tz(q);
    g.clip();
    f();
    g.restore();
  };

  const damero = (an, t, a, b, [ox, oz], R) => {
    g.save();
    g.translate(...F(ox, oz));
    g.rotate(an);
    const n = Math.ceil(R / t);
    for (let i = -n; i < n; i++) {
      for (let j = -n; j < n; j++) {
        g.fillStyle = (i + j) % 2 ? a : b;
        g.fillRect(i * t * s, j * t * s, t * s - 0.6, t * s - 0.6);
      }
    }

    g.restore();
  };

  return { c, N, s, g, F, tz, raya, disco, grano, plaza, damero };
}

/** Litoral norte: arena clara y rocas bajo el camino. */
function pintarLitoral({ raya, grano }) {
  // litoral norte: arena clara y rocas bajo el camino
  raya(par(COSTA, -9), 22, '#d9cfbb');
  grano(VERDEN, '#6c8a42', CES, 900);
  const zi = q => q[1] > 1046 && q[1] < 1092;

  const q = [
    ...LADON,
    ...VEREDA.filter(zi),
    ...par(EJE, -4.3).filter(zi).reverse(),
    ...LADOE.slice().reverse(),
  ];

  grano(q, '#6c8a42', CES, 900);
  raya([...LADOE, ...par(EJE, -4.3).filter(zi)], 0.3, '#dedacf');
}

/** Arena de la playa: huellas, orilla húmeda y borde de algas. */
function pintarArena({ N, g, tz, raya, grano }, playa, AG) {
  // playa
  grano(playa, '#cbbba0', ARE, 1500);
  g.save();
  tz(playa);
  g.clip();
  // arena pisoteada, huellas del tractor y borde de algas
  const h = document.createElement('canvas');
  const n = tactil ? 128 : 384;
  h.width = h.height = n;
  const q = h.getContext('2d');
  const e = n / 384;
  for (let i = 0; i < 620; i++) {
    const a = azar(i * 1.3) * n;
    const b = azar(i * 2.7) * n;
    const r = (2.2 + azar(i) * 3) * e;
    const t = azar(i + 0.6) * 3;
    for (const [o, col] of [
      [0, 'rgba(96,78,56,.26)'],
      [-1.7 * e, 'rgba(255,246,226,.30)'],
    ]) {
      for (const dx of [0, n, -n]) {
        for (const dy of [0, n, -n]) {
          if (a + dx < -9 || a + dx > n + 9 || b + dy < -9 || b + dy > n + 9) {
            continue;
          }

          q.fillStyle = col;
          q.beginPath();
          q.ellipse(a + dx + o, b + dy + o, r * 1.35, r * 0.8, t, 0, 7);
          q.fill();
        }
      }
    }
  }

  g.fillStyle = g.createPattern(h, 'repeat');
  g.fillRect(0, 0, N, N);
  const AS = suave(AG, 6);
  raya(AS, 21, '#c6b598');
  for (const o of [22, 24.1, 35.5, 37.6]) {
    const L = par(AS, w => o + Math.sin(w / 37) * 1.6);
    raya(L, 0.55, 'rgba(120,98,70,.26)');
    g.lineCap = 'butt';
    raya(L, 0.5, 'rgba(92,72,48,.3)', [0.13, 0.2]);
    g.lineCap = 'round';
  }

  raya(
    par(AS, w => 8.5 + Math.sin(w / 9) * 1.2),
    0.5,
    'rgba(62,46,30,.42)',
    [2.5, 1.7],
  );
  raya(
    par(AS, w => 10 + Math.sin(w / 7 + 2)),
    0.3,
    'rgba(62,46,30,.3)',
    [1.1, 3.1],
  );

  for (const [w, a] of [
    [22, 0.12],
    [14, 0.24],
    [8, 0.3],
  ]) {
    raya([[285, 1372], [306, 1388], [326, 1412], [352, 1432], ...AG], w, `rgba(92,78,62,${a})`);
  }

  g.restore();
}

/** Pasto, jardineras, islas y juegos del parque. */
function pintarParque({ raya, grano }, pasto) {
  grano(PARQUE, '#66853f', CES, 1100);
  grano(pasto, '#5d7f3a', CES, 700);
  // jardineras de tierra dentro del parque
  for (const q of [
    v(5, [665, 175], [735, 175], [735, 440], [700, 445], [625, 360], [630, 270]),
    v(4, [620, 330], [690, 330], [780, 560], [790, 640], [740, 700], [700, 560]),
  ]) {
    grano(q, '#a08c64', [...TIE, ...CES], 500);
  }

  grano(
    [
      [613.4, 2224],
      [617, 2224],
      [615.4, 2217],
      [612.6, 2217.6],
    ],
    '#aaa198',
    TIE,
    60,
  );
  grano([
    [615.8, 2241], [618.6, 2241], [620.8, 2243.4], [620, 2245], [616.4, 2243.6],
  ], '#aaa198', TIE, 40);
  grano(PLAT, '#b8ab98', TIE, 200);
  grano(GIM, '#c3b08a', TIE, 300);
  grano(JUEGOS, '#e3cf9e', ARE, 200);
  for (const [a, b, r] of ISLAS) {
    const q = Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * 2 * PI;
      const R = r * (0.9 + azar(i + a) * 0.16);
      return [a + Math.cos(t) * R, b + Math.sin(t) * R];
    });

    raya([...q, q[0]], 1.4, 'rgba(178,160,118,.9)');
    grano(q, '#55803a', CES, 300);
  }

  grano(ATALAYA, '#6c8a42', CES, 260);

  const e = [
    [388.5, 1391], [398, 1399.6], [382, 1414.2], [372.5, 1405.4],
  ];

  grano(e, '#5d5d5f', ['rgba(255,255,255,.05)', 'rgba(0,0,0,.08)'], 200);
  for (let i = 0; i < 6; i++) {
    for (const t of [0, 1]) {
      const f = (i + 0.5) / 6;

      const a = [
        e[t ? 3 : 0][0] + (e[t ? 2 : 1][0] - e[t ? 3 : 0][0]) * f,
        e[t ? 3 : 0][1] + (e[t ? 2 : 1][1] - e[t ? 3 : 0][1]) * f,
      ];

      const d = t ? 1 : -1;
      raya([a, [a[0] + 3 * d, a[1] - 2.8 * d]], 0.1, '#e8e6dd');
    }
  }
}

/** Camino costero, cruces, muelle y tablas. */
function pintarCaminos({ g, raya }) {
  // caminos

  for (const q of [COSTA]) {
    raya(q, 5.8, '#c9c1b2');
    raya(q, 5, '#8d8c89');
    raya(q, 0.1, 'rgba(235,232,220,.55)', [1.6, 2.4]);
  }

  for (const q of CRUCES) {
    raya(q, 5, '#cbc5b8');
    raya(q, 4.4, '#b7b1a4');
  }

  raya(MUELLE, 5, '#7c5a3c');
  raya(MUELLE, 4.6, '#a37c54', [0.32, 0.06]);
  raya(OESTE, 5.6, '#cfc9bb');
  raya(OESTE, 4.8, '#8fc3dc');
  for (const o of [-1.5, 0.9]) {
    raya(par(OESTE, o), 0.28, '#d9eef6', [3.4, 2.2]);
  }

  raya(par(OESTE, -0.4), 0.2, '#b9dfee', [2.2, 4.1]);
  raya(OESTE, 0.14, '#f0eee4', [1.8, 2.6]);
  for (const q of [ESTE, TABLAS]) {
    raya(q, 3.9, '#5f4530');
    g.lineCap = 'butt';
    raya(q, 3.6, '#7a5b3f');
    raya(q, 3.6, '#b08e66', [0.27, 0.05]);
    raya(q, 3.6, 'rgba(120,85,55,.35)', [0.27, 1.33]);
    g.lineCap = 'round';
  }
}

/** Vereda de baldosas con franjas burdeo. */
function pintarVereda({ g, raya }) {
  // vereda de baldosas con franjas burdeo, y ciclovía celeste
  for (const [q, w] of [
    [[...NOR.slice(0, -1), ...VEREDA], 5.5],
    [BORDE, 4.4],
  ]) {
    raya(q, w + 0.5, '#8f8a80');
    g.lineCap = 'butt';
    raya(q, w, '#dcd8ce');
    raya(q, w, '#a9a69f', [1.05, 1.05]);
    raya(q, w * 0.56, '#e5e1d7', [1.05, 1.05]);
    raya(q, w * 0.56, '#b4b0a8', [0, 1.05, 1.05, 0]);
    for (const o of [-0.28, 0, 0.28]) {
      raya(par(q, o * w), 0.05, 'rgba(90,86,80,.22)');
    }

    for (const o of [-1, 1]) {
      raya(par(q, o * w * 0.47), 0.26, '#f1ede3');
    }

    g.lineCap = 'round';
  }
}

/** Plazas del norte, cancha y nodos. */
function pintarPlazas({ s, g, F, tz, raya, disco, grano, plaza, damero }) {
  // plazas del norte
  for (const [a, b, r] of LOBULOS) {
    disco(a, b, r + 0.5, '#f0ede5');
    disco(a, b, r, '#cdbfa9');
  }

  for (const [a, b, r] of LOBULOS.slice(0, 3)) {
    g.save();
    g.beginPath();
    g.arc(...F(a, b), (r - 3) * s, 0, 7);
    g.clip();
    damero(0.72, 1.1, '#b98a74', '#e2d6c2', [a, b], r);
    g.restore();
  }

  disco(...SLAVA, 6.3, '#f0ede5');
  disco(...SLAVA, 5.9, '#4d7433');
  disco(...SLAVA, 2.1, '#7a6248');
  raya([v(0, [440, 200])[0], v(0, [385, 160])[0]], 3, '#cdbfa9');
  raya([SLAVA, v(0, [600, 395])[0]], 3, '#cdbfa9');
  raya([SLAVA, v(0, [405, 318])[0]], 3, '#cdbfa9');
  raya([v(0, [540, 225])[0], v(0, [570, 240])[0]], 4, '#cdbfa9');
  plaza(COLON, () => {
    damero(0.86, 1.5, '#c7c1b4', '#d5cfc2', COLON[2], 90);
  });
  raya([...COLON, COLON[0]], 0.35, '#f0ede5');
  grano(CANCHA, '#64885a', ['rgba(120,150,105,.3)', 'rgba(70,98,62,.25)'], 900);
  raya([...CANCHA, CANCHA[0]], 0.28, '#a59c8c');

  for (const [a, b] of HEX) {
    const q = Array.from({ length: 6 }, (_, i) => [
      a + Math.cos((i * PI) / 3 + 0.3) * 3.5,
      b + Math.sin((i * PI) / 3 + 0.3) * 3.5,
    ]);

    tz(q);
    g.fillStyle = '#7d8286';
    g.fill();
    raya([...q, q[0]], 0.22, '#b9bcbd');
  }

  for (const [a, b, r] of NODOS) {
    disco(a, b, r, '#cfc9bb');
    disco(a, b, r - 0.5, '#a59f94');
    disco(a, b, r * 0.5, '#c7bfb0');
    disco(a, b, r * 0.2, '#8a5a4c');
  }
}

/** Lagunas, anfiteatro y Arena Cavancha. */
function pintarLagunas({ g, tz, raya, disco, grano }) {
  // lagunas: agua y borde de piedra
  for (const q of LAGUNAS) {
    const l = suave([...q, q[0]], 5);
    raya(l, 1.6, '#b7a789');
    tz(l);
    g.fillStyle = '#3f8f8a';
    g.fill();
    raya(
      l.map(([a, b]) => [a * 0.985 + q[0][0] * 0.015, b]),
      0.3,
      'rgba(210,235,230,.4)',
    );
  }

  // anfiteatro, Arena y estacionamiento
  disco(...ANFI, 18.4, '#c9c1b1');
  {
    const q = [
      [-24, -26], [24, -26], [24, 26], [-24, 26],
    ].map(u => enA(...u));

    grano(q, '#c3b6a3', TIE, 260);
    grano(
      [
        [-15, -14], [15, -14], [15, 14], [-15, 14],
      ].map(u => enA(...u)),
      '#dcc89f',
      ARE,
      200,
    );
    raya(
      [
        [-8, -4],
        [8, -4],
        [8, 4],
        [-8, 4],
        [-8, -4],
      ].map(u => enA(...u)),
      0.12,
      '#2d63b0',
    );
  }
}

/** Estacionamiento, separador y ciclovía. */
function pintarEstacionamiento({ N, s, c, g, F, tz, raya, grano }, z) {
  // tierra entre la vereda y la solera, y asfalto gastado del estacionamiento con sus líneas
  grano(
    [[653, 1884.5], ...DIENTES, [651.5, 2043], ...BVE.filter(q => q[1] > 1885 && q[1] < 2042).reverse()],
    '#8f7a5f',
    TIE,
    700,
  );
  grano(PK, '#5d5b59', ['rgba(120,114,106,.1)', 'rgba(50,48,48,.08)', 'rgba(140,130,115,.08)'], 1000);
  for (let i = 0; i < DIENTES.length; i += 2) {
    const a = DIENTES[i];
    raya(
      [
        [a[0] + PU[0] * 0.3, a[1] + PU[1] * 0.3],
        [a[0] + PU[0] * 5, a[1] + PU[1] * 5],
      ],
      0.12,
      'rgba(226,223,212,.7)',
    );
  }

  // separador entre la calle y la ciclovía: césped con solera amarilla, y paso de hormigón en los cruces
  const e = par(EJE, -3.42);
  const w = par(EJE, z => -DSE(z));
  const van = i => e[i][1] > 1078;

  const paso = i =>
    cebraCerca(e[i][0] - 0.6, e[i][1], 5, 2.6) || CRUCES.some(c => lejos([...c, ...par(c, 0)], ...e[i]) < 3);

  const trozo = (f, col, k) => {
    for (let i = 0; i < e.length; ) {
      if (!f(i)) {
        i++;
        continue;
      }

      let j = i;
      while (j + 1 < e.length && f(j + 1)) {
        j++;
      }

      const E = e.slice(i, j + 1);
      const H = w.slice(i, j + 1);
      if (E.length > 1) {
        if (k) {
          raya(E, 0.26, '#d3a932');
        } else {
          const q = [...E, ...H.reverse()];
          if (col) {
            tz(q);
            g.fillStyle = col;
            g.fill();
          } else {
            grano(q, '#5d7f3a', CES, 500);
          }
        }
      }

      i = j + 1;
    }
  };

  const ve = par(VEREDA, 2.9).filter(q => q[1] > 2258 && q[1] < 2390);
  trozo(van);
  grano([...e.filter(q => q[1] > 2258 && q[1] < 2390), ...ve.reverse()], '#5d7f3a', CES, 500);
  trozo(i => van(i) && paso(i), '#bdb8ac');
  trozo(i => van(i) && !paso(i), 0, 1);

  raya(CICLO, 2.9, '#a9a69b');
  raya(CICLO, 2.6, '#5b82aa');
  g.lineCap = 'butt';
  raya(CICLO, 2.6, 'rgba(214,224,232,.10)', [2.2, 3.1]);
  g.lineCap = 'round';
  raya(CICLO, 0.2, 'rgba(238,240,236,.95)', [1.6, 3.2]);
  // solera del pasillo, triángulos de asfalto junto a la ciclovía, bicicletas pintadas y las dos bocas
  if (z < 2060 && z + 100 > 1870) {
    const L = PASEL.filter(q => !enBoca(q[1]));
    raya(L, 0.22, '#d6d2c6');
    g.lineJoin = 'miter';
    for (let i = 0; i + 2 < DIEN2.length; i += 2) {
      tz([DIEN2[i], DIEN2[i + 1], DIEN2[i + 2]]);
      g.fillStyle = '#6a6763';
      g.fill();
    }

    g.lineJoin = 'round';
    for (const [a, b] of BOCAS) {
      const K = par(EJD, -3.2);
      const I = PASEL;

      const f = (L, s) => {
        const o = L.filter(q => q[1] > a - s && q[1] < b + s);
        return o;
      };

      const k = f(K, 1.6);
      const i = f(I, 0.2);
      tz([...k, ...i.reverse()]);
      g.fillStyle = '#5a5856';
      g.fill();
      for (const s of [a, b]) {
        const h = s === a ? -1 : 1;
        const X = bordeE(s, 3.42);
        const Y = bordeE(s, DCI(s) - 1.6);
        raya(
          suave(
            [
              [X, s + h * 2.6],
              [X - 0.5, s + h * 0.7],
              [X - 1.8, s + h * 0.1],
              [Y, s],
            ],
            5,
          ),
          0.28,
          '#d3a932',
        );
      }

      for (const o of [-1.35, 1.35]) {
        for (let s = a + 0.5; s < b - 0.3; s += 1) {
          const X = bordeE(s, DCI(s) + o);

          const q = [
            [X - 0.24, s - 0.25],
            [X + 0.24, s - 0.25],
            [X + 0.24, s + 0.25],
            [X - 0.24, s + 0.25],
          ];

          tz(q);
          g.fillStyle = '#e4e2da';
          g.fill();
        }
      }
    }

    for (let s = 1896; s < 2030; s += 22) {
      const X = bordeE(s, DCI(s) + 0.62);
      const Z = s;
      g.strokeStyle = 'rgba(238,240,236,.8)';
      g.lineWidth = ((0.08 * N) / 100) * 1.2;
      for (const o of [-0.42, 0.42]) {
        g.beginPath();
        g.arc(...F(X, Z + o), (0.28 * N) / 100, 0, 7);
        g.stroke();
      }

      raya(
        [
          [X, Z - 0.42],
          [X + 0.3, Z - 0.1],
          [X + 0.32, Z + 0.3],
          [X, Z + 0.42],
        ],
        0.08,
        'rgba(238,240,236,.8)',
      );
      raya(
        [
          [X, Z - 0.42],
          [X + 0.05, Z],
          [X + 0.32, Z + 0.3],
        ],
        0.08,
        'rgba(238,240,236,.8)',
      );
    }
  }
}

export function paseo(escena, nitidez) {
  if (!ciudad.cav) {
    return;
  }

  const AG = ciudad.cav.agua;
  const playa = (ciudad.mapa ??= []).unshift([PLAYA(), '#c9b68c']) && PLAYA();
  for (let z = 1056; z < 2384; z += 8) {
    const q = VEREDA.reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a));
    franja.push([z, q[0] + 3, enZ(W, z) - 5]);
  }

  const pasto = [
    ...franja.map(f => [f[1], f[0]]),
    ...franja.map(f => [Math.max(f[1], f[2]), f[0]]).reverse(),
  ];

  // suelo pintado, por baldosas de 100 m alineadas con la malla del terreno
  const todo = [...LADON, ...LADOE, ...playa, ...VEREDA, ...COSTA, ...OESTE, ...BORDE, ...pasto];
  const X = todo.map(q => q[0]);
  const Z = todo.map(q => q[1]);
  const x0 = ciudad.x0 + Math.floor((Math.min(...X) - ciudad.x0 - 8) / 100) * 100;
  const z0 = ciudad.z0 + Math.floor((Math.min(...Z) - ciudad.z0) / 100) * 100;
  for (let x = x0; x < Math.max(...X) + 8; x += 100) {
    for (let z = z0; z < Math.max(...Z) + 8; z += 100) {
      if (
        !todo.some(q => q[0] > x - 10 && q[0] < x + 110 && q[1] > z - 10 && q[1] < z + 110) &&
        !dentro(playa, x + 50, z + 50)
      ) {
        continue;
      }

      const pincel = crearPincel(x, z);
      pintarLitoral(pincel);
      pintarArena(pincel, playa, AG);
      pintarParque(pincel, pasto);
      pintarCaminos(pincel);
      pintarVereda(pincel);
      pintarPlazas(pincel);
      pintarLagunas(pincel);
      pintarEstacionamiento(pincel, z);
      const t = new THREE.CanvasTexture(pincel.c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = nitidez;

      const m = new THREE.Mesh(
        malla(x, z, 100, 10, false),
        detalle(
          new THREE.MeshLambertMaterial({
            map: t,
            alphaTest: 0.5,
            polygonOffset: true,
            alphaToCoverage: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -8,
          }),
        ),
      );

      m.position.y = 0.015;
      m.renderOrder = 0.7;
      m.receiveShadow = true;
      m.name = 'paseo';
      escena.add(m);
    }
  }

  mobiliarioVereda();
  barandaAvenida();
  caminoCostero();
  plazaSlava();
  plazaColon();
  juegosInfantiles();
  cicletero();
  barrasEnLaArena();
  escalonesYJardineras();
  modulosBlancos();
  adornosDeOrilla();
  corralDeCamelidos();
  anfiteatro();
  arenaCavancha();
  ramadaYPasarela();
  yacares(escena, nitidez);
  estacionamiento(escena);
  autosEnDiagonal(escena);
  mallasDeVolumen(escena);
  jardines();
  cada(OESTE, 42, (x, z, a) => FAROLES.push([x - Math.cos(a) * 3.3, z + Math.sin(a) * 3.3, 1]), 10);
  ciudad.paseos = [
    ruta(VEREDA, 2.2, 'Costanera Arturo Prat'),
    ruta(COSTA, 1.9, 'Paseo costero'),
    ruta(OESTE, 1.8, 'Paseo Cavancha'),
    ruta(ESTE, 1.3, 'Paseo Cavancha'),
    ruta(BORDE, 1.6, 'Paseo Cavancha'),
    ruta(TABLAS, 1.3, 'Paseo Cavancha'),
    ruta(par(suave(AG.slice(1, -2), 4), 9), 5, 'Playa Cavancha'),
  ];
}

export function letrerosPaseo(letrero) {
  const pon = (k, a, b, r, o) => {
    const [x, z] = v(k, [a, b])[0];
    for (const s of [0, PI]) {
      letrero({
        x: x + Math.sin(r + s) * 0.06,
        z: z + Math.cos(r + s) * 0.06,
        y: altura(x, z) + 1.1,
        r: r + s,
        w: 2.6,
        h: 1,
        ...o,
      });
    }
  };

  pon(0, 600, 372, 0.7, { t: 'Plaza Slava', f: '#5a3d28', c: '#f6e9c8', k: 't' });
  pon(0, 772, 540, 0.7, { t: 'Plaza Cristóbal', s: 'Colón', f: '#5a3d28', c: '#f6e9c8', k: 't' });
  pon(1, 868, 545, 0.7, { t: 'Parque de Calistenia', ic: 'pesa', f: '#2f5a45', c: '#f3f1e6', w: 3.4 });
  pon(4, 858, 668, 1.2, { t: 'Información turística', f: '#1f6aa5', c: '#fff', w: 3.4 });
  pon(5, 742, 706, PI / 2, { t: 'Camélidos', s: 'Parque Cavancha', f: '#7a5a38', c: '#fff3d6', k: 't' });
  pon(6, 545, 690, 2.4, { t: 'Arena Cavancha', ic: 'sol', f: '#27418f', c: '#fff', w: 4, h: 1.4 });
  pon(3, 700, 770, 0.7, { t: 'Playa Cavancha', ic: 'ola', f: '#1f6aa5', c: '#fff', w: 3.6, h: 1.3 });
}
