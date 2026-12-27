// Tercera parte: escapar por la costa hasta Bajo Molle.
import { ambiente } from '../ambiente/hora.js';
import { contexto, campana, ruido, tono } from '../audio/efectos.js';
import { radio } from '../audio/radio.js';
import { avisar } from '../interfaz/avisos.js';
import { subir } from '../jugador/conducir.js';
import { tactil } from '../nucleo/aparato.js';
import { jugador, teclas, partida } from '../nucleo/estado.js';
import { acotar } from '../nucleo/utilidades.js';
import { trafico, transito } from '../transito/autos.js';
import { posar } from '../vehiculos/escena.js';
import { corredor, mision } from './estado.js';
import { aPie, pito } from './guardias.js';
import { dif, hyp } from './mision.js';
import { barraUI, decir, ganar, perder, reloj, sumar } from './panel.js';
import { clavos, ponerBarreras, sg, sir, sirena } from './patrullas.js';
import { danar, lanzar, limpiar, perseguir, tG, turnos } from './persecucion.js';

let nh = 0;
let th = 0;

export function bocanada(x, y, z, c) {
  const m = mision.humo[nh++ % mision.humo.length];
  m.position.set(x, y, z);
  m.t = 1;
  m.visible = true;
  m.material.color.set(c);
  m.scale.setScalar(0.6);
}

export function iniciarFuga(n) {
  mision.fase = 'fuga';
  mision.puntos = mision.pF || 0;
  mision.control = n;
  limpiar(1);
  jugador.sigilo = 0;
  jugador.cansado = 0;
  jugador.parado = 0;
  partida.tocata.soltar();
  mision.pacos.forEach(p => {
    p.g.rotation.x = 0;
    p.caido = 0;
    p.lanza = 0;
    p.vigia = null;
    if (n || hyp(p, mision.demio) > 60) {
      p.g.visible = false;
      p.x = 1e6;
    }
  });
  mision.dueno.g.visible = false;
  const s = n ? mision.controles[n - 1][0] + 8 : corredor.s;
  const p = mision.pista.lado(s, n ? 0 : -1.9);
  Object.assign(mision.demio, { x: p.x, z: p.z, a: p.a, v: n ? 14 : 0, dir: 0 });
  posar(mision.demio, 0);
  mision.s = s;
  mision.t0s = s;
  mision.dano = n ? 0.15 : 0;
  mision.turbo = Math.max(mision.turbo, 0.4);
  mision.agarre = 0;
  mision.gracia = 3.5;
  mision.combo = 0;
  mision.pinchada = 0;
  mision.lejos = 0;
  mision.barr = -1;
  jugador.fuga = 1;
  subir(mision.demio);
  ambiente();
  transito();
  ponerBarreras();
  sirena();
  if (!n) {
    mision.t = 0;
  }

  decir('Escapa por la costanera hasta Bajo Molle', '');
  radio.lejos(1);
  if (radio.i === 1) {
    radio.poner(0);
  }

  avisar(
    tactil
      ? 'Palanca para acelerar y doblar. Turbo te da un empujón: se carga pasando cerca de otros autos'
      : 'W acelera, espacio derrapa, Mayúsculas es el turbo. Pasa rozando autos para cargarlo',
    7,
  );
}

const nivel = () => acotar(1 + Math.floor((mision.s / mision.meta) * 5.2), 1, 5);

export function fuga(dt, t) {
  const D = mision.demio;
  const v = Math.abs(D.v);
  if (mision.gracia <= 0 || v > 2) {
    mision.t += dt;
  }

  mision.gracia = Math.max(0, mision.gracia - dt);
  mision.pinchada = Math.max(0, mision.pinchada - dt);
  const pr = mision.pista.cerca(D.x, D.z, mision.s, 110);
  const sA = mision.s;
  mision.s = pr.s;
  mision.nivel = nivel();
  mision.puntos += Math.max(0, mision.s - sA) * 0.6;
  // pacos en la calle según el nivel
  const na = [1, 2, 2, 3, 4][mision.nivel - 1];
  const nm = [0, 0, 1, 1, 2][mision.nivel - 1];
  mision.calma = Math.max(0, (mision.calma || 0) - dt);
  turnos();
  mision.autos.forEach((c, i) => {
    if (i < na && (c.activa || lanzar(c, 82 + i * 18, (i % 2 ? 1 : -1) * 1.6))) {
      perseguir(c, dt, i);
    }
  });
  mision.motos.forEach((c, i) => {
    if (i >= nm) {
      return;
    }

    if (!c.activa && lanzar(c, 100 + i * 14, i ? 1.8 : -1.8)) {
      avisar('Se sumó una moto a la persecución', 2.5);
    }

    if (c.activa) {
      perseguir(c, dt, i + 1);
    }
  });
  aPie(dt);
  ponerBarreras();
  const pb = mision.barreras.findIndex(b => b.s > mision.s);
  const B = mision.barreras[pb];
  if (B && B.s - mision.s < 330 && mision.barr !== pb) {
    mision.barr = pb;
    avisar(
      `Control más adelante: pasa por la ${B.k > 0 ? 'derecha' : 'izquierda'}, y ojo con los clavos después`,
      4,
    );
    pito();
  }

  for (const c of clavos) {
    if (sA < c.s && mision.s >= c.s && Math.abs(pr.l - c.k * 1.9) < 1.95 && mision.pinchada <= 0) {
      mision.pinchada = 5;
      danar(0.1);
      ruido(0, 0.5, 500, 0.4, 0.8);
      avisar('¡Clavos! Ruedas pinchadas', 2.5);
    }
  }

  // pasar rozando
  mision.tCombo -= dt;
  if (mision.tCombo < 0) {
    mision.combo = 0;
  }

  for (const o of trafico) {
    const dx = o.x - D.x;
    const dz = o.z - D.z;
    if (Math.abs(dx) > 8 || Math.abs(dz) > 8) {
      continue;
    }

    const S = Math.sin(D.a);
    const k = Math.cos(D.a);
    const f = dx * S + dz * k;
    const l = Math.abs(dx * k - dz * S);
    if (o.roce > t) {
      continue;
    }

    if (f < 0 && f > -4 && l < 3.1 && l > 1.7 && v - o.v > 9) {
      o.roce = t + 4;
      if (mision.t - tG > 0.6) {
        mision.combo = Math.min(8, mision.combo + 1);
        mision.tCombo = 4.5;
        mision.turbo = Math.min(1, mision.turbo + 0.16);
        sumar(100, mision.combo > 1 ? `Por un pelo x${mision.combo}` : 'Por un pelo');
        tono(660 + mision.combo * 70, 0, 0.12, 0.05);
      }
    }
  }

  if (teclas.Space && v > 13 && Math.abs(D.dir) > 0.22) {
    mision.der = (mision.der || 0) + dt;
    mision.turbo = Math.min(1, mision.turbo + dt * 0.1);
    if ((th += dt) > 0.05) {
      th = 0;
      bocanada(D.x - Math.sin(D.a) * 1.6, D.y + 0.2, D.z - Math.cos(D.a) * 1.6, '#d9d4ca');
    }
  } else {
    if (mision.der > 0.5) {
      sumar(mision.der * 120, 'Derrape');
    }

    mision.der = 0;
  }

  if (mision.dano > 0.62 && (th += dt) > 0.16) {
    th = 0;
    bocanada(
      D.x + Math.sin(D.a) * 1.5,
      D.y + 1,
      D.z + Math.cos(D.a) * 1.5,
      mision.dano > 0.82 ? '#26221f' : '#7a746c',
    );
  }

  // pillado, fundido o fuera de la pista
  let mn = 1e9;
  for (const c of [...mision.autos, ...mision.motos]) {
    if (c.activa) {
      mn = Math.min(mn, hyp(c, D));
    }
  }

  mision.agarre = acotar(
    mision.agarre + (v < 2.6 && mn < 6.5 && mision.gracia <= 0 ? 0.24 : -0.7) * dt,
    0,
    1,
  );
  if (mision.agarre >= 1) {
    return perder(
      'Te encerraron',
      'El Demio quedó detenido y los pacos te rodearon. No te quedes parado: si chocas, retrocede altiro.',
    );
  }

  if (mision.dano >= 1) {
    return perder(
      'El Demio no dio más',
      'Demasiados choques. En cada control de la ruta recuperas parte del auto.',
    );
  }

  mision.lejos = pr.d > 75 ? mision.lejos + dt : 0;
  if (mision.lejos > 0.1) {
    avisar(`Vuelve a la costanera: ${Math.max(0, Math.ceil(8 - mision.lejos))}`, 0.3);
  }

  if (mision.lejos > 8) {
    return perder(
      'Te cortaron el paso',
      'Los pacos tienen cerradas las calles de adentro. La salida es por la costa.',
    );
  }

  const n = mision.controles[mision.control];
  if (n && mision.s > n[0]) {
    mision.control++;
    mision.dano = Math.max(0, mision.dano - 0.3);
    mision.turbo = Math.min(1, mision.turbo + 0.3);
    sumar(500, n[1]);
    mision.pF = mision.puntos;
    campana();
    avisar(`${n[1]}: el auto recuperó parte de su estado`, 3);
    if (mision.control === 6) {
      avisar('No aflojes, falta poco', 4);
    }
  }

  if (mision.s >= mision.meta) {
    return ganar();
  }

  const C1 = mision.controles[mision.control] || [mision.meta, 'Bajo Molle'];
  decir(
    `${C1[1]} a ${C1[0] - mision.s > 950 ? ((C1[0] - mision.s) / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(0, Math.round((C1[0] - mision.s) / 10) * 10) + ' m'}`,
    dif(D.a, mision.pista.en(mision.s).a) ** 2 > 3.6 && v > 3
      ? 'Vas en contra: date la vuelta'
      : `Tiempo ${reloj(mision.t)}`,
  );
  barraUI(
    mision.panel.b1,
    mision.pinchada > 0 ? 'Ruedas pinchadas' : 'Estado del Demio',
    1 - mision.dano,
    mision.dano > 0.65 || mision.pinchada > 0 ? '#ff3a2a' : '#3fd08a',
  );
  if (mision.agarre > 0.02) {
    barraUI(mision.panel.b2, 'Te están encerrando', mision.agarre, '#ff3a2a');
  } else {
    barraUI(mision.panel.b2, 'Turbo', mision.turbo, '#ffd04a');
  }

  mision.panel.rojo.style.opacity = acotar(Math.max(mision.agarre, 1 - (mn - 3) / 9) * 0.55, 0, 0.7);
  if (sir) {
    const c = contexto.currentTime;
    sir.frequency.setTargetAtTime(870 + Math.sin(t * 4.2) * 330, c, 0.05);
    sg.gain.setTargetAtTime(acotar(0.05 - mn * 0.0006, 0.004, 0.05), c, 0.15);
  }
}

// dónde nace el tránsito durante la fuga: adelante, en la misma calzada
export function dondeNace() {
  const dens = 0.5 + mision.nivel * 0.07;
  if (!jugador.fuga || Math.random() > dens) {
    return null;
  }

  const s = mision.s + 150 + Math.random() * 290;
  if (s > mision.pista.L - 30 || mision.barreras.some(b => Math.abs(b.s - s) < 75)) {
    return null;
  }

  const w = mision.pista.en(s);
  if (trafico.some(c => Math.hypot(c.x - w.x, c.z - w.z) < 27)) {
    return null;
  }

  const e = mision.pista.E.findLast(q => q.s0 <= s);
  if (!e) {
    return null;
  }

  const u = acotar(s - e.s0, 0, e.q.L);
  return { q: e.q, d: e.d, s: e.d > 0 ? u : e.q.L - u, k: Math.random() < 0.5 ? 1 : -1 };
}
