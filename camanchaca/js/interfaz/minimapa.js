// Minimapa con calles, ruta y patrullas.
import { callesEn } from '../ciudad/calles.js';
import { ciudad } from '../ciudad/datos.js';
import { jugador, partida } from '../nucleo/estado.js';
import { $, acotar, mezclar, PI } from '../nucleo/utilidades.js';

// playa, prados y edificios vectoriales para los dos mapas, agrupados por celdas de 100 m
let celM;

function planta(g, x, z, r, px) {
  if (!celM) {
    celM = new Map();

    const pon = (p, k) => {
      const X = p.map(q => q[0]);
      const Z = p.map(q => q[1]);

      const c =
        Math.floor((Math.min(...X) + Math.max(...X)) / 200) +
        ',' +
        Math.floor((Math.min(...Z) + Math.max(...Z)) / 200);

      if (!celM.has(c)) {
        celM.set(c, { b: new Path2D(), t: new Path2D() });
      }

      const u = celM.get(c)[k];
      p.forEach((q, i) => u[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
      u.closePath();
    };

    for (const e of ciudad.edif) {
      if (e.p) {
        pon(e.p, e.h > 18 ? 't' : 'b');
      }
    }

    for (const p of ciudad.huellas || []) {
      pon(p, 'b');
    }
  }

  for (const [p, k] of ciudad.mapa || []) {
    g.beginPath();
    p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    g.closePath();
    g.fillStyle = k;
    g.fill();
  }

  const n = Math.ceil(r / 100) + 1;
  const ci = Math.floor(x / 100);
  const cj = Math.floor(z / 100);
  const L = [];
  for (let i = ci - n; i <= ci + n; i++) {
    for (let j = cj - n; j <= cj + n; j++) {
      const c = celM.get(i + ',' + j);
      if (c) {
        L.push(c);
      }
    }
  }

  g.lineWidth = Math.min(1, 0.8 * px);
  g.lineJoin = 'round';
  for (const [k, f, b] of [
    ['b', '#3d5664', '#587685'],
    ['t', '#5d7c8c', '#8fb0bd'],
  ]) {
    g.fillStyle = f;
    g.strokeStyle = b;
    for (const c of L) {
      g.fill(c[k]);
      g.stroke(c[k]);
    }
  }
}

// calles vectoriales para los dos mapas: g ya viene en metros
function vias(g, x, z, r, px) {
  const L = new Set();
  const n = Math.ceil(r / 100);
  const ci = Math.floor(x / 100);
  const cj = Math.floor(z / 100);
  for (let i = ci - n; i <= ci + n; i++) {
    for (let j = cj - n; j <= cj + n; j++) {
      for (const c of callesEn(i, j)) {
        if (!c.cerrada) {
          L.add(c);
        }
      }
    }
  }

  const O = [...L].sort((a, b) => a.hw - b.hw);
  g.lineCap = g.lineJoin = 'round';

  const T_ = c => {
    g.beginPath();
    c.p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    g.stroke();
  };

  g.strokeStyle = '#1b2023';
  for (const c of O) {
    g.lineWidth = Math.max(c.hw * 2.3, 3 * px) + 3 * px;
    T_(c);
  }

  for (const c of O) {
    g.strokeStyle = c.ped
      ? '#a98c62'
      : c.nom.startsWith('AV')
        ? '#efe3c0'
        : c.hw < 2.7
          ? '#727c82'
          : '#a9b3b8';
    g.lineWidth = Math.max(c.hw * 2.3, 3 * px);
    T_(c);
  }
}

let zm_ = 1.7;

export function dibujarMinimapa() {
  const c = $('#mini canvas');
  const g = c.getContext('2d');
  const n = 440;
  const C_ = n / 2;
  const cy = n * 0.6;
  const rad = 204;
  const v = jugador.auto ? Math.abs(jugador.auto.v) : 0;
  zm_ = mezclar(zm_, jugador.auto ? acotar(1.45 - v * 0.017, 0.85, 1.45) : 2.1, 0.08);
  const e = zm_;
  const rot = jugador.yaw;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, n, n);
  g.save();
  g.beginPath();
  g.arc(C_, C_, rad, 0, 7);
  g.clip();
  g.fillStyle = '#1b5f74';
  g.fillRect(0, 0, n, n);
  g.translate(C_, cy);
  g.rotate(rot);
  g.scale(e, e);
  g.translate(-jugador.x, -jugador.z);
  g.imageSmoothingEnabled = true;
  g.drawImage(partida.plano, ciudad.x0, ciudad.z0, ciudad.x1 - ciudad.x0, ciudad.z1 - ciudad.z0);
  planta(g, jugador.x, jugador.z, 330 / e, 1 / e);
  vias(g, jugador.x, jugador.z, 330 / e, 1 / e);
  if (jugador.linea) {
    for (const [k, w] of [
      ['#3d1410', 11],
      ['#ff5a3c', 7],
    ]) {
      g.beginPath();
      jugador.linea.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      g.strokeStyle = k;
      g.lineWidth = w / e;
      g.stroke();
    }
  }

  g.restore();

  const pos = (x, z) => {
    const dx = (x - jugador.x) * e;
    const dz = (z - jugador.z) * e;
    const k = Math.cos(rot);
    const s = Math.sin(rot);
    return [C_ + dx * k - dz * s, cy + dx * s + dz * k];
  };

  const borde = ([x, y]) => {
    const dx = x - C_;
    const dy = y - C_;
    const d = Math.hypot(dx, dy);
    const m = rad - 16;
    return d > m ? [C_ + (dx / d) * m, C_ + (dy / d) * m, 1] : [x, y, 0];
  };

  for (const [x, z, col, r] of partida.mision.radar()) {
    const q = borde(pos(x, z));
    g.fillStyle = col;
    g.strokeStyle = '#14191c';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(q[0], q[1], r + 2, 0, 7);
    g.fill();
    g.stroke();
  }

  // aro: al manejar se llena con la velocidad
  g.lineWidth = 14;
  g.strokeStyle = '#0a1d24f0';
  g.beginPath();
  g.arc(C_, C_, rad + 3, 0, 7);
  g.stroke();
  g.lineWidth = 2.5;
  g.strokeStyle = '#e3b75c';
  for (const k of [-4, 9]) {
    g.beginPath();
    g.arc(C_, C_, rad + k, 0, 7);
    g.stroke();
  }

  if (jugador.auto) {
    const a = PI * 0.75;
    const t = acotar(v / 45, 0, 1);
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.strokeStyle = '#ffffff30';
    g.beginPath();
    g.arc(C_, C_, rad + 3, a, a + PI * 1.5);
    g.stroke();
    g.strokeStyle = t > 0.7 ? '#ff5a3c' : '#f7c04a';
    if (t > 0.01) {
      g.beginPath();
      g.arc(C_, C_, rad + 3, a, a + PI * 1.5 * t);
      g.stroke();
    }
  }

  {
    const x = C_ + Math.sin(rot) * (rad - 4);
    const y = C_ - Math.cos(rot) * (rad - 4);
    g.fillStyle = '#0a1d24';
    g.strokeStyle = '#e3b75c';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, 17, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#f6ead0';
    g.font = '800 21px Montserrat, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('N', x, y + 1);
  }

  g.save();
  g.translate(C_, cy);
  g.fillStyle = '#ffffff22';
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, 92, -PI / 2 - 0.5, -PI / 2 + 0.5);
  g.fill();
  g.rotate(jugador.yaw - (jugador.auto ? jugador.auto.a : partida.yo.a) + PI);
  g.beginPath();
  g.moveTo(0, -22);
  g.lineTo(15, 17);
  g.lineTo(0, 9);
  g.lineTo(-15, 17);
  g.closePath();
  g.fillStyle = '#fff';
  g.strokeStyle = '#14191c';
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.stroke();
  g.fill();
  g.restore();
}
