// Subir, manejar y bajar de los autos.
import { golpe, motor } from '../audio/efectos.js';
import { estac } from '../ciudad/adornos.js';
import { altura } from '../ciudad/relieve.js';
import { empujar, tapado } from '../nucleo/cuerpos.js';
import { jugador, palanca, teclas, partida } from '../nucleo/estado.js';
import { chocar } from '../nucleo/solidos.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { fuera } from '../principal.js';
import { trafico } from '../transito/autos.js';
import { posar } from '../vehiculos/escena.js';

export const autos = () => [
  ...estac,
  ...trafico,
  ...(partida.mision ? partida.mision.solidos().filter(c => c !== jugador.auto) : []),
];

export function subir(c) {
  jugador.auto = c;
  partida.yo.g.visible = false;
  suelto();
  jugador.x = c.x;
  jugador.z = c.z;
  jugador.y = c.y;
  jugador.dist = 7.6;
  jugador.pit = 0.24;
  jugador.yaw = c.a + PI;
  jugador.ult = 0;
}

export function bajarAuto() {
  jugador.auto = null;
  partida.yo.g.visible = true;
  jugador.dist = 6.5;
  motor(0);
}

export function manejar(c, dt) {
  const g = acotar(
    (teclas.KeyW || teclas.ArrowUp ? 1 : 0) - (teclas.KeyS || teclas.ArrowDown ? 1 : 0) - palanca.y,
    -1,
    1,
  );
  const t = acotar(
    (teclas.KeyA || teclas.ArrowLeft ? 1 : 0) - (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - palanca.x,
    -1,
    1,
  );
  const aj = partida.mision.ajuste(c, dt);
  const max = c.max * aj.v;
  c.dir = mezclar(c.dir, t / (1 + Math.abs(c.v) * 0.045), 1 - Math.exp(-7 * dt));
  if (g > 0) {
    c.v += (c.v < 0 ? 16 : 8.5 * c.ac * (1 - c.v / max)) * g * dt;
  } else if (g < 0) {
    c.v += (c.v > 0 ? 18 : 6 * (1 + c.v / 9)) * g * dt;
  }

  c.v += aj.t * dt * Math.max(0, 1 - c.v / 46);
  c.v -= c.v * (teclas.Space ? 0.55 : 0.16) * dt;
  if (!g && Math.abs(c.v) < 0.15) {
    c.v = 0;
  }

  const s = Math.sin(c.a);
  const k = Math.cos(c.a);
  const pend = (altura(c.x + s * 2, c.z + k * 2) - altura(c.x - s * 2, c.z - k * 2)) / 4;
  c.v -= pend * 6 * dt;
  if (Math.abs(pend) > 0.6 && c.v * pend > 0) {
    c.v *= Math.exp(-3 * dt);
  }

  {
    const w = (c.v * Math.tan(c.dir * 0.55)) / 2.6;
    const m = (aj.g / Math.max(9, Math.abs(c.v))) * (teclas.Space ? 1.7 : 1);
    c.a += acotar(w * (teclas.Space ? 1.5 : 1), -m, m) * dt;
  }

  const n = Math.max(1, Math.ceil((Math.abs(c.v) * dt) / 0.5));
  let gol = 0;
  for (let i = 0; i < n; i++) {
    const ox = c.x;
    const oz = c.z;
    c.x += (Math.sin(c.a) * c.v * dt) / n;
    c.z += (Math.cos(c.a) * c.v * dt) / n;
    for (const o of [1.25, 0, -1.25]) {
      const q = { x: c.x + Math.sin(c.a) * o, z: c.z + Math.cos(c.a) * o };
      const bx = q.x;
      const bz = q.z;
      const h = chocar(q, 0.92);
      if (h) {
        c.x += q.x - bx;
        c.z += q.z - bz;
        const d = Math.sin(c.a) * h.nx + Math.cos(c.a) * h.nz;
        gol = Math.max(gol, Math.abs(d * c.v));
        c.v *= 1 - Math.min(0.9, Math.abs(d)) * 0.6;
        c.a += (Math.sin(c.a) * h.nz - Math.cos(c.a) * h.nx) * -0.02 * Math.sign(c.v || 1);
      }
    }

    {
      const S = Math.sin(c.a);
      const k = Math.cos(c.a);
      const sg = c.v < 0 ? -1 : 1;
      const F_ = c.l / 2;
      const w = c.w / 2 - 0.05;

      const toca = (x, z) => {
        for (const [f, l] of [
          [F_ * sg, 0],
          [F_ * sg, w],
          [F_ * sg, -w],
          [0, w],
          [0, -w],
        ]) {
          if (
            tapado(
              x + S * f + k * l,
              z + k * f - S * l,
              Math.max(altura(x + S * f + k * l, z + k * f - S * l), 0),
              0.3,
            )
          ) {
            return true;
          }
        }

        return false;
      };

      let e = 0;
      for (const f of [F_ - 0.5, 0, 0.5 - F_]) {
        const q = { x: c.x + S * f, z: c.z + k * f };
        const bx = q.x;
        const bz = q.z;
        const h = empujar(q, 0.85, c.y);
        if (h) {
          c.x += q.x - bx;
          c.z += q.z - bz;
          const d = Math.abs(S * h.nx + k * h.nz);
          gol = Math.max(gol, d * Math.abs(c.v));
          c.v *= 1 - 0.8 * d;
        }
      }

      if (toca(c.x, c.z) && !toca(ox, oz)) {
        gol = Math.max(gol, Math.abs(c.v));
        c.x = ox;
        c.z = oz;
        c.v *= -0.18;
        e = 1;
      }

      if (e) {
        break;
      }
    }

    if (altura(c.x, c.z) < -0.25 || fuera(c)) {
      c.x = ox;
      c.z = oz;
      c.v *= -0.25;
    }
  }

  for (const o of autos()) {
    if (Math.abs(c.x - o.x) > 5 || Math.abs(c.z - o.z) > 5) {
      continue;
    }

    let M_ = 0;
    let X = 0;
    let Z = 0;
    for (const a of [-1.2, 0, 1.2]) {
      for (const b of [-1.2, 0, 1.2]) {
        const dx = c.x + Math.sin(c.a) * a - o.x - Math.sin(o.a) * b;
        const dz = c.z + Math.cos(c.a) * a - o.z - Math.cos(o.a) * b;
        const d = Math.hypot(dx, dz);
        const m = 1.72 - d;
        if (m > M_ && d > 0.01) {
          M_ = m;
          X = dx / d;
          Z = dz / d;
        }
      }
    }

    if (M_) {
      c.x += X * M_;
      c.z += Z * M_;
      const f = Math.sin(c.a) * X + Math.cos(c.a) * Z;
      const ap = (Math.sin(o.a) * X + Math.cos(o.a) * Z) * (o.v || 0) - c.v * f;
      if (ap > 0) {
        gol = Math.max(gol, ap * 0.75);
        c.v += f * ap * 0.6;
        if (o.paco) {
          o.v *= 0.8;
        }
      }

      if (!o.paco) {
        o.pausa = 2.5;
      }
    }
  }

  if (gol > 5) {
    golpe(gol);
    partida.mision.choque(gol);
  }

  c.cuerpo.rotation.z = mezclar(c.cuerpo.rotation.z, acotar(c.dir * c.v * 0.009, -0.11, 0.11), 0.1);
  c.cuerpo.rotation.x = mezclar(c.cuerpo.rotation.x, -g * 0.02, 0.1);
  posar(c, dt);
  jugador.x = c.x;
  jugador.z = c.z;
  jugador.y = c.y;
  motor(Math.abs(c.v) / max + (g > 0 ? 0.08 : 0), 1);
  if (performance.now() - jugador.ult > 1300) {
    jugador.yaw = girarHacia(jugador.yaw, c.a + PI + (c.v < -2 ? PI : 0), 1 - Math.exp(-2.6 * dt));
  }
}

export function suelto() {
  jugador.vx = jugador.vz = jugador.vy = 0;
  jugador.trepa = jugador.mant = jugador.muro = jugador.busca = jugador.vuelo = null;
  jugador.barre = jugador.mortal = jugador.valla = 0;
  jugador.giros = 0;
  jugador.rueda = 0;
  jugador.piso = 1;
  jugador.no = 0;
  jugador.vt = 0;
}
