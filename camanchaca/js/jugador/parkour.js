// Saltos, trepadas, carrera por el muro y bajadas.
import { altura } from '../ciudad/relieve.js';
import { avisar } from '../interfaz/avisos.js';
import { alto, cabe } from '../nucleo/cuerpos.js';
import { jugador, palanca, teclas, partida } from '../nucleo/estado.js';
import { chocar, pared, techo } from '../nucleo/solidos.js';
import { acotar, girarHacia, PI } from '../nucleo/utilidades.js';
import { suelto } from './conducir.js';

export function mando() {
  if (jugador.quieto) {
    return [0, 0, 0];
  }

  const x =
    (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0) + palanca.x;
  const z = (teclas.KeyS || teclas.ArrowDown ? 1 : 0) - (teclas.KeyW || teclas.ArrowUp ? 1 : 0) + palanca.y;
  const l = Math.hypot(x, z);
  return l > 1 ? [x / l, z / l, 1] : l > 0.1 ? [x, z, l] : [0, 0, 0];
}

export const corre = () => teclas.ShiftLeft || teclas.ShiftRight;

export function agarrar(w) {
  jugador.trepa = { nx: w.nx, nz: w.nz };
  jugador.vx = jugador.vz = jugador.vy = 0;
  jugador.piso = 0;
  jugador.rueda = jugador.barre = jugador.mortal = 0;
  jugador.muro = null;
  jugador.busca = null;
}

// suelo que hay en un punto para quien está a la altura y
export function sueloEn(x, z, y) {
  const h = alto(x, z);
  return Math.max(altura(x, z), -0.9, techo(x, z, y + 0.6), h <= y + 0.55 ? h : -9);
}

export const enTecho = () => jugador.piso && jugador.y - Math.max(altura(jugador.x, jugador.z), 0) > 2.3;

// se descuelga por el borde que tiene en la dirección (dx, dz) y queda mirando al muro
export function descolgar(dx, dz) {
  let borde = 0;
  for (const r of [0.35, 0.7, 1.05]) {
    if (sueloEn(jugador.x + dx * r, jugador.z + dz * r, jugador.y) < jugador.y - 2.2) {
      borde = r;
      break;
    }
  }

  if (!borde) {
    return false;
  }

  for (const r of [borde + 0.5, borde + 1.1]) {
    const w = pared(jugador.x + dx * r, jugador.z + dz * r, dx, dz, jugador.y - 1.4, r + 0.7);
    if (!w || w.top > jugador.y + 1.4 || w.top < jugador.y - 1) {
      continue;
    }

    const x = w.e.ax + w.e.dx * w.u + w.nx * 0.38;
    const z = w.e.az + w.e.dz * w.u + w.nz * 0.38;
    if (sueloEn(x, z, jugador.y - 0.7) > jugador.y - 1.9) {
      continue;
    }

    agarrar(w);
    jugador.x = x;
    jugador.z = z;
    jugador.y = w.top - 1.35;
    jugador.inv = 1;
    jugador.mira = 0.9;
    return true;
  }

  return false;
}

// tecla V: en un techo busca el borde más cercano y baja; trepando se desliza; corriendo hace una barrida
export function bajarse() {
  if (jugador.auto || jugador.mant || jugador.sigilo) {
    return;
  }

  if (jugador.trepa) {
    jugador.trepa.solo = !jugador.trepa.solo;
    return;
  }

  if (!enTecho()) {
    if (jugador.piso && partida.yo.v > 4.5) {
      jugador.barre = 0.75;
      const v = Math.hypot(jugador.vx, jugador.vz) || 1;
      jugador.vx *= 12.5 / v;
      jugador.vz *= 12.5 / v;
    }

    return;
  }

  let b = null;
  let D = 1e9;
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 12;
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    for (let r = 0.5; r < Math.min(D, 60); r += 0.5) {
      const s = sueloEn(jugador.x + dx * r, jugador.z + dz * r, jugador.y + 1.2);
      if (s < jugador.y - 2.2) {
        D = r;
        b = [dx, dz];
        break;
      }

      if (s > jugador.y + 1.3) {
        break;
      }
    }
  }

  if (b) {
    jugador.busca = { dx: b[0], dz: b[1], t: 0, m: D / 5.6 + 1.5 };
  } else {
    avisar('Desde aquí no se ve un borde libre', 2);
  }
}

// salto largo: desde un techo busca otro donde caer y calcula el impulso justo
function saltoLargo() {
  if (!enTecho()) {
    return false;
  }

  const [mx, mz_, l] = mando();
  const a0 = l ? Math.atan2(mx, mz_) + jugador.yaw : partida.yo.a;
  const lim = corre() ? 19 : 12;
  let mejor = null;
  for (const g of [0, 0.14, -0.14, 0.28, -0.28, 0.45, -0.45]) {
    const sx = Math.sin(a0 + g);
    const cz = Math.cos(a0 + g);
    let hueco = 0;
    for (let r = 0.6; r < lim; r += 0.35) {
      const x = jugador.x + sx * r;
      const z = jugador.z + cz * r;
      const s = techo(x, z);
      const p = sueloEn(x, z, jugador.y + 2.4);
      if (s > jugador.y + 3) {
        break;
      }

      if (p < jugador.y - 1.8) {
        hueco ||= r;
        if (r - hueco > 17) {
          break;
        }
      }

      if (hueco && p > jugador.y - 11 && p - Math.max(altura(x, z), 0) > 2.3) {
        const c = r + 1.1;
        const q = sueloEn(jugador.x + sx * c, jugador.z + cz * c, jugador.y + 2.4);
        const k = r + Math.abs(g) * 9;
        if (Math.abs(q - p) < 0.7 && (!mejor || k < mejor.k)) {
          mejor = { k, sx, cz, D: c, dy: q - jugador.y };
        }

        break;
      }
    }
  }

  if (!mejor) {
    return false;
  }

  const { sx, cz, D, dy } = mejor;
  let T_ = acotar(D / 13, 0.62, 1.35);
  if (dy > 0) {
    T_ = Math.max(T_, Math.sqrt((dy + 0.8) / 8.5) + 0.28);
  }

  const vy = Math.max(4.5, dy / T_ + 8.5 * T_);
  T_ = (vy + Math.sqrt(Math.max(0, vy * vy - 34 * dy))) / 17;
  jugador.vuelo = { x: (sx * D) / T_, z: (cz * D) / T_, t: T_ + 0.25 };
  jugador.vx = jugador.vuelo.x;
  jugador.vz = jugador.vuelo.z;
  jugador.vy = vy;
  jugador.piso = 0;
  jugador.aire = 1;
  jugador.giros = 0;
  jugador.busca = null;
  jugador.rueda = jugador.barre = 0;
  jugador.no = T_ * 0.6;
  partida.yo.a = Math.atan2(sx, cz);
  if (D > 9) {
    jugador.mortal = Math.min(0.62, T_ * 0.6);
  }

  return true;
}

export function saltar() {
  if (jugador.mant) {
    return;
  }

  if (!jugador.trepa && !jugador.muro && jugador.piso && saltoLargo()) {
    return;
  }

  if (jugador.trepa) {
    const { nx, nz } = jugador.trepa;
    jugador.trepa = null;
    jugador.vx = nx * 6;
    jugador.vz = nz * 6;
    jugador.vy = 5.5;
    jugador.no = 0.45;
    partida.yo.a = Math.atan2(nx, nz);
    return;
  }

  if (jugador.muro) {
    const m = jugador.muro;
    jugador.muro = null;
    jugador.vx = m.nx * 5.5 + m.tx * 8;
    jugador.vz = m.nz * 5.5 + m.tz * 8;
    jugador.vy = 6.6;
    jugador.no = 0.4;
    partida.yo.a = Math.atan2(jugador.vx, jugador.vz);
    return;
  }

  const sx = Math.sin(partida.yo.a);
  const cz = Math.cos(partida.yo.a);
  if (!jugador.piso && !(jugador.aire < 0.12)) {
    // en el aire: patada contra el muro o mortal
    const w = pared(jugador.x, jugador.z, -sx, -cz, jugador.y, 1);
    if (w && w.top > jugador.y + 1 && !jugador.no) {
      jugador.vx = w.nx * 6.5;
      jugador.vz = w.nz * 6.5;
      jugador.vy = 6.6;
      jugador.no = 0.35;
      partida.yo.a = Math.atan2(w.nx, w.nz);
      return;
    }

    if (!jugador.giros) {
      jugador.giros = 1;
      jugador.mortal = 0.62;
      jugador.vy = Math.max(jugador.vy, 2.2);
    }

    return;
  }

  const w = pared(jugador.x, jugador.z, -sx, -cz, jugador.y, 1.5);
  jugador.busca = null;
  jugador.giros = 0;
  jugador.piso = 0;
  jugador.aire = 1;
  jugador.rueda = jugador.barre = 0;
  if (w && w.nx * -sx + w.nz * -cz > 0.72) {
    return agarrar(w);
  }

  if (corre() && partida.yo.v > 5) {
    for (const l of [1, -1]) {
      const p = pared(jugador.x, jugador.z, -cz * l, sx * l, jugador.y, 1.5);
      if (!p || p.top < jugador.y + 2.6) {
        continue;
      }

      const d = sx * -p.nz + cz * p.nx < 0 ? -1 : 1;
      jugador.muro = { nx: p.nx, nz: p.nz, tx: -p.nz * d, tz: p.nx * d, t: 1.15, l };
      return;
    }
  }

  if (w) {
    return agarrar(w);
  }

  const k = corre() && partida.yo.v > 7;
  jugador.vy = k ? 7.4 : 6.8;
  if (k) {
    jugador.vx *= 1.2;
    jugador.vz *= 1.2;
  }
}

export function correrMuro(dt) {
  // unos pasos por la pared
  const m = jugador.muro;
  const w = pared(jugador.x, jugador.z, m.nx, m.nz, jugador.y, 1.4);
  m.t -= dt;
  jugador.vy = (m.t - 0.45) * 5;
  jugador.x += m.tx * 9.5 * dt;
  jugador.z += m.tz * 9.5 * dt;
  jugador.y += jugador.vy * dt;
  if (w) {
    const e = (0.42 - w.d) * (1 - Math.exp(-16 * dt));
    jugador.x += w.nx * e;
    jugador.z += w.nz * e;
    m.nx = w.nx;
    m.nz = w.nz;
  }

  const g = chocar({ x: jugador.x + m.tx * 0.5, z: jugador.z + m.tz * 0.5 }, 0.2, jugador.y);
  partida.yo.a = girarHacia(partida.yo.a, Math.atan2(m.tx, m.tz), 1 - Math.exp(-14 * dt));
  if (
    !w ||
    m.t <= 0 ||
    !mando()[2] ||
    !cabe(jugador.x, jugador.z, jugador.y, 0.15) ||
    (g && g.nx * m.tx + g.nz * m.tz < -0.6)
  ) {
    jugador.muro = null;
    jugador.vx = m.tx * 8;
    jugador.vz = m.tz * 8;
    jugador.no = 0.3;
  }

  const s = sueloEn(jugador.x, jugador.z, jugador.y);
  if (jugador.y <= s) {
    jugador.y = s;
    jugador.muro = null;
    jugador.piso = 1;
    jugador.vx = m.tx * 8;
    jugador.vz = m.tz * 8;
  }
}

export function trepar(dt) {
  // arriba y abajo por el muro, de lado por la cornisa; al llegar al borde se sube solo
  const t = jugador.trepa;
  let [mx, mz_, l] = mando();
  if (jugador.inv) {
    if (l < 0.2 && !t.solo) {
      jugador.inv = 0;
    } else {
      mx = 0;
      mz_ = Math.max(l, 0.9);
    }
  }

  if (t.solo) {
    if (mz_ < -0.3 && !jugador.inv) {
      t.solo = 0;
    } else {
      mx = 0;
      mz_ = 1;
    }
  }

  const v = t.solo ? 9 : corre() ? 7 : 4.8;
  const sg = Math.cos(jugador.yaw) * t.nz + Math.sin(jugador.yaw) * t.nx < -0.2 ? -1 : 1;
  const ox = jugador.x;
  const oz = jugador.z;
  const L = mx * sg * v * 0.7 * dt;
  jugador.x += t.nz * L;
  jugador.z -= t.nx * L;
  let w = pared(jugador.x, jugador.z, t.nx, t.nz, jugador.y, 1.6);
  if (!w && L) {
    jugador.x = ox;
    jugador.z = oz;
    w = pared(jugador.x, jugador.z, t.nx, t.nz, jugador.y, 1.6);
  }

  if (jugador.mira > 0) {
    jugador.mira -= dt;
    jugador.yaw = girarHacia(jugador.yaw, Math.atan2(t.nx, t.nz) + 0.5, 1 - Math.exp(-6 * dt));
  }

  jugador.vt = Math.hypot(mx * 0.7, mz_) * v;
  if (w) {
    t.nx = w.nx;
    t.nz = w.nz;
    const m = (0.36 - w.d) * (1 - Math.exp(-14 * dt));
    jugador.x += w.nx * m;
    jugador.z += w.nz * m;
  }

  partida.yo.a = girarHacia(partida.yo.a, Math.atan2(-t.nx, -t.nz), 1 - Math.exp(-14 * dt));
  jugador.y -= mz_ * v * dt;
  const X = jugador.x - t.nx * 1.15;
  const Z = jugador.z - t.nz * 1.15;
  const top = Math.max(w ? w.top : jugador.y + 0.9, techo(X, Z));
  const s = Math.max(altura(jugador.x, jugador.z), -0.9, techo(jugador.x, jugador.z, jugador.y + 0.5));
  if (jugador.y > top - 1.15 && mz_ < 0) {
    jugador.mant = { t: 0, a: [jugador.x, jugador.y, jugador.z], b: [X, top, Z] };
    jugador.trepa = null;
  } else {
    jugador.y = Math.min(jugador.y, top - 0.8);
    if (jugador.y <= s) {
      jugador.y = s;
      if (mz_ > 0) {
        const sigue = t.solo;
        suelto();
        jugador.inv = 0;
        if (sigue && enTecho()) {
          bajarse();
        }
      }
    }
  }
}

// último recurso: si el camino al borde está tapado, baja por dentro y aparece al pie del edificio
export function bajarEscalera() {
  for (let r = 1; r < 70; r += 1) {
    for (let i = 0; i < 24; i++) {
      const x = jugador.x + Math.sin((i * PI) / 12) * r;
      const z = jugador.z + Math.cos((i * PI) / 12) * r;
      if (techo(x, z) > altura(x, z) + 0.5 || altura(x, z) < -0.3 || !cabe(x, z, altura(x, z), 0.4)) {
        continue;
      }

      const q = { x, z };
      if (chocar(q, 0.5, altura(x, z))) {
        continue;
      }

      jugador.x = x;
      jugador.z = z;
      jugador.y = altura(x, z);
      suelto();
      return avisar('Bajaste por la escalera del edificio', 3);
    }
  }
}
