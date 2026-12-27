// Pacos que saltan desde techos y orillas.
import { golpe, tono } from '../audio/efectos.js';
import { altura } from '../ciudad/relieve.js';
import { alto, cabe, empujar } from '../nucleo/cuerpos.js';
import { jugador } from '../nucleo/estado.js';
import { chocar, pared, techo } from '../nucleo/solidos.js';
import { girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { correrOtro } from '../personajes/animacion.js';
import { seVe } from '../transito/autos.js';
import { borde } from '../zonas/baquedano/piso.js';
import { mision } from './estado.js';
import { aY } from './guardias.js';
import { dif, NC, quietoP } from './mision.js';
import { sumar } from './panel.js';

export const EMBOS = [205, 345, 480, 615, 750, 850];

// parkour de los pacos: salta bancas, trepa muros, corre por los techos y se tira a agarrarte
const pisoP = p =>
  Math.max(altura(p.x, p.z), techo(p.x, p.z, p.y + 0.6), (h => (h < p.y + 0.6 ? h : -9))(alto(p.x, p.z)));

export function parkour(p, dt, d) {
  p.vy = p.vy || 0;
  p.tl = (p.tl || 0) - dt;
  const S = Math.sin(p.a);
  const k = Math.cos(p.a);
  if (p.trepa) {
    const t = p.trepa;
    p.a = girarHacia(p.a, Math.atan2(-t.nx, -t.nz), 0.3);
    if (p.y < t.top - 0.3) {
      p.y = Math.min(t.top - 0.3, p.y + 5.4 * dt);
    } else {
      const e = Math.min(1.2 - (t.e || 0), 4.5 * dt);
      t.e = (t.e || 0) + e;
      p.x -= t.nx * e;
      p.z -= t.nz * e;
      p.y = Math.min(t.top + 0.05, p.y + 2.4 * dt);
      if (t.e >= 1.199) {
        p.y = Math.max(t.top, techo(p.x, p.z));
        p.trepa = null;
        p.vy = 0;
        p.v = 5;
      }
    }

    correrOtro(p, 5, dt, p.y < t.top - 0.3 ? 'trepa' : 'valla');
    return;
  }

  if (p.lanza > 0) {
    p.lanza -= dt;
    p.x += S * p.vl * dt;
    p.z += k * p.vl * dt;
    chocar(p, 0.35, p.y);
    p.vy -= 17 * dt;
    p.y = Math.max(p.y + p.vy * dt, pisoP(p));
    correrOtro(p, 9, dt, 'lanza');
    if (p.lanza <= 0) {
      p.caido = 1.25;
      p.v = 0;
      p.vy = 0;
      if (d < 6) {
        sumar(150, '¡Lo dejaste volando!');
        golpe(5);
      }
    }

    return;
  }

  const s0 = pisoP(p);
  const piso = p.y <= s0 + 0.06 && p.vy <= 0;
  if (
    piso &&
    d > 2.1 &&
    d < 4.3 &&
    p.tl <= 0 &&
    Math.abs(jugador.y - p.y) < 0.9 &&
    Math.abs(dif(Math.atan2(jugador.x - p.x, jugador.z - p.z), p.a)) < 0.3
  ) {
    p.lanza = 0.46;
    p.vl = Math.min(13.8, 5.2 + Math.hypot(jugador.vx, jugador.vz));
    p.tl = 4.2 + Math.random() * 2;
    p.vy = 2.6;
    p.a = Math.atan2(jugador.x + jugador.vx * 0.2 - p.x, jugador.z + jugador.vz * 0.2 - p.z);
    tono(190, 0, 0.12, 0.1);
    return correrOtro(p, 9, dt, 'lanza');
  }

  if (piso) {
    for (const m of [0.9, 1.7]) {
      const h = alto(p.x + S * m, p.z + k * m) - p.y;
      if (h > 0.3 && h < 1.45) {
        p.vy = Math.sqrt(34 * (h + 0.35));
        p.valla = 0.55;
        break;
      }
    }
  } // valla por encima

  p.valla = Math.max(0, (p.valla || 0) - dt);
  p.x += S * p.v * dt;
  p.z += k * p.v * dt;
  const h = chocar(p, 0.35, p.y);
  if (p.valla <= 0) {
    empujar(p, 0.28, p.y);
  }

  if (h && (jugador.y > p.y + 1.6 || (p.choca = (p.choca || 0) + dt) > 0.3)) {
    const w = pared(p.x, p.z, h.nx, h.nz, p.y + 0.5, 1.5);
    const top = w ? w.top : techo(p.x - h.nx * 1.2, p.z - h.nz * 1.2);
    if (top > p.y + 0.8 && (jugador.y > p.y + 1.6 ? top < p.y + 16 : top < p.y + 2.6)) {
      p.trepa = { nx: h.nx, nz: h.nz, top };
      p.choca = 0;
      return;
    }

    const q = (jugador.x - p.x) * h.nz - (jugador.z - p.z) * h.nx;
    const u = Math.abs(q) > 1 ? Math.sign(q) : p.id % 16 ? 1 : -1;
    p.da = Math.atan2(h.nz * u + h.nx * 0.35, -h.nx * u + h.nz * 0.35);
    p.desv = 0.7;
    p.choca = 0;
  } else if (!h) {
    p.choca = 0;
  }

  p.vy -= 17 * dt;
  const y0 = p.y;
  p.y += p.vy * dt;
  const s = pisoP(p);
  if (p.y <= s) {
    if (p.vy < -9) {
      p.mortal = 0.5;
      golpe(5);
    }

    p.y = s;
    p.vy = 0;
  } else if (piso && p.vy <= 0 && y0 - s < 0.5) {
    p.y = s;
    p.vy = 0;
  }

  if (p.mortal > 0) {
    p.mortal -= dt;
    p.vuelta = (1 - Math.max(0, p.mortal) / 0.5) * PI * 2;
    return correrOtro(p, p.v, dt, 'mortal');
  }

  correrOtro(p, p.v, dt, p.valla > 0 ? 'valla' : p.y > s + 0.3 ? 'aire' : 'pie');
}

// busca un techo a la orilla del paseo para que uno se descuelgue desde arriba
function cornisa(z, l) {
  const [w, e] = borde(z);
  for (let m = 1.5; m < 9; m += 0.8) {
    const x = l ? w - m : e + m;
    const y = techo(x, z);
    if (y > altura(x, z) + 3 && y < altura(x, z) + 15) {
      return { x: x + (l ? -0.6 : 0.6), z, y };
    }
  }

  return null;
}

// un lugar en el suelo donde cabe una persona: ni adentro de un edificio ni encima de una banca
function libre(x, z) {
  const y = Math.max(0, altura(x, z));
  return techo(x, z) < y + 0.5 && cabe(x, z, y, 0.4, 0.25);
}

export function alPaseo(z) {
  const [w, e] = borde(z);
  for (let i = 0; i < 9; i++) {
    const x = mezclar(w, e, 0.2 + Math.random() * 0.6);
    if (libre(x, z)) {
      return x;
    }
  }

  return null;
}

// puesto de guardia para la emboscada n: en una azotea o a la orilla del paseo, y a la vista desde lejos
function puesto(p, n) {
  const z = EMBOS[n];
  const [w, e] = borde(z);
  const l = (n + 1) % 2;
  const c = (n + 1) % 3 !== 2 ? cornisa(z, l) : null;
  let q = null;
  if (c) {
    const y = techo(c.x, c.z);
    if (y > altura(c.x, c.z) + 3) {
      q = { x: c.x, z: c.z, y, techo: 1 };
    }
  }

  if (!q) {
    for (let m = 1; m < 5 && !q; m += 0.5) {
      for (const dz of [0, 2, -2, 4, -4]) {
        const x = l ? w + m : e - m;
        if (libre(x, z + dz)) {
          q = { x, z: z + dz, y: 0 };
          break;
        }
      }
    }
  }

  if (!q || (Math.hypot(q.x - jugador.x, q.z - jugador.z) < 95 && seVe(q.x, q.z))) {
    return false;
  }

  quietoP(p);
  p.x = q.x;
  p.z = q.z;
  p.a = p.a0 = l ? PI / 2 : -PI / 2;
  p.v = p.vv = 0;
  if (q.techo) {
    p.y = q.y;
  } else {
    aY(p);
  }

  p.vigia = { n, l, techo: q.techo };
  p.g.visible = true;
  return true;
}

export function repartir() {
  const L = mision.pacos.slice(NC);
  for (const p of L) {
    if (!p.g.visible) {
      for (let n = mision.emb; n < EMBOS.length; n++) {
        if (EMBOS[n] < jugador.z + 40 || L.some(o => o.vigia?.n === n)) {
          continue;
        }

        if (puesto(p, n)) {
          break;
        }
      }
    }
  }
}
