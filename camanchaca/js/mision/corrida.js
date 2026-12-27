// Segunda parte: correr por el Paseo Baquedano hasta el Demio.
import { ambiente } from '../ambiente/hora.js';
import { golpe, tono } from '../audio/efectos.js';
import { radio } from '../audio/radio.js';
import { avisar } from '../interfaz/avisos.js';
import { bajarAuto } from '../jugador/conducir.js';
import { tactil } from '../nucleo/aparato.js';
import { jugador, teclas, partida } from '../nucleo/estado.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { animar } from '../personajes/animacion.js';
import { irA } from '../principal.js';
import { seVe } from '../transito/autos.js';
import { peatones } from '../transito/peatones.js';
import { alPaseo, EMBOS, parkour, repartir } from './emboscadas.js';
import { mision } from './estado.js';
import { aY, pito } from './guardias.js';
import { hyJ, hyp, NC, quietoP } from './mision.js';
import { barraUI, decir, perder, sumar } from './panel.js';
import { limpiar } from './persecucion.js';
import { inicioDemio } from './robo.js';

export function iniciarCorrida(z) {
  mision.fase = 'corrida';
  if (z) {
    mision.puntos = mision.pC || 0;
  } else {
    mision.pC = mision.puntos;
  }

  limpiar(1);
  jugador.sigilo = 0;
  jugador.parado = 0;
  jugador.paseo = false;
  mision.energia = 1;
  mision.agarre = 0;
  mision.dano = 0;
  mision.nivel = 1;
  mision.emb = 0;
  mision.tC = 0;
  mision.llaves = 0;
  mision.llave.visible = false;
  ambiente();
  inicioDemio();
  mision.demio.o.visible = true;
  bajarAuto();
  partida.tocata.soltar();
  if (z) {
    irA(44, z, PI);
    mision.dueno.g.visible = false;
  }

  while (EMBOS[mision.emb] < jugador.z + 40) {
    mision.emb++;
  }

  mision.dueno.vista.visible = false;
  mision.pacos.forEach((p, i) => {
    p.vista.visible = false;
    quietoP(p);
    p.g.rotation.x = 0;
    p.tl = 3 + i * 1.7;
    p.v = 0;
    p.espera = 0.25 + i * 0.3;
    if (i >= NC) {
      p.g.visible = false;
      p.x = 1e6;
      return;
    }

    if (z || !p.g.visible) {
      let x = null;
      let k = 0;
      for (; k < 12 && x === null; k++) {
        x = alPaseo(jugador.z - 12 - i * 3 - k);
      }

      if (x === null) {
        p.g.visible = false;
        p.x = 1e6;
        return;
      }

      p.x = x;
      p.z = jugador.z - 12 - i * 3 - k + 1;
      p.a = 0;
      p.g.visible = true;
    }

    aY(p);
  });
  repartir();
  mision.chum.forEach(c => {
    c.hay = c.z > jugador.z;
  });
  decir('Corre al Demio', 'Está en la Plaza 21 de Mayo, al final de Baquedano');
  pito();
  avisar(
    tactil
      ? 'Correr gasta el aire. Los chumbeques lo devuelven. Barrida o salto para esquivar'
      : 'Mayúsculas corre, V barrida, espacio salta. Los chumbeques te devuelven el aire',
    6,
  );
  if (radio.i === 1 && !radio.a.paused) {
    radio.lejos(1);
  }
}

export function corrida(dt, t) {
  mision.tC += dt;
  const ek = partida.quien === 1;
  const cor = (teclas.ShiftLeft || teclas.ShiftRight) && partida.yo.v > 3;
  mision.energia = acotar(
    mision.energia + (cor && !jugador.cansado ? (ek ? -0.064 : -0.085) : 0.1) * dt,
    0,
    1,
  );
  if (mision.energia <= 0) {
    jugador.cansado = 1;
  } else if (mision.energia > 0.28) {
    jugador.cansado = 0;
  }

  radio.lejos(acotar(1 - (jugador.z - 60) / 170, 0.4, 1));
  let cerca = 1e9;
  let toca = 0;
  for (const p of mision.pacos) {
    if (!p.g.visible) {
      continue;
    }

    const d = hyJ(p);
    if (p.caido > 0) {
      p.caido -= dt;
      p.g.rotation.x = mezclar(p.g.rotation.x, p.caido > 0.35 ? 1.45 : 0, 0.2);
      p.g.position.set(p.x, p.y + (p.caido > 0.35 ? 0.15 : 0), p.z);
      continue;
    }

    p.g.rotation.x = 0;
    cerca = Math.min(cerca, d);
    if (p.vigia) {
      const V = p.vigia;
      p.vv = 0;
      p.a = girarHacia(
        p.a,
        d < 60 ? Math.atan2(jugador.x - p.x, jugador.z - p.z) : p.a0 + Math.sin(t * 0.6 + p.id) * 0.7,
        1 - Math.exp(-3 * dt),
      );
      animar(p, dt);
      p.g.position.y = p.y;
      if (jugador.z > EMBOS[V.n] - 32) {
        p.vigia = null;
        p.tl = 1.5;
        p.v = 2;
        mision.emb = Math.max(mision.emb, V.n + 1);
        pito();
        avisar(
          V.techo
            ? '¡Paco en el techo, se va a tirar!'
            : `¡Paco adelante, por la ${V.l ? 'derecha' : 'izquierda'}!`,
          2,
        );
      }

      continue;
    }

    if (p.espera > 0) {
      p.espera -= dt;
      p.vv = 0;
      p.a = girarHacia(p.a, Math.atan2(jugador.x - p.x, jugador.z - p.z), 1 - Math.exp(-6 * dt));
      animar(p, dt);
      continue;
    }

    // el que quedó muy atrás, y no se ve, sale a cortar camino (los de emboscada pasan a su puesto siguiente)
    if (d > 48 && !seVe(p.x, p.z)) {
      if (mision.pacos.indexOf(p) >= NC && mision.emb < EMBOS.length) {
        p.g.visible = false;
        p.x = 1e6;
        repartir();
        if (p.g.visible) {
          continue;
        }

        p.g.visible = false;
        p.x = 1e6;
        continue;
      }

      const z = jugador.z - 30 - Math.random() * 10;
      const x = z > 64 ? alPaseo(z) : null;
      if (x !== null && !seVe(x, z)) {
        quietoP(p);
        p.x = x;
        p.z = z;
        p.v = 8;
        p.a = 0;
        aY(p);
        continue;
      }
    }

    const vm = acotar(9 + (d - 8) * 0.16, 7.9, 11.3);
    const cor = acotar((d - 4) * 0.05, 0, 0.55);

    const a =
      (p.desv = Math.max(0, (p.desv || 0) - dt)) > 0
        ? p.da
        : Math.atan2(
            jugador.x + jugador.vx * (0.18 + cor) - p.x,
            jugador.z + jugador.vz * (0.18 + cor) - p.z,
          );

    if (!p.trepa && !(p.lanza > 0)) {
      p.v = mezclar(p.v, vm, 1 - Math.exp(-3.4 * dt));
      p.a = girarHacia(p.a, a, 1 - Math.exp(-7.5 * dt));
      for (const o of mision.pacos) {
        if (o !== p) {
          const q = hyp(o, p);
          if (q < 1.1 && q > 0.01) {
            p.x += ((p.x - o.x) / q) * (1.1 - q) * 0.5;
            p.z += ((p.z - o.z) / q) * (1.1 - q) * 0.5;
          }
        }
      }
    }

    parkour(p, dt, d);
    if (d < 1.35 && Math.abs(jugador.y - p.y) < 2) {
      if (jugador.barre > 0 || jugador.y > p.y + 0.75) {
        p.caido = 1.6;
        p.lanza = 0;
        p.v = 0;
        sumar(150, '¡Finta!');
        golpe(6);
      } else {
        toca += p.lanza > 0 ? 2 : 1;
      }
    }
  }

  mision.agarre = acotar(mision.agarre + (toca ? 1.7 + Math.min(3, toca) * 0.25 : -0.9) * dt, 0, 1);
  if (toca) {
    jugador.vx *= 1 - 2.2 * dt;
    jugador.vz *= 1 - 2.2 * dt;
  }

  mision.panel.rojo.style.opacity = acotar(1 - (cerca - 1.5) / 7, 0, 0.75);
  if (mision.agarre >= 1) {
    return perder(
      'Te pillaron corriendo',
      'Los pacos te alcanzaron. Guarda aire para el final y esquívalos con barrida o salto.',
    );
  }

  repartir();
  for (const q of peatones) {
    const d = hyJ(q);
    if (
      d < 0.85 &&
      partida.yo.v > 6.8 &&
      jugador.barre <= 0 &&
      jugador.y < (q.y || 0) + 0.8 &&
      !(q.choque > t)
    ) {
      q.choque = t + 2;
      jugador.vx *= 0.3;
      jugador.vz *= 0.3;
      mision.energia = Math.max(0, mision.energia - 0.1);
      golpe(5);
      avisar('“¡Oye, fíjate!”', 1.2);
    }
  }

  for (const c of mision.chum) {
    if (c.hay && Math.hypot(c.x - jugador.x, c.z - jugador.z) < 1.5) {
      c.hay = 0;
      mision.energia = Math.min(1, mision.energia + 0.5);
      jugador.cansado = 0;
      sumar(100, 'Chumbeque');
      tono(880, 0, 0.2, 0.07);
      tono(1320, 0.08, 0.3, 0.06);
    }
  }

  barraUI(
    mision.panel.b1,
    jugador.cansado ? 'Sin aire' : 'Aire',
    mision.energia,
    jugador.cansado ? '#ff3a2a' : '#3fd0c8',
  );
  barraUI(mision.panel.b2, mision.agarre > 0 ? 'Te están agarrando' : null, mision.agarre, '#ff3a2a');
  if (Math.hypot(mision.demio.x - jugador.x, mision.demio.z - jugador.z) < 3.4) {
    sumar(Math.max(200, 1600 - mision.tC * 9), 'Al volante');
    mision.pF = mision.puntos;
    mision.t = 0;
    mision.fuga(0);
  }
}
