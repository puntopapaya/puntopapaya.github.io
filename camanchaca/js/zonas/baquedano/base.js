// Herramientas de las casonas de Baquedano.
import { THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';

export const B = '#f5f3ec';
export const V = '#33424a';
export const FON = 14;
export const A = 1.9;

export function arco(q, w, h, x, y, z, k, d) {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, PI, 0, true);
  s.lineTo(r, 0);
  q.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }), k, x, y, z);
}

export function baranda(q, w, x, y, z, k, h = 0.92) {
  q.caja(w, 0.11, 0.15, x, y + h - 0.1, z, k);
  q.caja(w, 0.09, 0.15, x, y, z, k);
  const n = Math.max(1, Math.round(w / 0.36));
  for (let i = 0; i <= n; i++) {
    q.caja(0.09, h - 0.1, 0.09, x - w / 2 + (i * w) / n, y + 0.05, z, k);
  }
}

export function ventana(q, x, y, z, w, h, m, o = {}) {
  if (o.arco) {
    arco(q, w + 0.34, h + 0.17, x, y, z, m, 0.07);
    arco(q, w, h, x, y, z + 0.03, V, 0.07);
  } else {
    q.caja(w + 0.32, h + 0.16, 0.1, x, y, z + 0.02, m);
    q.caja(w, h, 0.1, x, y, z + 0.05, V);
  }

  q.caja(0.06, h, 0.05, x, y, z + 0.11, m);
  q.caja(w, 0.06, 0.05, x, y + h * 0.52, z + 0.11, m);
  q.caja(w + 0.5, 0.13, 0.26, x, y - 0.1, z + 0.1, m);
  if (!o.arco) {
    q.caja(w + 0.6, 0.16, 0.3, x, y + h + 0.16, z + 0.1, m);
  }

  if (o.dos) {
    const s = new THREE.Shape(
      [
        [-w / 2 - 0.35, 0],
        [w / 2 + 0.35, 0],
        [0, 0.38],
      ].map(a => new THREE.Vector2(...a)),
    );

    q.add(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }), m, x, y + h + 0.3, z);
  }

  if (o.reja) {
    for (let i = 1; i < 6; i++) {
      q.caja(0.03, h, 0.03, x - w / 2 + (i * w) / 6, y, z + 0.17, o.reja);
    }
  }
}

export function puerta(q, x, y, z, w, h, m, k, o = {}) {
  if (o.arco) {
    arco(q, w + 0.36, h + 0.2, x, y, z, m, 0.07);
    arco(q, w, h, x, y, z + 0.03, V, 0.07);
  } else {
    q.caja(w + 0.36, h + 0.18, 0.1, x, y, z + 0.02, m);
  }

  const H = h - 0.62;
  q.caja(w, H, 0.12, x, y, z + 0.06, k);
  if (!o.arco) {
    q.caja(w - 0.1, 0.42, 0.08, x, y + H + 0.1, z + 0.06, V);
  }

  q.caja(0.04, H, 0.04, x, y, z + 0.13, m);
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [0.15, 0.8],
      [1.1, H - 1.3],
    ]) {
      q.caja(w * 0.32, b, 0.03, x + s * w * 0.25, y + a, z + 0.135, m);
    }
  }

  if (!o.arco) {
    q.caja(w + 0.7, 0.18, 0.34, x, y + h + 0.16, z + 0.1, m);
  }
}

// las esquinas quedan a unos seis metros del eje de cada calle: [medida en vista de calle, posición final]
export const CUADRA = {
  O: [
    [108.5, 108.5], [146.5, 151.3], [165, 163.5], [222.5, 231], [250, 243.2], [345, 351], [371, 364.8],
    [454.6, 461.5], [475, 474], [557, 563], [576, 575.5], [674, 681.1], [696.7, 695], [788, 792],
    [807, 804.5], [893, 893],
  ],
  E: [
    [64, 64], [90, 87.5], [104.5, 99.7], [161, 159.8], [176, 172.15], [234.5, 241.6], [255, 254.55],
    [343, 351.5], [367, 364.5], [429.5, 437], [476, 475], [557.6, 563.5], [577.3, 576], [676, 683.5],
    [697, 696], [787, 793.5], [808.4, 806], [896, 896],
  ],
};
