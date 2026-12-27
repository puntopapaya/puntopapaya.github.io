// Peatones que caminan por las veredas.
import { calleCerca, enCalle } from '../ciudad/calles.js';
import { ciudad } from '../ciudad/datos.js';
import { altura } from '../ciudad/relieve.js';
import { alto, empujar, tapado } from '../nucleo/cuerpos.js';
import { jugador } from '../nucleo/estado.js';
import { chocar, techo } from '../nucleo/solidos.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { animar } from '../personajes/animacion.js';
import { cuadro } from '../principal.js';
import { calleAzar, sentido, seVe } from './autos.js';

export const peatones = [];

// la gente camina por veredas, paseos y playa: nunca por la calzada
function enVereda(q, s, o) {
  const e = enCalle(q, s);
  return [e.x + Math.cos(e.ang) * o, e.z - Math.sin(e.ang) * o];
}

function ladoLibre(q, s, l) {
  if (q.ped) {
    return true;
  }

  if (q.costa === 1 || (q.dual && !q.costa && sentido(q) && l === sentido(q))) {
    return false;
  }

  if (q.costa === 2 && l === sentido(q)) {
    return false;
  }

  const [x, z] = enVereda(q, s, (q.hw + 1.1) * l);
  const c = calleCerca(x, z, c => c !== q && !c.ped);
  return !c || c.d > c.c.hw + 0.4;
}

function ponerPeaton(p, q, s, d, x, z) {
  p.q = q;
  p.d = d;
  p.s = s;
  p.o = q.ped ? Math.random() * q.hw : q.hw + 1.1;
  const L = [1, -1].filter(l => ladoLibre(q, acotar(s + d * 12, 2, q.L - 2), l));
  if (!L.length) {
    return false;
  }

  if (x === undefined) {
    p.l = L[(Math.random() * L.length) | 0];
  } else {
    p.l = L.sort((a, b) => {
      const A = enVereda(q, s, p.o * a);
      const B = enVereda(q, s, p.o * b);
      return Math.hypot(A[0] - x, A[1] - z) - Math.hypot(B[0] - x, B[1] - z);
    })[0];
  }

  return true;
}

export function nuevoPeaton(p) {
  p.y = undefined;
  p.v = 1.05 + Math.random() * 0.55;
  p.g.visible = true;
  const d = Math.random() < 0.5 ? 1 : -1;
  if (ciudad.paseos && Math.random() < 0.72) {
    const L = [];
    for (const q of ciudad.paseos) {
      q.p.forEach((u, i) => {
        const e = Math.hypot(u[0] - jugador.x, u[1] - jugador.z);
        if (e > 12 && e < 135) {
          L.push([q, i]);
        }
      });
    }

    if (L.length) {
      const [q, i] = L[(Math.random() * L.length) | 0];
      return ponerPeaton(p, q, acotar(q.ac[i], 2.1, q.L - 2.1), d);
    }
  }

  for (let k = 0; k < 6; k++) {
    const q = calleAzar(15, 130, c => c.L > 25 && c.hw > 2 && c.costa !== 1);
    if (q && ponerPeaton(p, q, 2.1 + Math.random() * (q.L - 4.2), d)) {
      return;
    }
  }

  p.q = null;
  p.g.visible = false;
  p.x = 1e6;
}

const ocupado = (x, z, y) => tapado(x, z, y, 0.45) || techo(x, z) > y + 0.6;

export function moverPeatones(dt) {
  for (const p of peatones) {
    const D = Math.hypot(p.x - jugador.x, p.z - jugador.z);
    if (!p.q || (D > 175 && p.y !== undefined)) {
      for (let n = 0; n < 6; n++) {
        nuevoPeaton(p);
        if (!p.q) {
          break;
        }

        const e = enCalle(p.q, p.s);
        const x = e.x + Math.cos(e.ang) * p.o * p.l;
        const z = e.z - Math.sin(e.ang) * p.o * p.l;
        if (ocupado(x, z, Math.max(0, altura(x, z)))) {
          p.q = null;
          continue;
        }

        if (!p.ya || !seVe(x, z, 110)) {
          break;
        }

        p.q = null;
      }

      if (!p.q) {
        p.g.visible = false;
        p.x = 1e6;
        p.y = undefined;
        continue;
      }

      p.ya = 1;
      p.g.visible = true;
      p.quieto = 0;
      p.sig = 12 + Math.random() * 40;
      p.lat = 0;
    }

    // de vez en cuando se detienen a mirar; después siguen su ritmo
    if (p.quieto > 0) {
      p.quieto -= dt;
    } else if ((p.sig -= dt) < 0) {
      p.sig = 15 + Math.random() * 45;
      if (p.q.ped) {
        p.quieto = 2.5 + Math.random() * 5;
      }
    }

    const cede = Math.hypot(jugador.x - p.x, jugador.z - p.z) < 1.3 && !jugador.auto;
    p.rit = mezclar(p.rit ?? p.v, p.quieto > 0 || cede ? 0 : p.v, 1 - Math.exp(-3.2 * dt));
    p.s += p.d * p.rit * dt;
    if (p.s < 2 || p.s > p.q.L - 2) {
      const n = p.d > 0 ? p.q.n1 : p.q.n0;
      const L = n.a.filter(([q]) => q !== p.q && q.L > 12);
      if (L.length && Math.random() < 0.8) {
        const [q, e] = L[(Math.random() * L.length) | 0];
        const v0 = [p.q, p.s, p.d, p.l, p.o];
        if (!ponerPeaton(p, q, e ? q.L - 2.1 : 2.1, e ? -1 : 1, p.x, p.z)) {
          [p.q, p.s, p.d, p.l, p.o] = v0;
          p.d *= -1;
        }
      } else {
        p.d *= -1;
      }

      p.s = acotar(p.s, 2.01, p.q.L - 2.01);
    }

    if (!p.q.ped && !ladoLibre(p.q, acotar(p.s, 3, p.q.L - 3), p.l) && p.s > 6 && p.s < p.q.L - 6) {
      p.d *= -1;
      p.s += p.d * 1.5;
      if (!seVe(p.x, p.z)) {
        p.q = null;
        continue;
      }
    }

    // busca un hueco a los lados si adelante hay algo
    const e = enCalle(p.q, p.s);
    const c_ = Math.cos(e.ang);
    const s_ = Math.sin(e.ang);
    const y = Math.max(0, altura(p.x || e.x, p.z || e.z));
    const bas = p.o * p.l;

    const mira = o => {
      for (const f of [0, 0.8, 1.6]) {
        const x = e.x + s_ * p.d * f + c_ * (bas + o);
        const z = e.z + c_ * p.d * f - s_ * (bas + o);
        if (ocupado(x, z, y) || empujar({ x, z }, 0.28, y)) {
          return false;
        }
      }

      return true;
    };

    if ((cuadro + p.id) % 6 === 0 || p.y === undefined) {
      let b = 0;
      for (const o of [0, 0.5, -0.5, 0.9, -0.9, 1.4, -1.4, 2, -2]) {
        if (mira(o)) {
          b = o;
          break;
        }
      }

      p.des = b;
    }

    p.lat = mezclar(p.lat || 0, p.des || 0, 1 - Math.exp(-2.6 * dt));
    const nx = e.x + c_ * (bas + p.lat);
    const nz = e.z - s_ * (bas + p.lat);
    if (p.y === undefined || Math.hypot(nx - p.x, nz - p.z) > 30) {
      p.x = nx;
      p.z = nz;
      p.a = e.ang + (p.d < 0 ? PI : 0);
      p.vv = 0;
    }

    // avanza hacia su punto a paso humano, sin tirones
    const ox = p.x;
    const oz = p.z;
    const dx = nx - p.x;
    const dz = nz - p.z;
    const d = Math.hypot(dx, dz);
    const huye =
      jugador.auto && Math.hypot(jugador.x - p.x, jugador.z - p.z) < 6 && Math.abs(jugador.auto.v) > 1.5;
    const max = (huye ? 4.4 : p.rit * 1.25 + (d > 0.5 ? 0.35 : 0)) * dt;
    const m = d > 0.001 ? Math.min(d, max) / d : 0;
    p.x += dx * m;
    p.z += dz * m;
    if (huye) {
      const h = Math.hypot(p.x - jugador.x, p.z - jugador.z) || 1;
      p.x += ((p.x - jugador.x) / h) * dt * 4;
      p.z += ((p.z - jugador.z) / h) * dt * 4;
    }

    for (const o of peatones) {
      if (o !== p && Math.abs(o.x - p.x) < 0.7 && Math.abs(o.z - p.z) < 0.7) {
        const h = Math.hypot(p.x - o.x, p.z - o.z);
        if (h < 0.62 && h > 0.01) {
          p.x += ((p.x - o.x) / h) * (0.62 - h) * 0.5;
          p.z += ((p.z - o.z) / h) * (0.62 - h) * 0.5;
        }
      }
    }

    if (!jugador.auto && D < 0.62 && D > 0.01) {
      p.x += ((p.x - jugador.x) / D) * (0.62 - D);
      p.z += ((p.z - jugador.z) / D) * (0.62 - D);
    }

    empujar(p, 0.26, y);
    chocar(p, 0.26, y);
    const mx = p.x - ox;
    const mz_ = p.z - oz;
    const v = Math.hypot(mx, mz_) / Math.max(dt, 0.001);
    p.vv = mezclar(p.vv || 0, Math.min(v, 4.6), 1 - Math.exp(-8 * dt));
    if (v > 0.35) {
      p.a = girarHacia(p.a, Math.atan2(mx, mz_), 1 - Math.exp(-6 * dt));
    }

    const ha = alto(p.x, p.z);
    const yy = Math.max(0, altura(p.x, p.z), ha < y + 0.5 ? ha : -9);
    p.y = p.y === undefined ? yy : mezclar(p.y, yy, 1 - Math.exp(-14 * dt));
    p.g.visible = true;
    p.borde.visible = D < 45;
    const pasoA = D < 60 ? 1 : 3;
    p.acu = (p.acu || 0) + dt;
    if ((cuadro + p.id) % pasoA === 0) {
      animar(p, p.acu);
      p.acu = 0;
    }
  }
}
