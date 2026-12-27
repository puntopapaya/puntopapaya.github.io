// Primera parte: robar las llaves durante la tocata.
import { ambiente } from '../ambiente/hora.js';
import { campana, tono } from '../audio/efectos.js';
import { radio } from '../audio/radio.js';
import { avisar } from '../interfaz/avisos.js';
import { bajarAuto } from '../jugador/conducir.js';
import { tactil } from '../nucleo/aparato.js';
import { empujar } from '../nucleo/cuerpos.js';
import { jugador, teclas, partida } from '../nucleo/estado.js';
import { chocar } from '../nucleo/solidos.js';
import { acotar, girarHacia, mezclar, PI } from '../nucleo/utilidades.js';
import { animar } from '../personajes/animacion.js';
import { irA } from '../principal.js';
import { peatones } from '../transito/peatones.js';
import { posar } from '../vehiculos/escena.js';
import { corredor, mision } from './estado.js';
import { aY, mostrarVista, pito, ve } from './guardias.js';
import { dif, GUARDIA, hyJ, VD, VP, VUELTA } from './mision.js';
import { barraUI, decir, perder, sumar } from './panel.js';
import { limpiar } from './persecucion.js';

export function inicioDemio() {
  const p = mision.pista.lado(corredor.s, -1.9);
  Object.assign(mision.demio, { x: p.x, z: p.z, a: p.a, v: 0, dir: 0 });
  posar(mision.demio, 0);
}

export function iniciarRobo() {
  Object.assign(mision, {
    fase: 'robo',
    puntos: 0,
    nivel: 0,
    sospecha: 0,
    sacar: 0,
    t: 0,
    s: 0,
    intento: 0,
    control: 0,
    tRobo: 0,
    combo: 0,
    llaves: 0,
    energia: 1,
    dano: 0,
    agarre: 0,
  });
  ambiente();
  limpiar();
  bajarAuto();
  jugador.sigilo = 1;
  jugador.parado = 1;
  inicioDemio();
  partida.tocata.juntar(peatones);
  irA(33, 5.5, 0.8);
  mision.dueno.g.visible = true;
  mision.dueno.x = 20;
  mision.dueno.z = 14;
  mision.dueno.a = 0;
  mision.dueno.i = 0;
  mision.dueno.quieto = 2;
  mision.dueno.vv = 0;
  aY(mision.dueno);
  mision.pacos.forEach((p, i) => {
    const g = GUARDIA[i];
    p.g.visible = !!g;
    p.caido = 0;
    if (g) {
      p.x = g[0];
      p.z = g[1];
      p.a0 = p.a = g[2];
      p.v = 0;
      aY(p);
    } else {
      p.x = 1e6;
    }
  });
  decir(
    'Róbale las llaves al dueño del Demio',
    'Es el de polera amarilla. Síguelo por la espalda: de repente mira para atrás',
  );
  radio.tocar?.(1);
  radio.lejos(1);
  avisar(
    tactil
      ? 'Camina entre el público para que no te vean. Mantén Robar cuando estés detrás'
      : 'Camina entre el público para que no te vean. Mantén E cuando estés detrás de él',
    7,
  );
}

export function robo(dt, t) {
  mision.tRobo += dt;
  const D = mision.dueno;
  const d = hyJ(D); // el dueño da su vuelta y mira para atrás en cada parada
  if (mision.llaves) {
    D.vv = 0;
    animar(D, dt);
    D.a = girarHacia(D.a, Math.atan2(jugador.x - D.x, jugador.z - D.z), 0.1);
    D.L[2].rotation.x = D.L[3].rotation.x = -2.6;
    if ((mision.llaves -= dt) <= 0) {
      mision.corrida(0);
    }

    return;
  }

  if (D.quieto > 0) {
    D.quieto -= dt;
    D.vv = mezclar(D.vv, 0, 0.15);
    if (D.vuelta && D.quieto < 1.9) {
      D.a = girarHacia(D.a, D.a1 + Math.sin((1.9 - D.quieto) * 2.4) * 0.5, 1 - Math.exp(-5 * dt));
    }
  } else {
    const w = VUELTA[D.i];
    const dx = w[0] - D.x;
    const dz = w[1] - D.z;
    const l = Math.hypot(dx, dz);
    const v = 1.35 + mision.intento * 0;
    if (l < 0.5) {
      D.i++;
      if (D.i >= VUELTA.length) {
        return perder(
          'Se te fue el dueño',
          'Dejó la plaza con las llaves en el bolsillo. Tienes que sacárselas antes de que llegue a Baquedano.',
        );
      }

      D.quieto = [1.6, 2.6, 2.2][D.i % 3];
      D.vuelta = D.i % 2 === 1;
      D.a1 = D.a + PI * (0.75 + (D.i % 3) * 0.15);
    } else {
      D.a = girarHacia(D.a, Math.atan2(dx, dz), 1 - Math.exp(-5 * dt));
      D.x += (dx / l) * v * dt;
      D.z += (dz / l) * v * dt;
      D.vv = mezclar(D.vv, v, 0.15);
      empujar(D, 0.28, D.y);
      chocar(D, 0.3, D.y);
    }
  }

  aY(D);
  animar(D, dt);
  const rap = partida.yo.v > 3.4;
  const gente = partida.tocata.publico.reduce((n, p) => n + (hyJ(p) < 2.3 ? 1 : 0), 0);
  const tapa = gente >= 2 ? 0.38 : 1;
  const a = ve(D, VD);
  const detras = Math.abs(dif(Math.atan2(jugador.x - D.x, jugador.z - D.z), D.a)) > 1.75;
  let sube = a ? (0.32 + a * 0.95) * tapa * (rap ? 1.6 : 1) : 0;
  if (rap && d < 5) {
    sube += 0.55;
  }

  mision.pacos.forEach((p, i) => {
    const g = GUARDIA[i];
    if (!g) {
      return;
    }

    p.a = p.a0 + Math.sin(t * 0.45 + i * 2.1) * 0.95;
    p.vv = 0;
    animar(p, dt);
    const q = ve(p, VP);
    const mal = q && (rap || mision.sacar > 0.1);
    if (mal) {
      sube += 0.5 + q * 0.6;
    }

    mostrarVista(p, true, mal ? '#ff3a2a' : '#7fb0ff');
  });
  mision.sospecha = acotar(
    mision.sospecha + (sube ? sube * (partida.quien === 0 ? 0.85 : 1) : -0.2) * dt,
    0,
    1,
  );
  mostrarVista(D, true, a ? '#ff3a2a' : '#ffd04a');
  if (sube && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) {
    tono(420 + mision.sospecha * 500, 0, 0.08, 0.03);
  }

  mision.llave.visible = true;
  mision.llave.position.set(D.x, D.y + 2.15 + Math.sin(t * 3) * 0.06, D.z);
  const puede = d < 1.75 && detras;
  if (puede && (teclas.KeyE || teclas.KeyF)) {
    mision.sacar += dt / 1.15;
    if (mision.sacar >= 1) {
      mision.sumaRobo = Math.max(200, 1500 - mision.tRobo * 12);
      sumar(mision.sumaRobo, 'Llaves en la mano');
      campana();
      mision.sacar = 0;
      mision.llaves = 1.25;
      mision.llave.visible = false;
      [D, ...mision.pacos].forEach(p => (p.vista.visible = false));
      avisar('“¡Mis llaves! ¡Agárrenlo!”', 3);
      pito();
      return;
    }
  } else {
    mision.sacar = Math.max(0, mision.sacar - dt * 2.5);
  }

  mision.puede = puede;
  if (mision.sospecha >= 1) {
    perder(
      'Te cacharon',
      a
        ? 'El dueño te vio encima suyo. Quédate a su espalda y usa al público para taparte.'
        : 'Llamaste la atención de los pacos. Dentro de la plaza, camina: no corras frente a ellos.',
    );
    return;
  }

  barraUI(mision.panel.b1, 'Sospecha', mision.sospecha, mision.sospecha > 0.65 ? '#ff3a2a' : '#ffd04a');
  barraUI(mision.panel.b2, mision.sacar > 0 ? 'Sacando las llaves' : null, mision.sacar, '#3fd08a');
}
