// Tránsito: autos que respetan pistas, cruces y distancia.
import { adornos, estac } from '../ciudad/adornos.js';
import { calleCerca, callesEn, enCalle } from '../ciudad/calles.js';
import { construirEdificios } from '../ciudad/edificios.js';
import { altura } from '../ciudad/relieve.js';
import { actualizarSuelo } from '../ciudad/suelo.js';
import { cam } from '../nucleo/escena.js';
import { jugador, partida } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { visible } from '../nucleo/solidos.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { zi } from '../principal.js';
import { posar, unAuto } from '../vehiculos/escena.js';
import { actualizarBrava } from '../zonas/playa-brava/pintura.js';
import { nuevoPeaton, peatones } from './peatones.js';

export const trafico = [];
const transitable = c => !c.ped && c.hw > 2.7 && c.L > 14;

export function sentido(c) {
  if (!c.dual) {
    return 0;
  }

  if (c.s1 !== undefined) {
    return c.s1;
  }

  const m = enCalle(c, c.L / 2);

  const o = calleCerca(
    m.x,
    m.z,
    q =>
      q !== c &&
      q.nom === c.nom &&
      q.dual &&
      Math.abs(Math.sin(enCalle(q, q.L / 2).ang - m.ang)) < 0.3 &&
      !(q.n0 === c.n1 || q.n1 === c.n0 || q.n0 === c.n0 || q.n1 === c.n1),
  );

  return (c.s1 =
    !o || o.d > 26 ? 0 : (o.x - m.x) * -Math.cos(m.ang) + (o.z - m.z) * Math.sin(m.ang) > 0 ? -1 : 1);
}

export function calleAzar(r0, r1, f) {
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * 2 * PI;
    const r = mezclar(r0, r1, Math.random());

    const L = callesEn(
      Math.floor((jugador.x + Math.sin(a) * r) / 100),
      Math.floor((jugador.z + Math.cos(a) * r) / 100),
    ).filter(f);

    if (L.length) {
      return L[(Math.random() * L.length) | 0];
    }
  }

  return null;
}

// en calles de dos calzadas cada auto va por una de las dos pistas de su sentido; en las demás, por su derecha
const pista = i => (i.q.dual ? i.k * i.q.hw * 0.49 : Math.min(i.q.hw * 0.45, 2.6));

export function seVe(x, z, lim = 330) {
  const dx = x - cam.position.x;
  const dz = z - cam.position.z;
  const d = Math.hypot(dx, dz);
  if (d > lim) {
    return false;
  }

  if (d < 25) {
    return true;
  }

  const f = cam.getWorldDirection(new THREE.Vector3());
  if ((dx * f.x + dz * f.z) / d < 0.45 * Math.hypot(f.x, f.z)) {
    return false;
  }

  return visible(cam.position.x, cam.position.y, cam.position.z, x, altura(x, z) + 1.2, z) >= 0.99;
}

export function nuevoTrafico(c, ini) {
  c = c || unAuto();
  for (let n = 0; n < 9; n++) {
    ponerTrafico(c);
    if (
      ini ||
      !c.ia ||
      (!seVe(c.x, c.z) && !trafico.some(o => o !== c && Math.hypot(o.x - c.x, o.z - c.z) < 9))
    ) {
      return c;
    }
  }

  c.o.visible = false;
  c.ia = null;
  c.x = 1e6;
  return c;
}

function ponerTrafico(c) {
  c = c || unAuto();
  const na = partida.mision?.nace();

  const q = na
    ? na.q
    : (Math.random() < 0.55 && calleAzar(70, 390, q => q.costa)) || calleAzar(70, 390, transitable);

  if (!q) {
    c.o.visible = false;
    c.ia = null;
    c.x = 1e6;
    return c;
  }

  c.o.visible = true;
  const d = na ? na.d : sentido(q) || (Math.random() < 0.5 ? 1 : -1);
  c.ia = { q, d, s: Math.random() * q.L, k: Math.random() < 0.5 ? 1 : -1 };
  if (na) {
    c.ia = na;
  }

  c.v = 5;
  const p = enCalle(q, c.ia.s);
  c.a = p.ang + (d < 0 ? PI : 0);
  const o = pista(c.ia);
  c.x = p.x - Math.cos(c.a) * o;
  c.z = p.z + Math.sin(c.a) * o;
  return c;
}

export function moverTrafico(dt) {
  for (const c of trafico) {
    if (
      !c.ia ||
      Math.hypot(c.x - jugador.x, c.z - jugador.z) > 455 ||
      (jugador.fuga &&
        (c.x - jugador.x) * Math.sin(jugador.auto?.a || 0) +
          (c.z - jugador.z) * Math.cos(jugador.auto?.a || 0) <
          -75)
    ) {
      nuevoTrafico(c);
      continue;
    }

    const i = c.ia;
    c.pausa = Math.max(0, (c.pausa || 0) - dt);
    let ob = Math.min(13, 6 + i.q.hw);
    const s = Math.sin(c.a);
    const k = Math.cos(c.a);

    const ve = (o, w) => {
      const dx = o.x - c.x;
      const dz = o.z - c.z;
      const f = dx * s + dz * k;
      const l = Math.abs(dx * k - dz * s);
      if (f > 0.5 && f < 5 + c.v * 1.3 && l < w) {
        ob = Math.min(ob, Math.max(0, (f - 5.5) * 0.8));
      }
    };

    for (const o of trafico) {
      if (o !== c && Math.cos(o.a - c.a) > -0.4) {
        ve(o, 1.5);
      }
    }

    if (jugador.y < c.y + 2.5) {
      ve(jugador, jugador.auto ? 2 : 1.5);
    }

    for (const o of estac) {
      ve(o, 1.2);
    }

    if (jugador.fuga) {
      for (const o of partida.mision.fijos) {
        ve(o, 2.2);
        if (i.q.dual && !(c.cambio > 0)) {
          const f = (o.x - c.x) * s + (o.z - c.z) * k;
          const l = Math.abs((o.x - c.x) * k - (o.z - c.z) * s);
          if (
            f > 0 &&
            f < 75 &&
            l < 2.2 &&
            !trafico.some(
              q =>
                q !== c &&
                Math.abs((q.x - c.x) * s + (q.z - c.z) * k) < 6 &&
                Math.abs((q.x - c.x) * k - (q.z - c.z) * s) < 5,
            )
          ) {
            i.k *= -1;
            c.cambio = 6;
          }
        }
      }
    }

    c.cambio = Math.max(0, (c.cambio || 0) - dt);
    if (c.pausa) {
      ob = 0;
    }

    const resto = i.d > 0 ? i.q.L - i.s : i.s;
    if (resto < 14) {
      ob = Math.min(ob, 5);
    }

    c.atas = c.v < 0.3 ? (c.atas || 0) + dt : 0;
    if (c.atas > 14 && !seVe(c.x, c.z)) {
      nuevoTrafico(c);
      c.atas = 0;
      continue;
    }

    c.v += acotar(ob - c.v, -11 * dt, 3.4 * dt);
    i.s += i.d * c.v * dt;
    if (i.s < 0 || i.s > i.q.L) {
      const n = i.d > 0 ? i.q.n1 : i.q.n0;

      const L = n.a.filter(
        ([q, e]) => q !== i.q && transitable(q) && (sentido(q) === 0 || sentido(q) === (e ? -1 : 1)),
      );

      if (!L.length) {
        if (sentido(i.q)) {
          i.s = acotar(i.s, 0, i.q.L);
          c.v = 0;
          if (n.cortado || !seVe(c.x, c.z)) {
            nuevoTrafico(c);
          }

          continue;
        }

        i.d *= -1;
        i.s = acotar(i.s, 0, i.q.L);
      } else {
        const w = L.map(([q, e]) => {
          const a = enCalle(q, e ? q.L - 0.5 : 0.5).ang + (e ? PI : 0);
          return 0.15 + Math.max(0, Math.cos(a - c.a)) * 2 + (q.nom === i.q.nom ? 1 : 0);
        });

        let t = Math.random() * w.reduce((a, b) => a + b);
        let h = 0;
        while ((t -= w[h]) > 0 && h < L.length - 1) {
          h++;
        }

        const [q, e] = L[h];
        i.q = q;
        i.d = e ? -1 : 1;
        i.s = e ? q.L : 0;
      }
    }

    const p = enCalle(i.q, acotar(i.s, 0, i.q.L));
    const a = p.ang + (i.d < 0 ? PI : 0);
    const o = pista(i);
    const tx = p.x - Math.cos(a) * o;
    const tz = p.z + Math.sin(a) * o;
    const da = Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a));
    c.dir = acotar(da, -0.7, 0.7);
    c.a = girarHacia(c.a, a, 1 - Math.exp(-(1 + c.v * 0.55) * dt));
    const m = 1 - Math.exp(-(0.6 + c.v * 0.5) * dt);
    c.x = mezclar(c.x, tx, m) + 0;
    c.z = mezclar(c.z, tz, m);
    posar(c, dt);
  }
}

export function transito() {
  irAuto();
  trafico.forEach(c => {
    ponerTrafico(c);
  });
  peatones.forEach(p => {
    p.y = undefined;
    nuevoPeaton(p);
  });
}

function irAuto() {
  const c = jugador.auto;
  zi.x = 1e9;
  construirEdificios(c.x, c.z, 220);
  for (let i = 0; i < 9; i++) {
    actualizarSuelo(c.x, c.z);
    actualizarBrava(c.x, c.z);
  }

  adornos();
}
