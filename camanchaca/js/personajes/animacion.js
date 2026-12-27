// Poses de cada persona según lo que hace.
import { escena } from '../nucleo/escena.js';
import { jugador } from '../nucleo/estado.js';
import { acotar, mezclar, PI } from '../nucleo/utilidades.js';
import { caminata, soltura } from './caminata.js';
import { crearPersona as hacerPersona } from './persona.js';

export const crearPersona = (id, o) => hacerPersona(escena, id, false, o);

export function moverYo(p, dt) {
  // postura: correr, saltar, trepar, impulsarse y rodar
  const E = jugador.mant
    ? 'mant'
    : jugador.trepa
      ? 'trepa'
      : jugador.muro
        ? 'muro'
        : jugador.barre > 0
          ? 'barre'
          : jugador.mortal > 0
            ? 'mortal'
            : jugador.rueda > 0
              ? 'rueda'
              : !jugador.piso
                ? jugador.valla > 0
                  ? 'valla'
                  : 'aire'
                : 'pie';

  const v = p.v;
  const c = acotar(v / 9, 0, 1);
  p.f += E === 'trepa' ? (jugador.vt || 0) * dt * 2.7 : (v < 3 ? v * 2.6 : 5 + v * 0.93) * dt;
  const s = Math.sin(p.f);
  const q = Math.cos(p.f);
  if (E === 'pie' && v < 3.3) {
    const la = acotar(-(p.va || 0) * 0.03, -0.12, 0.12);
    p.f -= (v < 3 ? v * 2.6 : 5 + v * 0.93) * dt;
    caminata(p, v, dt, performance.now() / 1000);
    p.lean = mezclar(p.lean || 0, 0, 0.2);
    p.lado = mezclar(p.lado || 0, la, 0.1);
    p.g.rotation.set(p.lean, p.a, p.lado);
    p.g.position.set(p.x, p.y, p.z);
    return;
  }

  soltura(p, dt);
  let P;
  let lean = 0;
  let tr = 0;
  let gx = 0;
  let bob = 0;
  // P: caderas, hombros, rodillas, codos (izquierda, derecha)
  if (E === 'pie') {
    const a = acotar(v / 4, 0, 1) * mezclar(0.5, 1.05, c);
    P = [
      -s * a - c * 0.25,
      s * a - c * 0.25,
      s * a * 0.95,
      -s * a * 0.95,
      Math.max(0, q) * a * 1.5 + c * 0.15,
      Math.max(0, -q) * a * 1.5 + c * 0.15,
      -0.12 - c * 1.35,
      -0.12 - c * 1.35,
    ];
    lean = c * 0.26;
    bob = Math.abs(q) * c * 0.07;
  } else if (E === 'aire') {
    const u = acotar(jugador.vy / 6, -1, 1);
    P = [-1.15 - u * 0.25, 0.45, -0.9 - u * 0.5, 0.8 - (1 - u) * 1.1, 1.3, 0.7, -0.6, -0.5];
    lean = 0.12 + u * 0.1;
  } else if (E === 'trepa') {
    P = [
      -1.05 - s * 0.55,
      -1.05 + s * 0.55,
      -2.55 + s * 0.4,
      -2.55 - s * 0.4,
      1.5 + s * 0.5,
      1.5 - s * 0.5,
      -0.5 - s * 0.35,
      -0.5 + s * 0.35,
    ];
  } else if (E === 'mant') {
    const t = jugador.mant.t;
    P = [-1.7 * t, -0.5, mezclar(-2.5, 0.2, t), mezclar(-2.5, 0.2, t), 1.9 * t, 0.8, -0.4, -0.4];
    lean = 0.5 * Math.sin(t * PI);
  } else if (E === 'muro') {
    P = [
      -s * 1.05 - 0.3,
      s * 1.05 - 0.3,
      s,
      -s,
      Math.max(0, q) * 1.6 + 0.2,
      Math.max(0, -q) * 1.6 + 0.2,
      -1.2,
      -1.2,
    ];
    lean = 0.2;
  } else if (E === 'barre') {
    P = [-1.45, -1.1, 0.9, 0.5, 0.15, 0.9, -0.3, -0.3];
    lean = -0.95;
    bob = -0.3;
  } else if (E === 'valla') {
    P = [-1.75, -1.2, -0.2, 0.75, 1.5, 0.5, -0.1, -0.4];
    lean = 0.35;
  } else if (E === 'mortal') {
    P = [-2.1, -2.1, -1.1, -1.1, 2.3, 2.3, -1.4, -1.4];
    tr = 0.45;
    gx = (1 - jugador.mortal / 0.62) * 2 * PI;
  } else {
    P = [-2, -2, -1.2, -1.2, 2.2, 2.2, -1.5, -1.5];
    tr = 0.5;
    const u = 1 - jugador.rueda / 0.5;
    gx = u * 2 * PI;
    bob = (0.45 * ((1 - Math.cos(gx)) / 2) ** 2 - 0.5) * Math.min(1, 6 * u, 6 * (1 - u));
  }

  const k = 1 - Math.exp(-(E === 'pie' ? 22 : 16) * dt);
  for (let i = 0; i < 4; i++) {
    p.L[i].rotation.x = mezclar(p.L[i].rotation.x, P[i], k);
    p.R[i].rotation.x = mezclar(p.R[i].rotation.x, P[i + 4], k);
  }

  p.tr.rotation.x = mezclar(p.tr.rotation.x, tr, k);
  p.lean = mezclar(p.lean || 0, lean, k);
  p.lado = mezclar(
    p.lado || 0,
    E === 'pie' ? acotar(-(p.va || 0) * c * 0.07, -0.3, 0.3) : E === 'muro' ? jugador.muro.l * 0.42 : 0,
    1 - Math.exp(-8 * dt),
  );
  const h = 0.95;
  const x = p.lean * (gx ? 0 : 1) + gx;
  p.g.rotation.set(x, p.a, p.lado);
  p.g.position.set(
    p.x - Math.sin(p.a) * h * Math.sin(gx),
    p.y + bob + h * (1 - Math.cos(gx)),
    p.z - Math.cos(p.a) * h * Math.sin(gx),
  );
}

export function animar(p, dt) {
  caminata(p, p.vv, dt, performance.now() / 1000);
  p.g.position.set(p.x, p.y, p.z);
  p.g.rotation.y = p.a;
}

// los que corren detrás tuyo usan la misma postura de carrera
export function correrOtro(p, v, dt, E = 'pie') {
  const c = acotar(v / 9, 0, 1);
  p.f += (E === 'trepa' ? 13 : 5 + v * 0.93) * dt;
  const s = Math.sin(p.f);
  const q = Math.cos(p.f);
  const a = acotar(v / 4, 0, 1) * mezclar(0.5, 1.05, c);
  soltura(p, dt);
  let P;
  let g = c * 0.24;
  let h = Math.abs(q) * c * 0.07;
  let r = 22;
  if (E === 'trepa') {
    P = [
      -1.1 - s * 0.7,
      -1.1 + s * 0.7,
      -2.5 + s * 0.6,
      -2.5 - s * 0.6,
      1.4 + s * 0.5,
      1.4 - s * 0.5,
      -0.5,
      -0.5,
    ];
    g = -0.08;
    h = 0;
  } else if (E === 'valla') {
    P = [-1.5, -0.2, -0.4, -1.7, 0.5, 1.3, -0.3, -0.6];
    g = 0.3;
    h = 0;
  } else if (E === 'aire') {
    P = [-1.15, 0.45, -1.6, 0.5, 1.3, 0.7, -0.6, -0.5];
    g = 0.16;
    h = 0;
  } else if (E === 'lanza') {
    P = [0.35, 0.15, -2.75, -2.75, 0.2, 0.35, -0.1, -0.1];
    g = 1.15;
    h = 0.35;
    r = 14;
  } else if (E === 'mortal') {
    P = [-1.9, -1.9, -1.1, -1.1, 2.1, 2.1, -1.2, -1.2];
    g = p.vuelta || 0;
    h = 0.1;
    r = 60;
  } else {
    P = [
      -s * a - c * 0.25,
      s * a - c * 0.25,
      s * a * 0.95,
      -s * a * 0.95,
      Math.max(0, q) * a * 1.5 + c * 0.15,
      Math.max(0, -q) * a * 1.5 + c * 0.15,
      -0.12 - c * 1.35,
      -0.12 - c * 1.35,
    ];
  }

  const k = 1 - Math.exp(-r * dt);
  for (let i = 0; i < 4; i++) {
    p.L[i].rotation.x = mezclar(p.L[i].rotation.x, P[i], k);
    p.R[i].rotation.x = mezclar(p.R[i].rotation.x, P[i + 4], k);
  }

  p.tr.rotation.x = mezclar(p.tr.rotation.x, 0, k);
  p.gi = E === 'mortal' ? g : mezclar(p.gi > 3 ? p.gi - PI * 2 : p.gi || 0, g, 1 - Math.exp(-13 * dt));
  p.g.rotation.set(p.gi, p.a, 0);
  p.g.position.set(p.x, p.y + h, p.z);
  p.borde.visible = true;
}
