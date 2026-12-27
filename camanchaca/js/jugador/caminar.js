// Caminar, correr y caer.
import { golpe } from '../audio/efectos.js';
import { altura } from '../ciudad/relieve.js';
import { alto, cabe, empujar } from '../nucleo/cuerpos.js';
import { jugador, partida } from '../nucleo/estado.js';
import { chocar, pared, techo } from '../nucleo/solidos.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { moverYo } from '../personajes/animacion.js';
import { fuera } from '../principal.js';
import { autos } from './conducir.js';
import {
  agarrar,
  bajarEscalera,
  corre,
  correrMuro,
  descolgar,
  enTecho,
  mando,
  sueloEn,
  trepar,
} from './parkour.js';

export function caminar(dt) {
  jugador.no = Math.max(0, (jugador.no || 0) - dt);
  jugador.rueda = Math.max(0, (jugador.rueda || 0) - dt);
  for (const k of ['barre', 'mortal', 'valla']) {
    jugador[k] = Math.max(0, (jugador[k] || 0) - dt);
  }

  const pa = partida.yo.a;
  let v = 0;
  if (jugador.mant) {
    const m = jugador.mant;
    const { a, b } = m;
    m.t = Math.min(1, m.t + dt / 0.34);
    const u = Math.min(1, m.t * 1.5);
    const h = acotar(m.t * 1.7 - 0.7, 0, 1);
    jugador.x = mezclar(a[0], b[0], h);
    jugador.z = mezclar(a[2], b[2], h);
    jugador.y = mezclar(a[1], b[1] + 0.02, u * (2 - u));
    if (m.t >= 1) {
      jugador.mant = null;
      const q = 3;
      jugador.vx = Math.sin(partida.yo.a) * q;
      jugador.vz = Math.cos(partida.yo.a) * q;
      jugador.vy = 0;
      jugador.piso = 1;
    }
  } else if (jugador.trepa) {
    trepar(dt);
  } else if (jugador.muro) {
    correrMuro(dt);
    v = 9.5;
  } else {
    let [mx, mz_, l] = mando();
    let a = Math.atan2(mx, mz_) + jugador.yaw;
    const B = jugador.busca;
    if (B) {
      if (l) {
        jugador.busca = null;
      } else {
        l = 1;
        a = Math.atan2(B.dx, B.dz);
        B.t += dt;
        if (B.t > B.m) {
          jugador.busca = null;
          bajarEscalera();
          return posarYo(dt, pa, 0);
        }
      }
    }

    const rap = corre() && !jugador.busca;

    const max =
      (jugador.barre > 0
        ? 11
        : jugador.sigilo
          ? rap
            ? 5
            : 2.3
          : rap
            ? jugador.cansado
              ? 7.7
              : jugador.piso
                ? 10.5
                : 12.6
            : 5.6) * l;

    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const ag = 1 - Math.exp(-(jugador.piso ? (l ? 9 : 13) : 2.2) * dt);
    jugador.vx = mezclar(jugador.vx || 0, l ? dx * max : jugador.piso ? 0 : jugador.vx || 0, ag);
    jugador.vz = mezclar(jugador.vz || 0, l ? dz * max : jugador.piso ? 0 : jugador.vz || 0, ag);
    if (jugador.vuelo) {
      if (jugador.piso || (jugador.vuelo.t -= dt) < 0) {
        jugador.vuelo = null;
      } else {
        jugador.vx = jugador.vuelo.x;
        jugador.vz = jugador.vuelo.z;
      }
    }

    v = Math.hypot(jugador.vx, jugador.vz);
    if (l) {
      partida.yo.a = girarHacia(partida.yo.a, a, 1 - Math.exp(-(jugador.piso ? 13 : 5) * dt));
    }

    const n = Math.max(1, Math.ceil((v * dt) / 0.25));
    let h = null;
    for (let i = 0; i < n; i++) {
      const ox = jugador.x;
      const oz = jugador.z;
      jugador.x += (jugador.vx * dt) / n;
      jugador.z += (jugador.vz * dt) / n;
      if ((altura(jugador.x, jugador.z) < -0.9 && jugador.y < 2) || fuera(jugador)) {
        jugador.x = ox;
        jugador.z = oz;
        jugador.vx = jugador.vz = 0;
      }

      const c1 = empujar(jugador, 0.3, jugador.y);
      const h1 = chocar(jugador, 0.36, jugador.y);
      h = h1 || h;
      if (c1) {
        const d = jugador.vx * c1.nx + jugador.vz * c1.nz;
        if (d < 0) {
          jugador.vx -= d * c1.nx;
          jugador.vz -= d * c1.nz;
        }
      }

      if (!cabe(jugador.x, jugador.z, jugador.y, 0.22) && cabe(ox, oz, jugador.y, 0.22)) {
        const px = jugador.x;
        const pz = jugador.z;
        const baja = Math.max(alto(px + dx * 0.3, pz + dz * 0.3), alto(px, pz)) < jugador.y + 1.25;
        jugador.traba = (jugador.traba || 0) + dt / n;
        if (baja && l && jugador.piso && (corre() || jugador.traba > 0.16)) {
          jugador.vy = 6.4;
          jugador.piso = 0;
          jugador.aire = 1;
          jugador.valla = 0.5;
          jugador.traba = 0;
        }

        if (cabe(px, oz, jugador.y, 0.22)) {
          jugador.z = oz;
          jugador.vz = 0;
        } else if (cabe(ox, pz, jugador.y, 0.22)) {
          jugador.x = ox;
          jugador.vx = 0;
        } else {
          jugador.x = ox;
          jugador.z = oz;
          jugador.vx *= 0.2;
          jugador.vz *= 0.2;
          jugador.vuelo = null;
        }

        if (l && !jugador.no && (corre() || !jugador.piso)) {
          const w = pared(ox, oz, -dx, -dz, jugador.y, 2.2);
          if (w && w.top > jugador.y + 1.3 && dx * w.nx + dz * w.nz < -0.6) {
            agarrar(w);
            return posarYo(dt, pa);
          }
        }
      }
    }

    if (h) {
      jugador.vuelo = null;
      const d = jugador.vx * h.nx + jugador.vz * h.nz;
      if (l && !jugador.no && dx * h.nx + dz * h.nz < -0.55 && (corre() || !jugador.piso)) {
        agarrar(h);
        return posarYo(dt, pa);
      }

      if (d < 0) {
        jugador.vx -= d * h.nx;
        jugador.vz -= d * h.nz;
      }
    }

    const b = jugador.busca;
    if (b && l && enTecho() && descolgar(dx, dz)) {
      jugador.trepa.solo = 1;
      return posarYo(dt, pa);
    } // caminando se detiene en la orilla; si insiste, se descuelga

    if (
      !b &&
      l &&
      !corre() &&
      enTecho() &&
      sueloEn(jugador.x + dx * 0.55, jugador.z + dz * 0.55, jugador.y) < jugador.y - 2.2
    ) {
      jugador.vx = jugador.vz = 0;
      if ((jugador.orilla = (jugador.orilla || 0) + dt) > 0.9) {
        jugador.orilla = 0;
        if (descolgar(dx, dz)) {
          return posarYo(dt, pa);
        }
      }
    } else {
      jugador.orilla = 0;
    }

    const hv = alto(jugador.x, jugador.z);
    let s = Math.max(
      altura(jugador.x, jugador.z),
      -0.9,
      techo(jugador.x, jugador.z, jugador.y + 0.6),
      hv <= jugador.y + 0.55 ? hv : -9,
    );
    for (const o of autos()) {
      const ax = jugador.x - o.x;
      const az = jugador.z - o.z;
      if (Math.abs(ax) > 6 || Math.abs(az) > 6) {
        continue;
      }

      const S = Math.sin(o.a);
      const k = Math.cos(o.a);
      const f = acotar(ax * S + az * k, -1.7, 1.7);
      const px = ax - S * f;
      const pz = az - k * f;
      const d = Math.hypot(px, pz);
      const T_ = o.y + o.h;
      if (d < 1 && jugador.y > T_ - 0.75) {
        s = Math.max(s, T_);
        continue;
      }

      if (jugador.y > T_ - 0.75) {
        continue;
      } // los autos detenidos se saltan corriendo

      if (
        jugador.piso &&
        corre() &&
        l &&
        Math.abs(o.v) < 1 &&
        d < 2.3 &&
        d > 0.01 &&
        (dx * px + dz * pz) / d < -0.6
      ) {
        jugador.vy = 7.2;
        jugador.piso = 0;
        jugador.aire = 1;
        jugador.valla = 0.6;
      } else if (d < 1.25 && d > 0.01) {
        jugador.x += (px / d) * (1.25 - d);
        jugador.z += (pz / d) * (1.25 - d);
      }
    }

    jugador.vy = Math.max(-42, jugador.vy - 17 * dt);
    const y0 = jugador.y;
    jugador.y += jugador.vy * dt;
    if (jugador.y <= s || (jugador.piso && jugador.vy <= 0 && y0 - s < 0.5)) {
      if (!jugador.piso) {
        if (jugador.vy < -9) {
          golpe(-jugador.vy * 0.6);
          if (v > 2.5) {
            jugador.rueda = 0.5;
          }
        }
      }

      jugador.y = s;
      jugador.vy = 0;
      jugador.piso = 1;
      jugador.aire = 0;
      jugador.giros = 0;
      if (jugador.mortal > 0) {
        jugador.mortal = 0;
      }
    } else {
      jugador.piso = 0;
      jugador.aire = (jugador.aire || 0) + dt;
    }

    if (l && performance.now() - jugador.ult > 700) {
      jugador.yaw += Math.sin(partida.yo.a + PI - jugador.yaw) * (corre() ? 1.7 : 1.1) * dt;
    } // la cámara se acomoda sola detrás
  }

  posarYo(dt, pa, v);
}

function posarYo(dt, pa, v = 0) {
  partida.yo.va = mezclar(
    partida.yo.va || 0,
    Math.atan2(Math.sin(partida.yo.a - pa), Math.cos(partida.yo.a - pa)) / Math.max(dt, 0.004),
    0.2,
  );
  partida.yo.v = mezclar(partida.yo.v, v, 1 - Math.exp(-12 * dt));
  partida.yo.x = jugador.x;
  partida.yo.y = jugador.y;
  partida.yo.z = jugador.z;
  moverYo(partida.yo, dt);
}
