// Cómo atacan las patrullas y el daño del Demio.
import { contexto, golpe, ruido } from '../audio/efectos.js';
import { altura } from '../ciudad/relieve.js';
import { avisar } from '../interfaz/avisos.js';
import { jugador, teclas } from '../nucleo/estado.js';
import { chocar } from '../nucleo/solidos.js';
import { $, acotar, mezclar } from '../nucleo/utilidades.js';
import { seVe, trafico } from '../transito/autos.js';
import { posar } from '../vehiculos/escena.js';
import { mision } from './estado.js';
import { bocanada } from './fuga.js';
import { dif, guardar, hyp } from './mision.js';
import { barraUI } from './panel.js';
import { sg } from './patrullas.js';

export function limpiar(k) {
  jugador.fuga = 0;
  jugador.cansado = 0;
  [...mision.autos, ...mision.motos].forEach(guardar);
  mision.chum.forEach(c => {
    c.hay = 0;
    c.m.visible = c.h.visible = false;
  });
  mision.panel.rojo.style.opacity = 0;
  $('#logros').textContent = '';
  barraUI(mision.panel.b1, null);
  barraUI(mision.panel.b2, null);
  if (sg) {
    sg.gain.setTargetAtTime(0, contexto.currentTime, 0.1);
  }

  if (!k) {
    mision.fijos = [];
    mision.cruzada.forEach(guardar);
  } else if (mision.fase !== 'fuga') {
    mision.cruzada.forEach(guardar);
    mision.fijos = [];
  }
}

// una patrulla entra a la persecución solo por un punto de la pista que no se ve y que está libre
export function lanzar(c, atras, l = 0) {
  const s = mision.s - atras;
  if (s < 3) {
    return false;
  }

  const p = mision.pista.lado(s, l);
  if (
    seVe(p.x, p.z, 260) ||
    [...trafico, ...mision.autos, ...mision.motos].some(o => o !== c && Math.hypot(o.x - p.x, o.z - p.z) < 9)
  ) {
    return false;
  }

  Object.assign(c, {
    s,
    x: p.x,
    z: p.z,
    a: p.a,
    v: Math.max(14, Math.abs(mision.demio.v)),
    dir: 0,
    activa: 1,
    atasco: 0,
    atras: 0,
    golpe: 0,
    retira: 0,
    ataca: 0,
    lado: l < 0 ? -1 : 1,
    carril: l,
  });
  c.o.visible = true;
  posar(c, 0);
  return true;
}

// dos autos no pueden ocupar el mismo lugar: devuelve cuánto se metieron y hacia dónde separarlos
function roce(c, o, ancho) {
  const dx = c.x - o.x;
  const dz = c.z - o.z;
  if (Math.abs(dx) > 5 || Math.abs(dz) > 5) {
    return null;
  }

  const A = c.moto ? [-0.5, 0.5] : [-1.3, 0, 1.3];
  const B = o.moto ? [-0.5, 0.5] : [-1.3, 0, 1.3];
  const S = Math.sin(c.a);
  const k = Math.cos(c.a);
  const s = Math.sin(o.a);
  const q = Math.cos(o.a);
  let m = 0;
  let X = 0;
  let Z = 0;
  for (const a of A) {
    for (const b of B) {
      const x = dx + S * a - s * b;
      const z = dz + k * a - q * b;
      const d = Math.hypot(x, z);
      const u = ancho - d;
      if (u > m && d > 0.01) {
        m = u;
        X = x / d;
        Z = z / d;
      }
    }
  }

  return m ? { m, X, Z } : null;
}

// se turnan: una o dos atacan por el costado y el resto espera más atrás, fuera de la cámara
export function turnos() {
  const L = [...mision.autos, ...mision.motos].filter(c => c.activa);
  const n = mision.nivel >= 4 ? 2 : 1;
  const tapa = mision.barreras.some(b => mision.s > b.s - 95 && mision.s < b.s + 22);
  for (const c of L) {
    if (tapa || c.retira > 0 || mision.s - c.s > 60) {
      c.ataca = 0;
    }
  }

  const at = L.filter(c => c.ataca);

  const li = L.filter(c => !c.ataca && !(c.retira > 0) && mision.s - c.s > -3).sort(
    (a, b) => hyp(a, mision.demio) - hyp(b, mision.demio),
  );

  while (!tapa && mision.calma <= 0 && at.length < n && li.length) {
    const c = li.shift();
    const l = mision.pista.cerca(mision.demio.x, mision.demio.z, mision.s, 40).l;
    c.ataca = 1;
    c.lado = at.length ? -at[0].lado : l > 0.2 ? -1 : l < -0.2 ? 1 : c.lado || 1;
    at.push(c);
  }

  L.filter(c => !c.ataca)
    .sort((a, b) => b.s - a.s)
    .forEach((c, i) => (c.orden = i));
}

export function perseguir(c, dt, i) {
  const D = mision.demio;
  const d = hyp(c, D);
  const pr = mision.pista.cerca(c.x, c.z, c.s, 70);
  c.s = pr.s;
  const at = mision.s - c.s;
  const N = mision.nivel;
  const vD = Math.abs(D.v);
  const gr = c.moto ? 1.35 : 1.75;
  c.retira = Math.max(0, (c.retira || 0) - dt);
  c.golpe = Math.max(0, c.golpe - dt);
  if (
    (at > 190 || at < -150 || pr.d > 70 || (c.atasco > 4 && d > 40)) &&
    !seVe(c.x, c.z, 260) &&
    lanzar(c, 95 + i * 16, (i % 2 ? 1 : -1) * 1.6)
  ) {
    return;
  }

  const Sd = Math.sin(D.a);
  const kd = Math.cos(D.a);
  const dx = c.x - D.x;
  const dz = c.z - D.z;
  const f = dx * Sd + dz * kd;
  const l = dx * kd - dz * Sd;
  let tx;
  let tz;
  let vm;
  if (c.ataca && d < 20 && f > -19) {
    const junto = Math.abs(f) < 2.4 && Math.abs(l) < 3.6;
    const L = c.lado * (junto ? 1 : 2.9);
    const listo = l * c.lado > 1.9 || f > -5;
    const la = 5 + c.v * 0.32;
    tx = D.x + Sd * (f + la) + kd * L;
    tz = D.z + kd * (f + la) - Sd * L;
    vm = vD + acotar(((listo ? 0.6 : -13) - f) * 0.9, -7, 9 + N * 0.5);
  } else {
    const pD = mision.pista.cerca(D.x, D.z, mision.s, 40).l;
    const lat = c.ataca && at < 45 ? acotar(pD + c.lado * 2.9, -3.1, 3.1) : acotar(c.carril, -2, 2);
    const q = mision.pista.lado(c.s + 8 + c.v * 0.5, lat);
    const quiere = c.ataca ? 13 : 15 + (c.orden || 0) * 7.5;
    tx = q.x;
    tz = q.z;
    vm = vD + acotar((at - quiere) * 0.32, -9, at > 60 ? 15 : 9) + (N - 2) * 0.4;
  }

  vm = acotar(vm, 0, (c.moto ? 40 : 37) + N * 0.6 + (at > 60 ? 6 : 0));
  if (mision.gracia > 0 && at < 40) {
    vm = Math.min(vm, 6);
  }

  if (at < -8) {
    vm = Math.max(4, vD * 0.7);
  }

  if (vD < 3 && f < 0) {
    if (Math.abs(l) < 2 && d < 11.5) {
      vm = D.v < -0.4 || d < 9.5 ? -4.5 : 0;
    } else if (d < 4.6) {
      vm = 0;
    }
  }

  // esquiva autos y barreras
  let esq = 0;
  const S = Math.sin(c.a);
  const k = Math.cos(c.a);
  for (const o of [...trafico, ...mision.fijos]) {
    const x = o.x - c.x;
    const z = o.z - c.z;
    if (Math.abs(x) > 26 || Math.abs(z) > 26) {
      continue;
    }

    const g = x * S + z * k;
    const h = x * k - z * S;
    if (g > 0 && g < 6 + c.v * 0.55 && Math.abs(h) < 2.1) {
      esq += (h > 0 ? -1 : 1) * (1 - g / 30) * 0.5;
      if (g < 6) {
        vm = Math.min(vm, Math.max(4, o.v));
      }
    }
  }

  const a = Math.atan2(tx - c.x, tz - c.z) + esq;
  const w = Math.min(2.4, 24 / Math.max(6, c.v)) * Math.min(1, Math.abs(c.v) / 2.5) * dt;
  let da = acotar(dif(a, c.a), -w, w);
  if (c.atras > 0) {
    c.atras -= dt;
    vm = -5;
    da = -da;
  }

  c.a += da;
  c.dir = mezclar(c.dir, acotar((da / Math.max(dt, 0.004)) * 0.4, -0.7, 0.7), 1 - Math.exp(-9 * dt));
  c.v += acotar(vm - c.v, -16 * dt, (c.moto ? 12 : 9.5) * dt);
  if (Math.abs(dif(a, c.a)) > 0.9 && c.v > 6) {
    c.v *= 1 - 1.2 * dt;
  }

  const ox = c.x;
  const oz = c.z;
  c.x += Math.sin(c.a) * c.v * dt;
  c.z += Math.cos(c.a) * c.v * dt;
  if (chocar(c, 1)) {
    c.v *= 0.9;
  }

  if (altura(c.x, c.z) < 0) {
    c.x = ox;
    c.z = oz;
    c.v *= 0.5;
  }

  for (const o of [...mision.autos, ...mision.motos]) {
    if (o !== c && o.activa) {
      const u = roce(c, o, c.moto || o.moto ? 1.5 : 2);
      if (u) {
        c.x += u.X * u.m * 0.5;
        c.z += u.Z * u.m * 0.5;
        o.x -= u.X * u.m * 0.5;
        o.z -= u.Z * u.m * 0.5;
      }
    }
  }

  for (const o of [...trafico, ...mision.fijos]) {
    const u = roce(c, o, 1.75);
    if (u) {
      c.x += u.X * u.m;
      c.z += u.Z * u.m;
      if (c.v > o.v) {
        c.v = mezclar(c.v, o.v, 0.3);
      }

      if (o.ia) {
        o.pausa = 1.5;
      }
    }
  }

  const u = roce(c, D, gr);
  if (u) {
    c.x += u.X * u.m;
    c.z += u.Z * u.m;
    if (f < -2.4 && c.v > vD) {
      c.v = Math.max(0, vD - 0.5);
    }

    if (c.golpe <= 0 && mision.gracia <= 0 && (vD > 3 || c.v > 3)) {
      c.golpe = 1.1;
      c.retira = 5 - N * 0.4;
      c.ataca = 0;
      mision.calma = 4.6 - N * 0.6;
      danar(0.035 + Math.min(12, Math.abs(c.v - D.v)) * 0.005 + N * 0.006, 'Te chocó un paco');
      golpe(6);
      ruido(0, 0.2, 700, 0.2, 1);
      D.a -= acotar((u.X * kd - u.Z * Sd) * 0.035, -0.035, 0.035);
      if (c.moto) {
        c.v *= 0.6;
      }
    }
  }

  // trabada contra algo: retrocede y endereza
  c.atasco =
    vm > 3 && Math.hypot(c.x - ox, c.z - oz) / Math.max(dt, 0.004) < 1
      ? (c.atasco || 0) + dt
      : Math.max(0, (c.atasco || 0) - dt * 0.5);
  if (c.atasco > 1.3 && !(c.atras > 0)) {
    c.atras = 1.2;
    c.atasco = 0;
  }

  posar(c, dt);
  if (c.moto) {
    c.cuerpo.rotation.z = mezclar(c.cuerpo.rotation.z, acotar(-c.dir * 1.1, -0.5, 0.5), 0.15);
  }
}

export function danar(n, t) {
  mision.dano = acotar(mision.dano + n, 0, 1);
  mision.combo = 0;
  $('#hud').classList.remove('tiembla');
  $('#hud').offsetWidth;
  $('#hud').classList.add('tiembla');
  if (t && n > 0.08) {
    avisar(t, 1.4);
  }
}

export let tG = 0;

export function chocarDemio(g) {
  if (mision.fase !== 'fuga' || mision.t - tG < 0.45) {
    return;
  }

  tG = mision.t;
  danar(acotar((g - 5) * 0.0095, 0.01, 0.24));
  ruido(0, 0.3, 900, 0.25, 1);
  for (let i = 0; i < 3; i++) {
    bocanada(mision.demio.x, mision.demio.y + 0.7, mision.demio.z, '#b9b2a6');
  }
}

// lo que manda el auto: turbo, daño y ruedas pinchadas
export function ajustarDemio(c, dt) {
  if (mision.fase !== 'fuga') {
    return { v: 1, t: 0, g: 26 };
  }

  const on = (teclas.ShiftLeft || teclas.ShiftRight) && mision.turbo > 0 && c.v > 3;
  if (on) {
    mision.turbo = Math.max(0, mision.turbo - dt * 0.3);
    if (mision.turbo <= 0) {
      teclas.ShiftLeft = teclas.ShiftRight = 0;
    }
  }

  mision.conTurbo = on;
  return {
    v: (1 - mision.dano * 0.2) * (mision.pinchada > 0 ? 0.62 : 1),
    t: on ? 13 : 0,
    g: mision.pinchada > 0 ? 17 : 26,
  };
}
