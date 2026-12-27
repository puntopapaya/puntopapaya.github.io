// Dibujo del suelo: manzanas, veredas, calzadas y cruces.
import { azar } from '../nucleo/motor3d.js';
import { camino, enCalle, marcas, rodada } from './calles.js';
import { ciudad, TB, TILE, TS } from './datos.js';

const enPaseo = c =>
  (c.enP ??= !!c.ped && /BAQUEDANO/i.test(c.nom) && c.p.every(q => q[0] < 60 && q[1] > 40 && q[1] < 908)); // el Paseo Baquedano lleva su propio pavimento encima

let grano;

function hacerGrano() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 11;
  }

  g.putImageData(d, 0, 0);
  return c;
}

/** Rellenos por manzana. */
function pintarManzanas(g, ox, oz, s, bl) {
  for (const b of bl) {
    if (b.a > 60000) {
      continue;
    }

    g.save();
    camino(g, b.p, ox, oz, s, 1);
    g.clip();
    if ((b.centro ??= b.p.every(u => u[0] > -110 && u[0] < 250 && u[1] > 55 && u[1] < 935))) {
      g.fillStyle = '#a7a297';
      g.fill();
      g.restore();
      continue;
    } // centro histórico: vereda pareja hasta las fachadas

    g.globalAlpha = 0.55;
    g.fillStyle = '#a5937b';
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = '#a7a297';
    g.lineWidth = 5 * s;
    g.stroke();
    g.restore();
  }
}

/** Primero paseos y pasajes; las calles principales quedan encima. */
function pintarVeredas(g, ox, oz, s, st) {
  for (const c of st) {
    camino(g, c.p, ox, oz, s);
    g.strokeStyle = '#d3cec2';
    g.lineWidth = (c.hw * 2 + 0.44) * s;
    g.stroke();
  }

  const nudos = new Set();
  for (const c of st) {
    if (!c.ped) {
      nudos.add(c.n0);
      nudos.add(c.n1);
    }
  }

  const esq = [];
  for (const n of nudos) {
    for (const q of (n.esq ??= esquinas(n))) {
      esq.push(q);
    }
  }

  const curva = q => {
    g.beginPath();
    q.forEach(([x, z], i) => {
      if (!i) {
        g.moveTo((x - ox) * s, (z - oz) * s);
      } else if (i === 1) {
        g.quadraticCurveTo((q[3][0] - ox) * s, (q[3][1] - oz) * s, (q[1][0] - ox) * s, (q[1][1] - oz) * s);
      }
    });
  };

  g.strokeStyle = '#d3cec2';
  g.lineWidth = 0.44 * s;
  for (const { q } of esq) {
    curva(q);
    g.stroke();
  }

  for (const c of st) {
    camino(g, c.p, ox, oz, s);
    g.strokeStyle = c.ped ? '#a89a86' : c.hw < 2.7 ? '#5b5854' : '#393a3e';
    g.lineWidth = c.hw * 2 * s;
    g.stroke();
  }

  for (const c of st) {
    if (!c.ped) {
      camino(g, c.p, ox, oz, s);
      g.strokeStyle = c.hw < 2.7 ? '#66635f' : '#45464a';
      g.lineWidth = (c.hw * 2 - 0.5) * s;
      g.stroke();
    }
  } // cuneta más oscura junto a la solera

  for (const { q, f } of esq) {
    curva(q);
    g.lineTo((q[2][0] - ox) * s, (q[2][1] - oz) * s);
    g.closePath();
    g.fillStyle = f;
    g.fill();
  }
}

/** Huella de ruedas, parches y grietas. */
function pintarHuellas(g, ox, oz, tam, s, st) {
  for (const c of st) {
    if (rodada(c)) {
      // huella de ruedas, parches y tapas de cámara
      for (let u = 9; u < c.L - 9; u += 4) {
        const a = enCalle(c, u);
        const b = enCalle(c, Math.min(u + 4.05, c.L - 9));
        if (a.x < ox - 8 || a.x > ox + tam + 8 || a.z < oz - 8 || a.z > oz + tam + 8) {
          continue;
        }

        const k = Math.cos(a.ang);
        const m = -Math.sin(a.ang);
        const kb = Math.cos(b.ang);
        const mb = -Math.sin(b.ang);

        const L = (o, w, col) => {
          g.strokeStyle = col;
          g.lineWidth = w * s;
          g.beginPath();
          g.moveTo((a.x + k * o - ox) * s, (a.z + m * o - oz) * s);
          g.lineTo((b.x + kb * o - ox) * s, (b.z + mb * o - oz) * s);
          g.stroke();
        };

        for (const l of [-1, 1]) {
          for (const e of [-0.75, 0.75]) {
            L((l * c.hw) / 2 + e, 0.55, 'rgba(24,24,28,.13)');
          }
        }

        const f = azar(a.x * 1.3 + a.z * 2.1);
        if (f < 0.07) {
          L((f * 28 - 1) * (c.hw - 1.4), 1.3 + f * 8, 'rgba(38,38,42,.4)');
        } else if (f > 0.94) {
          g.beginPath();
          g.arc((a.x + k * c.hw * 0.45 - ox) * s, (a.z + m * c.hw * 0.45 - oz) * s, 0.36 * s, 0, 7);
          g.fillStyle = '#2f3033';
          g.fill();
          g.strokeStyle = '#6a6863';
          g.lineWidth = 0.08 * s;
          g.stroke();
        }
      }
    }
  }
}

/** Líneas, cruces y flechas. */
function pintarDemarcacion(g, ox, oz, s, st) {
  for (const c of st) {
    if (c.ped) {
      g.strokeStyle = '#8d7d69';
      g.setLineDash([0.12 * s, 1.1 * s]);
      camino(g, c.p, ox, oz, s);
      g.lineWidth = c.hw * 1.96 * s;
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = '#5b5148';
      for (const o of [-0.6, 0.6]) {
        g.save();
        const a = enCalle(c, c.L / 2).ang;
        g.translate(Math.cos(a) * o * s, -Math.sin(a) * o * s);
        camino(g, c.p, ox, oz, s);
        g.lineWidth = 0.1 * s;
        g.stroke();
        g.restore();
      }

      continue;
    }

    if (c.hw < 2.7) {
      continue;
    }

    const P = (c.marcas ??= marcas(c));
    g.strokeStyle = 'rgba(243,241,234,.94)';
    g.setLineDash([]);
    for (const [x1, z1, x2, z2, w, cebra] of P) {
      if (cebra) {
        g.setLineDash([0.5 * s, 0.5 * s]);
      }

      g.lineWidth = w * s;
      g.beginPath();
      g.moveTo((x1 - ox) * s, (z1 - oz) * s);
      g.lineTo((x2 - ox) * s, (z2 - oz) * s);
      g.stroke();
      if (cebra) {
        g.setLineDash([]);
      }
    }
  }
}

export function pintar(g, ox, oz, tam, px, det) {
  const s = px / tam;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  {
    // ampliar la foto base en dos pasos: el primero cuida la suavidad y el segundo es rápido (de una sola vez tardaba unos 100 ms)
    const n = 192;
    const b = (pintar.b ??= document.createElement('canvas'));
    const k = n / (n - 8);
    const t = tam * k;
    const o = (t - tam) / 2;
    b.width = b.height = n;
    const f = b.getContext('2d');
    f.imageSmoothingQuality = 'high';
    f.fillStyle = '#8f8a80';
    f.fillRect(0, 0, n, n);
    f.drawImage(
      ciudad.sat,
      (ox - o - ciudad.x0) / ciudad.c,
      (oz - o - ciudad.z0) / ciudad.c,
      t / ciudad.c,
      t / ciudad.c,
      0,
      0,
      n,
      n,
    );
    g.imageSmoothingQuality = 'medium';
    g.drawImage(b, 4, 4, n - 8, n - 8, 0, 0, px, px);
  }

  if (!det) {
    return;
  }

  const st = [];
  const bl = []; // la baldosa puede tocar varias celdas del índice
  for (let i = Math.floor(ox / TILE); i <= Math.floor((ox + tam - 0.01) / TILE); i++) {
    for (let j = Math.floor(oz / TILE); j <= Math.floor((oz + tam - 0.01) / TILE); j++) {
      for (const c of TS.get(i + j * 10000) || []) {
        if (!st.includes(c) && !enPaseo(c)) {
          st.push(c);
        }
      }

      for (const b of TB.get(i + j * 10000) || []) {
        if (!bl.includes(b)) {
          bl.push(b);
        }
      }
    }
  }

  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#8f8a80';
  for (const c of st) {
    camino(g, c.p, ox, oz, s);
    g.lineWidth = (c.hw * 2 + 4.6) * s;
    g.stroke();
  }

  pintarManzanas(g, ox, oz, s, bl);
  st.sort((a, b) => b.ped - a.ped || a.hw - b.hw); // primero paseos y pasajes; las calles principales quedan encima
  pintarVeredas(g, ox, oz, s, st);
  g.lineCap = 'butt';
  pintarHuellas(g, ox, oz, tam, s, st);
  pintarDemarcacion(g, ox, oz, s, st);
  g.fillStyle = g.createPattern(grano, 'repeat');
  g.fillRect(0, 0, px, px);
}

// esquinas redondeadas entre cada par de calles vecinas del cruce
function esquinas(n) {
  const A = n.a
    .filter(([c]) => !c.ped && c.L > 7)
    .map(([c, e]) => {
      const p = enCalle(c, e ? c.L - Math.min(6, c.L / 2) : Math.min(6, c.L / 2));
      const dx = p.x - n.p[0];
      const dz = p.z - n.p[1];
      const l = Math.hypot(dx, dz) || 1;
      return { x: dx / l, z: dz / l, w: c.hw, a: Math.atan2(dz, dx) };
    })
    .sort((a, b) => a.a - b.a);

  const R = [];
  if (A.length < 2) {
    return R;
  }

  A.forEach((a, i) => {
    const b = A[(i + 1) % A.length];
    let f = b.a - a.a;
    if (f <= 0) {
      f += 2 * Math.PI;
    }

    if (f < 0.6 || f > 2.7) {
      return;
    }

    const ax = n.p[0] - a.z * a.w;
    const az = n.p[1] + a.x * a.w;
    const bx = n.p[0] + b.z * b.w;
    const bz = n.p[1] - b.x * b.w;
    const den = a.x * b.z - a.z * b.x;
    if (Math.abs(den) < 0.2) {
      return;
    }

    const t = ((bx - ax) * b.z - (bz - az) * b.x) / den;
    const X = [ax + a.x * t, az + a.z * t];
    const pas = Math.min(a.w, b.w) < 2.7;
    const r = Math.min(pas ? 2.5 : 7, Math.max(1.5, (pas ? 1.6 : 4) / Math.tan(f / 2)));
    if (Math.hypot(X[0] - n.p[0], X[1] - n.p[1]) > 24) {
      return;
    }

    R.push({
      q: [[X[0] + a.x * r, X[1] + a.z * r], [X[0] + b.x * r, X[1] + b.z * r], X, X],
      f: pas && a.w < 2.7 && b.w < 2.7 ? '#66635f' : '#45464a',
    });
  });
  return R;
}

export function mapaCanvas(w, estilo) {
  // plano completo para minimapa y mapa grande
  const s = w / (ciudad.x1 - ciudad.x0);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = Math.round((ciudad.z1 - ciudad.z0) * s);
  const g = c.getContext('2d');
  g.drawImage(ciudad.sat, 0, 0, c.width, c.height);
  if (estilo) {
    const q = document.createElement('canvas');
    q.width = ciudad.w;
    q.height = ciudad.h;
    const f = q.getContext('2d');
    const d = f.createImageData(ciudad.w, ciudad.h);
    for (let i = 0; i < ciudad.H.length; i++) {
      const h = ciudad.H[i];
      const v = h < 0 ? [38, 78, 98] : h > 90 ? [84, 82, 76] : [50, 56, 61];
      const sh = h > 0 && i % ciudad.w ? Math.max(-12, Math.min(12, (h - ciudad.H[i - 1]) * 3)) : 0;
      d.data.set([v[0] + sh, v[1] + sh, v[2] + sh, 255], i * 4);
    }

    f.putImageData(d, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(q, 0, 0, c.width, c.height);
    // línea de costa nítida: mar, borde claro y tierra según la altura interpolada en cada punto
    const W_ = c.width;
    const H_ = c.height;
    const im = g.getImageData(0, 0, W_, H_);
    const D = im.data;
    const kx = ciudad.w / W_;
    const kz = ciudad.h / H_;
    for (let j = 0; j < H_; j++) {
      const v = Math.max(0, Math.min(ciudad.h - 1.001, j * kz - 0.5));
      const b = v | 0;
      const tv = v - b;
      for (let i = 0; i < W_; i++) {
        const u = Math.max(0, Math.min(ciudad.w - 1.001, i * kx - 0.5));
        const a = u | 0;
        const tu = u - a;
        const o = b * ciudad.w + a;

        const h =
          (ciudad.H[o] * (1 - tu) + ciudad.H[o + 1] * tu) * (1 - tv) +
          (ciudad.H[o + ciudad.w] * (1 - tu) + ciudad.H[o + ciudad.w + 1] * tu) * tv;

        const p = (j * W_ + i) * 4;
        if (h < 0) {
          const f = Math.max(-1, h / 14);
          D[p] = 44 + f * 16;
          D[p + 1] = 92 + f * 26;
          D[p + 2] = 116 + f * 28;
        } else if (D[p + 2] > 72) {
          D[p] = 50;
          D[p + 1] = 56;
          D[p + 2] = 61;
        }
      }
    }

    g.putImageData(im, 0, 0);
  }

  g.lineCap = g.lineJoin = 'round';
  for (const k of ciudad.calles.filter(c => !estilo || !c.cerrada)) {
    camino(g, k.p, ciudad.x0, ciudad.z0, s);
    g.strokeStyle = estilo ? (k.nom.startsWith('AV') ? '#e9dcb8' : '#8f999f') : 'rgba(70,70,74,.75)';
    g.lineWidth = estilo ? (k.nom.startsWith('AV') ? 4.4 : 2.4) : k.hw * 2 * s;
    g.stroke();
  }

  return c;
}

export function prepararGrano() {
  grano = hacerGrano();
}
