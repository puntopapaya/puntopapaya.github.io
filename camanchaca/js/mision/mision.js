// La misión completa: prepara cada parte y la mueve en cada cuadro.
import { altura } from '../ciudad/relieve.js';
import { LIVIANO } from '../nucleo/aparato.js';
import { cam, escena } from '../nucleo/escena.js';
import { jugador, partida } from '../nucleo/estado.js';
import { THREE } from '../nucleo/motor3d.js';
import { Pieza } from '../nucleo/pieza.js';
import { acotar, mezclar, PI } from '../nucleo/utilidades.js';
import { animar, crearPersona } from '../personajes/animacion.js';
import { sentido } from '../transito/autos.js';
import { MODELOS } from '../vehiculos/catalogo.js';
import { crearAuto } from '../vehiculos/escena.js';
import { borde } from '../zonas/baquedano/piso.js';
import { corrida, iniciarCorrida } from './corrida.js';
import { corredor, mision } from './estado.js';
import { dondeNace, fuga, iniciarFuga } from './fuga.js';
import { aY, UNI, vista } from './guardias.js';
import { crearPanel } from './panel.js';
import { balizaTecho, clavos, modeloMoto, patrulla } from './patrullas.js';
import { ajustarDemio, chocarDemio, limpiar } from './persecucion.js';
import { enZ, lineaDeRuta, trazarPista, volverALaPista } from './pista.js';
import { iniciarRobo, inicioDemio, robo } from './robo.js';

export const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const hyp = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

function hacer(p, escena) {
  const m = new THREE.Mesh(p.geo(), mat);
  m.castShadow = true;
  m.name = 'paseo';
  escena.add(m);
  return m;
}

export const hyJ = o => Math.hypot(o.x - jugador.x, o.z - jugador.z);
export const VD = [9, 0.85];
export const VP = [8, 0.6];

export function guardar(c) {
  c.x = c.z = 1e6;
  c.v = 0;
  c.o.visible = false;
  c.activa = 0;
}

export const VUELTA = [
  [19, 25], [18, 37], [16, 47], [8, 47.1], [-1, 47], [-6.5, 42], [-5, 35], [-6, 43], [4, 47.1], [14, 47],
  [21, 47], [29, 50], [36, 56], [43, 66],
];

export const GUARDIA = [
  [-13, 45, 0.9],
  [24.5, 32.5, -0.7],
  [6, 33, 0.1],
];

export const quietoP = p =>
  Object.assign(p, {
    caido: 0,
    trepa: null,
    lanza: 0,
    mortal: 0,
    valla: 0,
    vy: 0,
    choca: 0,
    desv: 0,
    vigia: null,
  });

export const NC = 3;

function pulsarTecla(k) {
  if (k === 'KeyR' || k === 'KeyU') {
    mision.volver();
    return true;
  }

  return false;
}

const textoBoton = () => (mision.fase === 'robo' ? 'Robar' : mision.fase === 'fuga' ? 'Pista' : '');

const puntosRadar = () =>
  mision.fase === 'robo'
    ? [
        [mision.dueno.x, mision.dueno.z, '#ffd04a', 9],
        ...mision.pacos.filter(p => p.g.visible).map(p => [p.x, p.z, '#4a8cff', 7]),
      ]
    : mision.fase === 'corrida'
      ? [
          ...mision.pacos.filter(p => p.g.visible).map(p => [p.x, p.z, '#ff4a3a', 8]),
          [mision.demio.x, mision.demio.z, '#ffd04a', 11],
          ...mision.chum.filter(c => c.hay).map(c => [c.x, c.z, '#3fd0c8', 5]),
        ]
      : mision.fase === 'fuga'
        ? [
            ...[...mision.autos, ...mision.motos]
              .filter(c => c.activa)
              .map(c => [c.x, c.z, Math.floor(performance.now() / 180) % 2 ? '#ff3a2a' : '#4a8cff', 9]),
            ...mision.fijos.map(c => [c.x, c.z, '#ff3a2a', 8]),
            ...clavos.filter(c => Math.abs(c.s - mision.s) < 400).map(c => [c.x, c.z, '#fff', 5]),
          ]
        : [];

const autosSolidos = () =>
  mision.fase === 'fuga'
    ? [...mision.autos.filter(c => c.activa), ...mision.motos.filter(c => c.activa), ...mision.fijos]
    : mision.fase === 'corrida' || mision.fase === 'robo'
      ? [mision.demio]
      : [];

function moverMision(dt, t) {
  if ((jugador.z < 260 && jugador.modo !== 'inicio' && mision.fase !== 'fuga') || jugador.modo === 'inicio') {
    partida.tocata.mover(dt, t, jugador);
  }

  if (mision.pausa) {
    return;
  }

  if (mision.fase === 'robo') {
    robo(dt, t);
  } else if (mision.fase === 'corrida') {
    corrida(dt, t);
  } else if (mision.fase === 'fuga') {
    fuga(dt, t);
  }

  if (mision.fase === 'fuga') {
    for (const c of [...mision.autos, ...mision.motos]) {
      if (c.activa) {
        const x = cam.position.x - c.x;
        const z = cam.position.z - c.z;
        const S = Math.sin(c.a);
        const k = Math.cos(c.a);
        c.o.visible = !(
          cam.position.y < c.y + c.h + 0.4 &&
          Math.abs(x * S + z * k) < 2.8 &&
          Math.abs(x * k - z * S) < 1.2
        );
      }
    }
  } // solo si la cámara quedara dentro del auto

  for (const c of [...mision.autos, ...mision.motos, ...mision.cruzada]) {
    if (c.luz && c.o.visible) {
      const u = Math.floor(t * 7 + c.w * 9) % 2;
      c.luz.r.visible = !u;
      c.luz.b.visible = !!u;
    }
  }

  for (const c of mision.chum) {
    c.m.visible = c.h.visible = !!c.hay && Math.abs(c.z - jugador.z) < 170;
    if (c.m.visible) {
      c.m.position.set(c.x, c.y + 0.75 + Math.sin(t * 3 + c.z) * 0.09, c.z);
      c.m.rotation.y = t * 1.6;
      c.h.position.set(c.x, c.y + 0.08, c.z);
    }
  }

  for (const m of mision.humo) {
    if (m.t > 0) {
      m.t -= dt * 1.1;
      m.position.y += dt * 1.5;
      m.scale.setScalar(0.6 + (1 - m.t) * 2.4);
      m.material.opacity = Math.max(0, m.t * 0.5);
      m.visible = m.t > 0;
    }
  }

  mision.panel.pts.textContent = Math.round(mision.puntos).toLocaleString('es-CL');
  if (mision.panel.est.n !== mision.nivel || mision.panel.est.f !== mision.fase) {
    mision.panel.est.n = mision.nivel;
    mision.panel.est.f = mision.fase;
    mision.panel.est.hidden = mision.fase === 'robo';
    mision.panel.est.innerHTML = '★★★★★'
      .split('')
      .map((s, i) => `<i class="${i < mision.nivel ? 'si' : ''}">${s}</i>`)
      .join('');
    mision.panel.est.setAttribute('aria-label', `Nivel de búsqueda ${mision.nivel} de 5`);
  }

  mision.panel.av.hidden = mision.fase !== 'fuga';
  if (mision.fase === 'fuga') {
    const k = acotar(mision.s / mision.meta, 0, 1) * 100 + '%';
    mision.panel.av.querySelector('i').style.width = k;
    mision.panel.av.querySelector('b').style.left = k;
  }
}

/** Pista de la fuga, puntos de control, meta y barreras. */
function trazarRecorrido() {
  mision.pista = trazarPista(sentido);
  corredor.s = enZ(985) + 4;
  mision.controles = [
    [enZ(1420), 'Playa Cavancha'],
    [enZ(2620), 'Península de Cavancha'],
    [enZ(3330), 'Playa Brava'],
    [enZ(4600), 'Costanera sur'],
    [enZ(6100), 'Rumbo al sur'],
    [enZ(7300), 'Entrada a Bajo Molle'],
  ];
  mision.meta = mision.pista.L - 50;
  mision.planBarreras = [
    [enZ(1850), 1],
    [enZ(3080), -1],
    [enZ(4050), 1],
    [enZ(5150), -1],
    [enZ(5750), 1],
    [enZ(6700), -1],
    [enZ(7750), 1],
  ];
}

/** El dueño, los pacos de a pie y la llave del Demio. */
function crearGuardias() {
  mision.dueno = crearPersona(410, { ropa: '#f0c419', pant: '#2f4a6b', gorro: 'gafas', barba: 1 });
  mision.pacos = Array.from({ length: LIVIANO ? 4 : 5 }, (_, i) => {
    const p = crearPersona(500 + i * 8, UNI);
    p.v = 0;
    p.caido = 0;
    return p;
  });
  mision.llave = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    c.fijo = 1;
    const g = c.getContext('2d');
    g.fillStyle = '#ffd04a';
    g.strokeStyle = '#17110f';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 64, 54, 0, 7);
    g.fill();
    g.stroke();
    g.strokeStyle = '#17110f';
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(46, 52, 15, 0, 7);
    g.moveTo(57, 63);
    g.lineTo(92, 96);
    g.moveTo(80, 85);
    g.lineTo(90, 74);
    g.stroke();

    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }),
    );

    s.scale.setScalar(0.62);
    s.renderOrder = 20;
    escena.add(s);
    return s;
  })();
  mision.dueno.vista = vista(...VD);
  mision.pacos.forEach(p => (p.vista = vista(...VP)));
}

/** Chumbeques: devuelven el aire en la corrida. */
function crearChumbeques() {
  mision.chum = Array.from({ length: 9 }, (_, i) => {
    const p = new Pieza();
    p.caja(0.42, 0.07, 0.3, 0, 0, 0, '#d9a45a');
    p.caja(0.4, 0.05, 0.28, 0, 0.07, 0, '#8a4a1c');
    p.caja(0.42, 0.07, 0.3, 0, 0.12, 0, '#e2b06a');
    const m = hacer(p, escena);

    const h = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.54, 24).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({ color: '#ffd04a', transparent: true, opacity: 0.75, depthWrite: false }),
    );

    h.name = 'paseo';
    escena.add(h);
    const z = 120 + i * 86;
    const [w, e] = borde(z);
    const x = mezclar(w, e, [0.35, 0.68, 0.5, 0.3, 0.72, 0.45, 0.62, 0.36, 0.55][i]);
    return { x, z, y: altura(x, z), m, h, hay: 0 };
  });
}

/** El Demio, las patrullas, las motos y las barreras. */
function crearVehiculos() {
  mision.demio = crearAuto(0, '#a8141f');
  mision.demio.max = 52;
  mision.demio.ac = 1.35;
  mision.modeloPatrulla = MODELOS.findIndex(m => m[0] === 'Dodge Charger');
  mision.autos = Array.from({ length: LIVIANO ? 3 : 4 }, patrulla);
  mision.motos = Array.from({ length: LIVIANO ? 1 : 2 }, (_, i) => {
    const o = new THREE.Group();
    const cuerpo = new THREE.Group();
    const m = new THREE.Mesh(modeloMoto().geo(), mat);
    m.castShadow = true;
    cuerpo.add(m);
    o.add(cuerpo);
    escena.add(o);
    const p = crearPersona(560 + i * 8, { ...UNI, ropa: '#cfe24a' });
    p.borde.visible = false;
    cuerpo.add(p.g);
    p.g.position.set(0, 0.02, -0.32);
    p.g.rotation.set(0.22, 0, 0);
    [-1.35, -1.35, -1.1, -1.1].forEach((v, k) => {
      p.L[k].rotation.x = v;
      p.R[k].rotation.x = k < 2 ? 1.5 : -0.25;
    });
    p.g.children.at(-1).visible = false;
    const luz = balizaTecho();
    luz.scale.setScalar(0.4);
    luz.position.set(0, 1.15, -0.82);
    cuerpo.add(luz);
    return {
      o,
      cuerpo,
      luz,
      r: [],
      rr: 0.33,
      l: 2.1,
      w: 0.8,
      h: 1.3,
      x: 1e6,
      z: 1e6,
      a: 0,
      v: 0,
      y: 0,
      dir: 0,
      giro: 0,
      moto: 1,
      paco: 1,
    };
  });
  [...mision.autos, ...mision.motos].forEach(guardar);
  mision.barreras = mision.planBarreras.map(([s, k]) => {
    const p = mision.pista.lado(s, k * 2.5);
    const q = mision.pista.lado(s + 46, -k * 1.9);
    const P = new Pieza();
    for (let u = 0; u < 13; u++) {
      P.add(new THREE.ConeGeometry(0.05, 0.16, 5), '#c9cfd2', -1.7 + u * 0.283, 0.1, 0);
    }

    P.caja(3.6, 0.05, 0.3, 0, 0, 0, '#26292b');
    for (const x of [-1.85, 1.85]) {
      P.caja(0.36, 0.04, 0.36, x, 0, -0.5, '#e0592a');
      P.add(new THREE.ConeGeometry(0.13, 0.62, 12), '#e0592a', x, 0.34, -0.5);
      P.cil(0.09, 0.105, 0.1, x, 0.3, -0.5, '#fff', 12);
    }

    const m = hacer(P, escena);
    const a = Math.max(0, altura(q.x, q.z));
    m.position.set(q.x, a + 0.04, q.z);
    m.rotation.y = q.a;
    clavos.push({ s: s + 46, x: q.x, z: q.z, a: q.a, k: -k });
    return { s, k, ...p };
  });
  mision.cruzada = [patrulla(), patrulla()];
}

/** Humo del motor y meta pintada en el suelo. */
function crearHumoYMeta() {
  mision.humo = Array.from({ length: LIVIANO ? 6 : 14 }, () => {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32, 1),
      new THREE.MeshBasicMaterial({ color: '#4a4744', transparent: true, opacity: 0, depthWrite: false }),
    );

    m.visible = false;
    m.name = 'paseo';
    m.t = 0;
    escena.add(m);
    return m;
  });
  // meta en el suelo
  (() => {
    const p = new Pieza();
    const q = mision.pista.lado(mision.meta, 0);
    for (let i = 0; i < 14; i++) {
      for (let k = 0; k < 2; k++) {
        p.caja(0.5, 0.03, 0.5, -3.25 + i * 0.5, 0, k * 0.5, (i + k) % 2 ? '#f4f2ea' : '#17181a');
      }
    }

    for (const x of [-3.9, 3.9]) {
      p.cil(0.08, 0.1, 5, x, 0, 0, '#8f979b', 8);
    }

    p.caja(8, 0.9, 0.12, 0, 4.3, 0, '#b5301f');
    const m = hacer(p, escena);
    m.position.set(q.x, Math.max(0, altura(q.x, q.z)) + 0.06, q.z);
    m.rotation.y = q.a;
    return m;
  })();
}

export function crearFuga() {
  trazarRecorrido();
  crearGuardias();
  crearChumbeques();
  crearVehiculos();
  crearHumoYMeta();
  crearPanel();
  mision.clavos = clavos;
  mision.VUELTA = VUELTA;
  inicioDemio();
  mision.dueno.x = 20;
  mision.dueno.z = 14;
  aY(mision.dueno);
  animar(mision.dueno, 0.1);
  mision.llave.visible = false;
  mision.pacos.forEach((p, i) => {
    const g = GUARDIA[i];
    if (!g) {
      p.g.visible = false;
      p.x = 1e6;
      return;
    }

    p.x = g[0];
    p.z = g[1];
    p.a = g[2];
    aY(p);
    animar(p, 0.1);
  });
  limpiar();
  mision.chum.forEach(c => (c.m.visible = c.h.visible = false));
  Object.assign(mision, {
    robo: iniciarRobo,
    corrida: iniciarCorrida,
    fuga: iniciarFuga,
    choque: chocarDemio,
    ajuste: ajustarDemio,
    volver: volverALaPista,
    tecla: pulsarTecla,
    boton: textoBoton,
    nace: dondeNace,
    radar: puntosRadar,
    linea: lineaDeRuta,
    solidos: autosSolidos,
    mundo: moverMision,
  });
  return mision;
}
