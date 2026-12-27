// Piezas del cuerpo que comparten todos los personajes.
import { INDICE_HUESO, suavizar } from './modelo.js';

export const cl = (x, a, b) => Math.max(a, Math.min(b, x));

export function pierna(s) {
  const c = s < 0 ? INDICE_HUESO.cadI : INDICE_HUESO.cadD;
  const r = c + 1;
  return (x, y) =>
    y > 0.8 ? [c, INDICE_HUESO.raiz, suavizar(0.8, 0.92, y) * 0.8] : [c, r, 1 - suavizar(0.4, 0.52, y)];
}

export function brazo(s) {
  const h = s < 0 ? INDICE_HUESO.homI : INDICE_HUESO.homD;
  return (x, y) =>
    y > 1.27
      ? [h, INDICE_HUESO.torso, suavizar(1.27, 1.38, y) * 0.7]
      : [h, h + 1, 1 - suavizar(1.0, 1.12, y)];
}

export const tronco = (x, y) => [INDICE_HUESO.raiz, INDICE_HUESO.torso, suavizar(0.9, 1.08, y)];

export function cara(p, o) {
  // cabeza grande, ojos almendrados, cejas, nariz y boca
  const { piel, pelo, ojo = '#4b2f1c', y = 1.585, viejo } = o;
  const c = INDICE_HUESO.cabeza;
  p.cil(0.05, 0.058, 0.12, 0, 1.42, 0, piel, (a, b) => [INDICE_HUESO.torso, c, suavizar(1.36, 1.44, b)]);
  p.esf(0.15, 0, y + 0.012, 0, piel, c, [0.95, 1.04, 0.98], [0, 0, 0], 16);
  p.esf(0.105, 0, y - 0.075, 0.022, piel, c, [1.02, 0.8, 1.06], [0, 0, 0], 14);
  p.b = 0;
  for (const s of [-1, 1]) {
    p.esf(0.036, s * 0.142, y - 0.012, -0.004, piel, c, [0.5, 1, 0.75]);
    p.esf(0.034, s * 0.057, y + 0.008, 0.128, '#fdfaf4', c, [0.95, 1.18, 0.45], [0, s * 0.38, 0]);
    p.esf(0.021, s * 0.056, y + 0.006, 0.1405, ojo, c, [0.95, 1.25, 0.4], [0, s * 0.34, 0], 10);
    p.esf(0.0115, s * 0.056, y + 0.005, 0.1475, '#17100d', c, [1, 1.3, 0.4], [0, s * 0.34, 0], 8);
    p.esf(0.006, s * 0.056 + 0.008, y + 0.016, 0.1515, '#ffffff', c, [1, 1, 0.5], [0, 0, 0], 6);
    p.caja(0.06, 0.011, 0.016, s * 0.058, y + 0.064, 0.134, o.cejas || pelo, c, [
      0,
      s * 0.36,
      s * (o.enoja ? 0.2 : -0.12),
    ]);
    if (o.cejas) {
      p.esf(0.034, s * 0.058, y + 0.066, 0.134, o.cejas, c, [1.05, 0.36, 0.5], [0, s * 0.36, s * -0.14], 8);
    }

    p.esf(0.0365, s * 0.057, y + 0.021, 0.1265, piel, c, [1, 0.86, 0.47], [-0.25, s * 0.38, 0]);
    p.caja(0.06, 0.008, 0.012, s * 0.058, y + 0.031, 0.143, '#2a1a14', c, [0, s * 0.38, s * -0.1]);
  }

  p.esf(0.021, 0, y - 0.032, 0.15, piel, c, [0.8, 0.9, 1.05]);
  if (!o.sinBoca) {
    p.esf(0.03, 0, y - 0.083, 0.124, '#9c4a3e', c, [1.05, 0.22, 0.4]);
  }

  if (viejo) {
    for (const s of [-1, 1]) {
      p.caja(0.03, 0.004, 0.01, s * 0.085, y - 0.03, 0.118, '#a07055', c, [0, s * 0.7, s * 0.5]);
    }
  }

  p.b = 1;
}
