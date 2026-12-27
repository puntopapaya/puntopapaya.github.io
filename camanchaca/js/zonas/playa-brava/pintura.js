// Suelo pintado de Playa Brava.
import { ciudad } from '../../ciudad/datos.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { mezclar, PI } from '../../nucleo/utilidades.js';
import { B, rectP, TILES } from './base.js';
import {
  AREAS,
  banda,
  orillaArena,
  sendaExterior,
  sendaMedia,
  sendaPlaya,
  estrella,
  ESTRELLA,
  JUEG,
  punto,
  LILA,
  mancha,
  oval,
  PILA,
  REV,
  S0,
  S1,
  seg,
  SEP,
  SKATE,
  TENIS,
  TURQ,
  VERDEP,
} from './trazado.js';

const cierra = q => [...q, q[0]];
const CES = ['rgba(72,104,44,.35)', 'rgba(165,156,90,.34)', 'rgba(118,146,72,.35)'];
const ARE = ['rgba(255,240,214,.16)', 'rgba(78,62,46,.14)', 'rgba(110,92,70,.12)'];
const CEM = ['rgba(255,255,255,.10)', 'rgba(60,58,54,.07)'];
const VE = '#6b8740';

/** Arena gris café, más oscura y brillante donde moja la ola, con huellas de vehículos. */
function pintarArena(grano, g, tz, raya) {
  const O = AREAS.orilla;
  const ar = [
    ...seg(S0, S1, s => Math.min(10, orillaArena(s))),
    ...O.map(([s, d]) => punto(s, d + 16)).reverse(),
  ];
  grano(ar, '#b19e83', ARE, 1500, 1.3);
  g.save();
  tz(ar);
  g.clip();
  for (const [o, w, a] of [
    [-4, 46, 0.13],
    [2, 30, 0.2],
    [6, 17, 0.26],
  ]) {
    raya(
      O.map(([s, d]) => punto(s, d + o + Math.sin(s / 19) * 3)),
      w,
      `rgba(70,58,46,${a})`,
    );
  }

  for (const o of [30, 33, 52, 54.5]) {
    raya(
      seg(-820, 1000, s => orillaArena(s) + o + Math.sin(s / 47 + o) * 5),
      0.32,
      'rgba(84,68,50,.28)',
    );
  }

  g.restore(); // huellas de vehículos de limpieza
  // pasto entre la avenida y la caminata
  grano(banda(-800, S1 - 4, 3.4, orillaArena), VE, CES, 1500);
  grano(
    banda(S0, -798, 3.4, s => orillaArena(s) + 1),
    '#c8b8a4',
    CEM,
    700,
  );
}

/** Plazas, de sur a norte. */
function pintarPlazasDelSur(llena, raya, g, tz) {
  llena(
    banda(-1180, -850, 6.6, s => orillaArena(s) - 2.4),
    '#b98f86',
  );
  for (let s = -1180; s < -850; s += 6) {
    raya([punto(s, 6.6), punto(s, orillaArena(s) - 2.4)], 0.1, 'rgba(90,60,55,.35)');
  }

  {
    const r = s => 13.5 + 2.5 * Math.sin(s / 17);
    const o = s => orillaArena(s) - 2; // piso rojo y piso de colores
    llena(banda(-765, -652, r, o), '#94484f');
    raya(
      seg(-765, -652, s => (r(s) + o(s)) / 2),
      0.14,
      '#e9dcd2',
    );
    for (let s = -752; s < -656; s += 16) {
      raya([punto(s, r(s) + 1), punto(s + 5, o(s) - 1)], 0.12, 'rgba(240,228,218,.75)');
    }

    llena(banda(-655, -574, r, o), '#1f6f78');
    g.save();
    tz(banda(-655, -574, r, o));
    g.clip();
    llena(mancha(-634, 24, 11, 1.3), '#d9a13a');
    llena(mancha(-602, 25, 10, 1.4), '#cf5a34');
    llena(estrella(-634, 24, 6, 0.4), '#b97b22');
    llena(mancha(-650, 30, 6), '#2a4f8a');
    llena(mancha(-582, 20, 6, 1.6), '#2f9a97');
    raya(
      seg(-655, -574, s => 24 + 6 * Math.sin(s / 11)),
      0.5,
      '#efe9dc',
    );
    g.restore();
    const f = s => mezclar(1, 0.15, Math.max(0, (s + 540) / 45));
    const a = s => 23 - 8.5 * f(s);
    const b = s => 23 + 9 * f(s);
    llena(banda(-576, -496, a, b), '#7d6664');
    llena(
      banda(
        -576,
        -496,
        s => a(s) + 1.6,
        s => mezclar(a(s), b(s), 0.55),
      ),
      '#1f7f86',
    );
    raya(
      seg(-576, -496, s => a(s) + 0.9),
      1.5,
      '#b83c4c',
    );
  }

  const send = (f, w, c, a, b, j = 'rgba(80,76,70,.2)') => {
    const q = seg(a, b, f);
    raya(q, w + 0.5, '#ddd8cc');
    raya(q, w, c);
    g.lineCap = 'butt';
    for (let s = a; s < b; s += 5) {
      raya([punto(s, f(s) - w / 2), punto(s, f(s) + w / 2)], 0.07, j);
    }

    g.lineCap = 'round';
  };

  send(sendaMedia, 5, '#d9d6ce', -500, 40);
  send(sendaExterior, 3.3, '#a9aaa8', -500, 60);
  llena(banda(-408, -381, 13.5, 28), '#b9b8b3');
  llena(oval(...VERDEP, 17, 14), '#c9c7bf');
  llena(oval(...VERDEP, 11.5, 9), '#5f8038');
  raya(cierra(oval(...VERDEP, 11.5, 9)), 0.5, '#efece3');
  {
    g.lineCap = 'butt';
    const q = seg(-205, -45, sendaMedia);
    raya(q, 4.6, '#7fa9a0');
    raya(q, 4.6, '#c8b96f', [9, 28]);
    raya(q, 4.6, '#b8644a', [7, 40]);
    g.lineCap = 'round';
  }

  llena(oval(...LILA, 8.5, 8.5), '#b7a6bd');
  llena(oval(...LILA, 4.4, 4.4), VE);
  llena(oval(...LILA, 2.4, 2.4), '#8a6b52');
  llena(oval(...JUEG, 36, 14), '#d9d3c4');
  llena(oval(...JUEG, 33, 12), '#2f7f9a');
  for (const [o, e, r, c] of [
    [-20, -2, 8, '#e0b13c'], [2, 3, 9, '#4f9a55'], [20, -3, 8, '#d2623c'], [10, -7, 4, '#e9d9a0'],
    [-7, 6, 4, '#7b5aa0'],
  ]) {
    llena(mancha(JUEG[0] + o, JUEG[1] + e, r), c);
  }
}

/** Skatepark, plaza turquesa y pileta. */
function pintarSkatepark(llena, grano, raya, g, tz) {
  llena(oval(...SKATE, 56, 25), '#c9c6be');
  grano(oval(...SKATE, 53, 22.5), '#a5a39d', CEM, 900);
  for (let i = -4; i < 5; i++) {
    raya(
      [
        punto(SKATE[0] + i * 11, SKATE[1] - 21 + Math.abs(i) * 2),
        punto(SKATE[0] + i * 11, SKATE[1] + 21 - Math.abs(i) * 2),
      ],
      0.08,
      'rgba(50,50,50,.3)',
    );
  }

  llena(oval(...TURQ, 29, 25), '#d8d4c8');
  llena(oval(...TURQ, 27.5, 23.5), '#74b9b4');
  g.save();
  tz(oval(...TURQ, 27.5, 23.5));
  g.clip();
  for (const [o, e, r, c] of [
    [-10, 4, 10, '#3f8f9c'], [12, -6, 9, '#a9d6cd'], [6, 12, 8, '#4aa3a8'], [-16, -12, 7, '#9fcfc6'],
  ]) {
    llena(mancha(TURQ[0] + o, TURQ[1] + e, r), c);
  }

  g.restore();
  // pileta: explanada gris con anillos
  const [s, d] = PILA;
  llena(oval(s, d, 37, 33), '#a7a49d');
  for (const r of [33, 35]) {
    raya(cierra(oval(s, d, r, r - 3.5)), 0.16, 'rgba(70,68,64,.4)');
  }

  llena(banda(s - 34, s + 34, sendaPlaya, d - 16), '#a7a49d');
}

/** Estacionamiento de la playa, restaurante, multicancha y juegos del norte. */
function pintarNorte(grano, llena, raya) {
  grano(banda(690, 766, 14.5, 31.5), '#5c5b59', ['rgba(120,114,106,.12)', 'rgba(40,40,40,.1)'], 900);
  llena(banda(768, 802, 15, 40), '#b7b1a4');
  llena(banda(816, 872, 14.5, 45), '#8d8f90');
  llena(banda(822, 862, 21, 41), '#6f7d86');
  const c = (a, b) => punto(842 + a, 31 + b);
  raya(cierra([c(-18, -9), c(18, -9), c(18, 9), c(-18, 9)]), 0.16, B);
  raya([c(0, -9), c(0, 9)], 0.16, B);
  raya(cierra(oval(842, 31, 3, 3)), 0.14, B);
  for (const e of [-1, 1]) {
    raya([c(e * 18, -5), c(e * 13, -4), c(e * 13, 4), c(e * 18, 5)], 0.14, B);
  }

  llena(oval(893, 30, 13, 11), '#dcc48e');
  raya(cierra(oval(893, 30, 13, 11)), 0.5, B);
  llena(oval(922, 31, 14, 9.5), '#3a7fb0');
  llena(mancha(918, 30, 6), '#e6bf45');
  llena(mancha(928, 33, 5), '#58a05a');
  llena(banda(942, 968, 25, 38), '#4f8f3a');
  llena(oval(980, 26, 9, 7), '#c3b08a');
  llena(oval(...ESTRELLA, 14, 13), '#2f6f8c');
  llena(estrella(...ESTRELLA, 12, 0.3), '#d9683a');
  llena(estrella(...ESTRELLA, 6, 0.9), '#e8bd4c');
}

/** Senderos continuos. */
function pintarSenderos(g, llena, raya) {
  const a = 60;
  const b = S1 - 4;
  const q = seg(a, b, sendaPlaya);
  raya(q, 6.1, '#e5e1d7');
  g.lineCap = 'butt';
  raya(q, 5.6, '#a6a6a3');
  for (let s = a; s < b; s += 1.5) {
    for (let i = 0; i < 4; i++) {
      const r = azar(Math.round(s * 2) + i * 9.7);
      if (r < 0.55) {
        llena(
          [
            [s, -2.8 + i * 1.4],
            [s + 1.5, -2.8 + i * 1.4],
            [s + 1.5, -1.4 + i * 1.4],
            [s, -1.4 + i * 1.4],
          ].map(([u, v]) => punto(u, sendaPlaya(u) + v)),
          r < 0.2 ? '#8e8f8e' : r < 0.4 ? '#bdbcb7' : '#cac8c1',
        );
      }
    }
  }

  g.lineCap = 'round';
  const c = s => (s < 60 ? '#c2beb4' : '#a08e7f');
  raya(
    seg(S0 + 4, S1 - 4, s => orillaArena(s) + 2.3),
    1,
    '#e2ddd0',
  );
  g.lineCap = 'butt';
  raya(seg(S0 + 4, 60, orillaArena), 4.4, c(0));
  raya(seg(60, S1 - 4, orillaArena), 4.4, c(99));
  for (let s = S0 + 6; s < S1 - 6; s += 4) {
    raya([punto(s, orillaArena(s) - 2.2), punto(s, orillaArena(s) + 2.1)], 0.07, 'rgba(70,62,54,.28)');
  }

  g.lineCap = 'round';
}

/** Junto a la calzada: solera amarilla, vereda burdeo y ciclovía. */
function pintarVereda(raya, llena, g) {
  raya(seg(S0, S1, 3.5), 0.3, '#d8d3c6');
  llena(banda(S0, S1 - 4, 4.7, 7.7), '#9c6a68');
  g.lineCap = 'butt';
  for (let s = S0; s < S1 - 4; s += 1.6) {
    raya([punto(s, 4.7), punto(s, 7.7)], 0.06, 'rgba(60,34,34,.34)');
  }

  raya(seg(S0, S1 - 4, 6.2), 0.06, 'rgba(60,34,34,.34)');
  const a = -800;
  const b = S1 - 4;
  raya(seg(a, 80, 10), 2.5, '#8d908e');
  const q = seg(80, b, 10);
  raya(q, 2.5, '#2f7f9e');
  llena(
    banda(80, b, s => 10 + 1.25 * Math.sin(s / 9), 11.25),
    '#8fc3a4',
  );
  raya(
    seg(80, b, s => 10 + 1.25 * Math.sin(s / 9)),
    0.4,
    '#4aa39c',
  );
  for (const d of [8.65, 11.35]) {
    raya(seg(a, b, d), 0.22, '#d9ae35');
  }

  raya(seg(a, b, 10), 0.1, 'rgba(245,243,235,.85)', [1.4, 3]);
  g.lineCap = 'round';
}

/** Canchas de tenis de arcilla y piscina del club. */
function pintarCanchas(g, toca, tz, llena, raya, grano) {
  if (toca(TENIS)) {
    grano(TENIS, '#a5603f', ['rgba(255,220,190,.08)', 'rgba(70,30,16,.1)'], 900);
    g.save();
    tz(TENIS);
    g.clip();
    for (const [a, b] of AREAS.tenis) {
      const c = (u, v) => [a + u * 0.29 + v * 0.957, b + u * 0.957 - v * 0.29];
      llena([c(-14, -7.6), c(14, -7.6), c(14, 7.6), c(-14, 7.6)], '#b4633f');
      const w = q => raya(cierra(q), 0.12, '#f1e9dc');
      w([c(-11.9, -5.5), c(11.9, -5.5), c(11.9, 5.5), c(-11.9, 5.5)]);
      w([c(-11.9, -4.1), c(11.9, -4.1), c(11.9, 4.1), c(-11.9, 4.1)]);
      w([c(-6.4, -4.1), c(6.4, -4.1), c(6.4, 4.1), c(-6.4, 4.1)]);
      raya([c(-6.4, 0), c(6.4, 0)], 0.12, '#f1e9dc');
    }

    g.restore();
    const p = rectP(1742, 4170, 11, 20, -0.3);
    grano(rectP(1742, 4170, 19, 30, -0.3), '#5f8a45', CES, 200);
    llena(rectP(1742, 4170, 12.4, 21.4, -0.3), '#e7e2d6');
    llena(p, '#3fa9c4');
  }
}

export function pintarBrava(g, x, z, N) {
  const k = N / 100;
  const F = u => [(u[0] - x) * k, (u[1] - z) * k];

  const toca = q => {
    let a = 1e9;
    let b = -1e9;
    let c = 1e9;
    let d = -1e9;
    for (const u of q) {
      if (u[0] < a) {
        a = u[0];
      }

      if (u[0] > b) {
        b = u[0];
      }

      if (u[1] < c) {
        c = u[1];
      }

      if (u[1] > d) {
        d = u[1];
      }
    }

    return b > x - 6 && a < x + 106 && d > z - 6 && c < z + 106;
  };

  const tz = (q, c = 1) => {
    g.beginPath();
    q.forEach((u, i) => g[i ? 'lineTo' : 'moveTo'](...F(u)));
    if (c) {
      g.closePath();
    }
  };

  const llena = (q, c) => {
    if (!toca(q)) {
      return;
    }

    tz(q);
    g.fillStyle = c;
    g.fill();
  };

  const raya = (q, w, c, dash) => {
    if (!toca(q)) {
      return;
    }

    tz(q, 0);
    g.strokeStyle = c;
    g.lineWidth = w * k;
    g.setLineDash(dash ? dash.map(u => u * k) : []);
    g.stroke();
    g.setLineDash([]);
  };

  const grano = (q, c, G_, n, t = 1) => {
    if (!toca(q)) {
      return;
    }

    g.save();
    tz(q);
    g.fillStyle = c;
    g.fill();
    g.clip();
    n = N < 400 ? n / 6 : n;
    for (let i = 0; i < n; i++) {
      const o = i * 1.31 + x * 3 + z;
      g.fillStyle = G_[i % G_.length];
      g.beginPath();
      g.ellipse(
        azar(o) * N,
        azar(o + 0.5) * N,
        ((1.5 + azar(o + 0.2) * 5) * t * N) / 512,
        ((1 + azar(o + 0.7) * 2) * t * N) / 512,
        azar(o + 0.9) * 3,
        0,
        7,
      );
      g.fill();
    }

    g.restore();
  };

  g.lineJoin = g.lineCap = 'round';
  pintarArena(grano, g, tz, raya);
  pintarPlazasDelSur(llena, raya, g, tz);
  pintarSkatepark(llena, grano, raya, g, tz);
  pintarNorte(grano, llena, raya);
  pintarSenderos(g, llena, raya);
  pintarVereda(raya, llena, g);
  // vereda oriente y rotonda: se pinta aparte y se recorta el ancho de cada calle con su vereda
  const V = banda(S0 + 6, S1 - 6, -1, -SEP - 19);
  const [cx, cz] = REV.C;

  const circ = r =>
    Array.from({ length: 72 }, (_, i) => [
      cx + Math.cos((i * PI) / 36) * r,
      cz + Math.sin((i * PI) / 36) * r,
    ]);

  const enR = Math.hypot(Math.max(x - cx, 0, cx - x - 100), Math.max(z - cz, 0, cz - z - 100)) < 62;
  if (toca(V) || enR) {
    const o = document.createElement('canvas');
    o.width = o.height = N;
    const h = o.getContext('2d');
    const g0 = g;
    g = h;
    g.lineJoin = g.lineCap = 'round';
    const pasto = circ(60).map(([a, b]) => [Math.max(a, 1904 + (b - 4607) * 0.32), b]);
    llena(V, '#a7a297');
    if (toca(V)) {
      for (let s = S0 + 6; s < S1 - 6; s += 2) {
        raya([punto(s, -SEP - 3), punto(s, -SEP - 19)], 0.06, 'rgba(70,64,56,.26)');
      }
    }

    if (enR) {
      grano(pasto, VE, CES, 1200);
    }

    g.globalCompositeOperation = 'destination-out';
    for (const c of ciudad.calles) {
      if (!c.ped && c.p.some(q => q[0] > x - 90 && q[0] < x + 190 && q[1] > z - 90 && q[1] < z + 190)) {
        raya(c.p, c.hw * 2 + 4.2, '#000');
      }
    }

    g.globalCompositeOperation = 'source-over';
    if (enR) {
      const R = REV.RR - 4.3;
      grano(circ(R), VE, CES, 900);
      raya(cierra(circ(R)), 0.4, '#d8d3c6');
      for (const [a, c] of [
        [9, '#d5d0c3'],
        [8.5, '#7a4f3a'],
        [7, '#b8452f'],
        [5.4, '#e0b23a'],
        [3.6, '#d5d0c3'],
        [3.1, VE],
      ]) {
        llena(circ(a), c);
      }
    }

    g = g0;
    g.drawImage(o, 0, 0);
  }

  // bandejón central y lado oriente
  for (const [a, b, d0, d1] of AREAS.verdes) {
    const q = banda(a, b, d0, d1);
    grano(q, VE, CES, 700);
    raya(cierra(q), 0.28, '#d5d0c3');
  }

  for (const q of AREAS.asfalto) {
    grano(q, '#56565a', ['rgba(120,114,106,.10)', 'rgba(30,30,32,.10)'], 500);
  }

  for (const [a, b] of AREAS.rayas) {
    raya([a, b], 0.11, 'rgba(236,234,226,.8)');
  }

  pintarCanchas(g, toca, tz, llena, raya, grano);
}

let cuadro = 0;

export function actualizarBrava(px, pz) {
  // cada cierto rato: muestra lo cercano y repinta fino un trozo
  if (cuadro++ % 5) {
    return;
  }

  let m = null;
  let D = 210;
  for (const t of TILES) {
    const d = Math.max(Math.abs(t.x + 50 - px), Math.abs(t.z + 50 - pz));
    t.m.visible = d < 540;
    if (d < D && !t.fino) {
      D = d;
      m = t;
    }

    if (t.fino && d > 300) {
      t.fino.dispose();
      t.fino = null;
      t.m.material.map = t.lejos;
    }
  }

  if (m) {
    const N = LIVIANO ? 512 : 1536;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    pintarBrava(c.getContext('2d'), m.x, m.z, N);
    m.fino = new THREE.CanvasTexture(c);
    m.fino.colorSpace = THREE.SRGBColorSpace;
    m.fino.anisotropy = ciudad.aniso;
    m.m.material.map = m.fino;
  }
}
