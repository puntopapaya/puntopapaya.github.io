// Ciclo de caminata y soltura del cuerpo.
import { mezclar, PI } from '../nucleo/utilidades.js';
import { suavizar } from './modelo.js';
import { cl } from './rasgos.js';

// caminata: las piernas siguen el ciclo real (talón, apoyo, despegue, vuelo) y la cadera baja lo justo para que el pie de apoyo quede en el suelo
function camp(x, c, w) {
  let d = x - c;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return Math.exp(-((d / w) ** 2));
}

export function caminata(p, v, dt, t) {
  const A = cl(v / 1.45, 0, 1.25);
  const W = suavizar(0.05, 0.5, v);
  const zanc = (1.02 + 0.24 * Math.min(v, 3)) * p.esc;
  p.f = (p.f + ((v * dt) / zanc) * 2 * PI) % (2 * PI);
  const k = 1 - Math.exp(-(p.prota ? 20 : 14) * dt);

  const q = (o, e, a) => {
    o.rotation[e] = mezclar(o.rotation[e], a, k);
  };

  const s = Math.sin(p.f);
  const res = Math.sin(t * 1.9 + p.id);
  const len = Math.sin(t * 0.43 + p.id * 2);
  let bajo = -9;
  for (let i = 0; i < 2; i++) {
    const f = p.f + i * PI;
    const c = -(0.4 * Math.cos(f) + 0.05) * A * W + (1 - W) * (i ? -0.03 : 0.02) * (1 + len);

    const r =
      (0.07 + 0.17 * camp(f, 0.8, 0.55) * A + (0.62 + 0.42 * A) * camp(f, 4.75, 0.8)) * W +
      (1 - W) * (0.05 + (i ? 0.05 : 0) * (1 + len));

    const pi = (-0.28 * camp(f, 0, 0.5) + 0.55 * camp(f, 3.75, 0.6)) * A * W;
    q(p.L[i], 'x', c);
    q(p.R[i], 'x', r);
    q(p.pie[i], 'x', -(c + r) * (1 - 0.55 * camp(f, 4.75, 1) * W) + pi);
    q(p.L[i], 'z', (i ? 1 : -1) * 0.025);
    const h = p.L[i].rotation.x;
    const K = p.R[i].rotation.x;
    bajo = Math.max(bajo, 0.38 * Math.cos(h) + 0.37 * Math.cos(h + K));
    const f2 = f + PI;
    q(p.L[i + 2], 'x', -0.42 * Math.cos(f2) * A * W + 0.05 + (1 - W) * res * 0.015);
    q(p.L[i + 2], 'z', (i ? 1 : -1) * (p.prota ? 0.2 : 0.07) + (1 - W) * (i ? 1 : -1) * res * 0.012);
    q(p.R[i + 2], 'x', -0.18 - (0.2 + 0.22 * (0.5 + 0.5 * Math.cos(f2))) * A * W);
  }

  p.raiz.position.y = mezclar(p.raiz.position.y, 0.86 + bajo - 0.75, 1 - Math.exp(-30 * dt));
  p.raiz.position.x = mezclar(p.raiz.position.x, s * 0.022 * W + (1 - W) * len * 0.016, k);
  q(p.raiz, 'y', -Math.cos(p.f) * 0.11 * A * W);
  q(p.raiz, 'z', s * -0.035 * A * W);
  q(p.tr, 'x', 0.035 + 0.045 * A * W + (1 - W) * res * 0.012);
  q(p.tr, 'y', Math.cos(p.f) * 0.2 * A * W);
  q(p.tr, 'z', s * 0.03 * A * W);
  q(
    p.cab,
    'y',
    -Math.cos(p.f) * 0.09 * A * W + (p.mira || 0) + (1 - W) * Math.sin(t * 0.31 + p.id * 3) * 0.45,
  );
  q(p.cab, 'x', -0.04 - 0.03 * A * W + Math.sin(p.f * 2) * 0.012 * W);
  p.carga.rotation.x = mezclar(p.carga.rotation.x, Math.sin(p.f * 2 - 0.9) * 0.05 * A * W, k);
  p.carga.rotation.z = mezclar(p.carga.rotation.z, Math.sin(p.f - 0.6) * 0.05 * W, k);
}

// al correr, saltar o trepar manda la postura del juego; aquí se acomoda el resto del cuerpo
export function soltura(p, dt) {
  const k = 1 - Math.exp(-14 * dt);
  const s = Math.sin(p.f);
  p.raiz.position.y = mezclar(p.raiz.position.y, 0.86, k);
  p.raiz.position.x = mezclar(p.raiz.position.x, 0, k);
  for (const [o, e, a] of [
    [p.raiz, 'y', s * 0.14],
    [p.raiz, 'z', 0],
    [p.tr, 'y', -s * 0.3],
    [p.tr, 'z', 0],
    [p.cab, 'y', s * 0.14],
    [p.cab, 'x', -0.12],
    [p.L[2], 'z', -0.16],
    [p.L[3], 'z', 0.16],
    [p.carga, 'x', Math.cos(p.f * 2) * 0.09],
    [p.carga, 'z', s * 0.06],
  ]) {
    o.rotation[e] = mezclar(o.rotation[e], a, k);
  }

  for (let i = 0; i < 2; i++) {
    p.pie[i].rotation.x = mezclar(
      p.pie[i].rotation.x,
      cl(-(p.L[i].rotation.x + p.R[i].rotation.x) * 0.55, -0.6, 0.7),
      k,
    );
  }
}
