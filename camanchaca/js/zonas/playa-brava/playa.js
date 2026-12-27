// Arma Playa Brava.
import { calleCerca } from '../../ciudad/calles.js';
import { ciudad } from '../../ciudad/datos.js';
import { autosLejos } from '../../ciudad/lejania.js';
import { altura } from '../../ciudad/relieve.js';
import { detalle, malla } from '../../ciudad/suelo.js';
import { LIVIANO } from '../../nucleo/aparato.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { solido, techo } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { cel, chorros, TILES } from './base.js';
import { calistenia, juegosInfantiles, plazaDeAguas, skatepark } from './juegos-y-skate.js';
import {
  casasRodantes,
  clubDeTenis,
  multicancha,
  obraSantiagoPolanco,
  pergolaNorte,
  restauranteAzul,
  strelitzias,
  universidad,
  zocalosTorres,
} from './norte.js';
import { pintarBrava } from './pintura.js';
import {
  arcosYMallas,
  barandaYMuro,
  farolesYPalmas,
  jardineras,
  pileta,
  plazaVerde,
  refugioCurvo,
  roquerios,
} from './sur.js';
import {
  AREAS,
  banda,
  orillaArena,
  dentro,
  sendaMedia,
  sendaPlaya,
  puntoEn,
  ESTAC,
  inv,
  punto,
  libre,
  orilla,
  PILA,
  REV,
  S0,
  S1,
  seg,
  TENIS,
} from './trazado.js';

function tramos(d, f) {
  const R = [];
  let a = null;
  for (let s = S0 + 30; s < S1 - 30; s += 3) {
    const ok = f(s, d);
    if (ok && a === null) {
      a = s;
    }

    if (!ok && a !== null) {
      if (s - a > 14) {
        R.push([a, s - 3]);
      }

      a = null;
    }
  }

  if (a !== null) {
    R.push([a, S1 - 30]);
  }

  return R;
}

function EO(s) {
  const c = calleCerca(...punto(s, -13), c => /ARTURO PRAT/.test(c.nom) && c.costa === 2);
  return c ? -inv(c.x, c.z)[1] : 13;
}

const sep = new Map();

function ES(s) {
  const k = Math.round(s / 12);
  if (!sep.has(k)) {
    sep.set(k, EO(k * 12));
  }

  return sep.get(k);
}

function vacio(s, d, m = 1.2) {
  const p = punto(s, d);
  const c = calleCerca(...p, c => !c.ped);
  return techo(...p) < altura(...p) + 0.5 && (!c || c.d > c.c.hw + m) && libre(...p, 2);
}

function hay(x, z) {
  for (let a = 0; a <= 100; a += 20) {
    for (let b = 0; b <= 100; b += 20) {
      const [s, d] = inv(x + a, z + b);
      if (s > S0 && s < S1 && d > -46 && d < 215) {
        return true;
      }

      if (Math.hypot(x + a - REV.C[0], z + b - REV.C[1]) < 62) {
        return true;
      }

      if (dentro(TENIS, x + a, z + b)) {
        return true;
      }
    }
  }

  return false;
}

const mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

// gente que pasea por los senderos
function ruta(p, hw, nom) {
  let l = 0;
  const ac = [0];
  for (let k = 1; k < p.length; k++) {
    ac.push((l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])));
  }

  return { nom, p, ac, L: l, hw, ped: true, n0: { a: [] }, n1: { a: [] } };
}

/** Medidas que dependen del terreno ya cargado. */
function medirOrilla() {
  AREAS.orilla = [];
  for (let s = S0; s <= S1; s += 8) {
    AREAS.orilla.push([s, orilla(s)]);
  }

  AREAS.orilla = AREAS.orilla.map((u, i, A) => {
    const Q = A.slice(Math.max(0, i - 3), i + 4);
    return [u[0], Q.reduce((a, b) => a + b[1], 0) / Q.length];
  });
}

/** Puestos en batería frente a la universidad y los edificios. */
function estacionamientosEnBateria() {
  const orient = tramos(
    0,
    s => s > -640 && s < 700 && [18, 21, 24].every(d => vacio(s, -(ES(s) + d - 13), 0.2)),
  );

  AREAS.asfalto = [];
  AREAS.rayas = [];
  for (const [a, b] of orient) {
    AREAS.verdes.push([a, b, s => -(ES(s) + 3.9), s => -(ES(s) + 7.2)]);
  }

  // puestos en batería frente a la universidad y los edificios
  for (const o of [16, 33]) {
    for (let s = -630; s < 690; s += 2.75) {
      const d = -(ES(s) + o);
      if (o === 33 && !(s > 20 && s < 330)) {
        continue;
      }

      if (![0, 2.6, -2.6].every(e => vacio(s, d + e, 0.6))) {
        continue;
      }

      AREAS.asfalto.push(banda(s - 1.45, s + 1.45, d - 6, d + 5));
      AREAS.rayas.push([punto(s - 1.37, d - 2.5), punto(s - 1.37, d + 2.5)]);
      if (azar(s * 3.7 + o) < 0.7) {
        ESTAC.push([...punto(s, d), Math.atan2(puntoEn(s)[2], puntoEn(s)[3]) + (azar(s) < 0.5 ? PI : 0)]);
      }
    }
  }

  for (let s = 20; s < 330; s += 3) {
    const d = -(ES(s) + 24.5);
    if ([-4, 0, 4].every(e => vacio(s, d + e, 0.6))) {
      AREAS.asfalto.unshift(banda(s - 1.6, s + 1.6, d - 6, d + 6));
    }
  }
}

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const p of cel.values()) {
    const g = p.geo();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mt);
    m.castShadow = m.receiveShadow = true;
    m.name = 'brava3d';
    escena.add(m);
  }
}

/** Autos estacionados. */
function autosEstacionados(escena) {
  const cu = new Map();
  ESTAC.forEach(([x, z, r], i) => {
    const k = Math.floor(azar(i * 5.3) * (LIVIANO ? 5 : 12));
    const m = elegir(azar(k * 17 + 3));
    const c = color(m, azar(k * 5 + 1));
    const id = m + c;
    if (LIVIANO && i % 3) {
      return;
    }

    if (!cu.has(id)) {
      cu.set(id, [m, c, []]);
    }

    cu.get(id)[2].push([x, z, r]);
    solido(
      [
        [-0.85, -2], [0.85, -2], [0.85, 2], [-0.85, 2],
      ].map(([u, v]) => [
        x + u * Math.cos(r) + v * Math.sin(r),
        z - u * Math.sin(r) + v * Math.cos(r),
      ]),
      altura(x, z) + 1.4,
    );
  });
  for (const [m, c, A] of cu.values()) {
    const I = new THREE.InstancedMesh(detenido(m, c), mt, A.length);
    A.forEach(([x, z, r], i) =>
      I.setMatrixAt(i, new THREE.Matrix4().makeRotationY(r).setPosition(x, altura(x, z) + 0.05, z)),
    );
    I.castShadow = true;
    escena.add(I);
    autosLejos(I, m, c);
  }
}

/** Chorros de agua de las piletas. */
function chorrosDeAgua(escena) {
  const g = new THREE.CylinderGeometry(0.5, 0.12, 1, 7, 1, true).translate(0, 0.5, 0);

  const I = new THREE.InstancedMesh(
    g,
    new THREE.MeshBasicMaterial({
      color: '#eaf6f4',
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    chorros.length,
  );

  const m4 = new THREE.Matrix4();
  I.frustumCulled = false;
  I.name = 'paseo';
  I.onBeforeRender = () => {
    const t = performance.now() / 1000;
    chorros.forEach(([x, y, z, h], i) =>
      I.setMatrixAt(
        i,
        m4.makeScale(0.34, h * (0.8 + 0.2 * Math.sin(t * 2.3 + i)), 0.34).setPosition(x, y, z),
      ),
    );
    I.instanceMatrix.needsUpdate = true;
  };

  chorros.forEach(([x, y, z, h], i) => I.setMatrixAt(i, m4.makeScale(0.34, h, 0.34).setPosition(x, y, z)));
  escena.add(I);
}

export function playaBrava(escena) {
  medirOrilla();
  AREAS.verdes = tramos(0, s => ES(s) > 9 && ES(s) < 22 && libre(...punto(s, -ES(s) / 2), 3)).map(
    ([a, b]) => [a, b, -3.9, s => -(ES(s) - 3.9)],
  );
  estacionamientosEnBateria();
  AREAS.tenis = [
    [1716, 4092],
    [1730, 4137],
  ];
  (ciudad.mapa ??= []).unshift(
    [[...seg(S0, S1, orillaArena, 20), ...AREAS.orilla.map(([s, d]) => punto(s, d)).reverse()], '#b8a88a'],
    [banda(-800, S1, 5, orillaArena), '#6f8a48'],
  );
  // baldosas
  const z0 = Math.floor((2740 - ciudad.z0) / 100) * 100 + ciudad.z0;
  for (let z = z0; z < 4640; z += 100) {
    for (let x = Math.floor((300 - ciudad.x0) / 100) * 100 + ciudad.x0; x < 2000; x += 100) {
      if (!hay(x, z)) {
        continue;
      }

      const c = document.createElement('canvas');
      c.width = c.height = 192;
      pintarBrava(c.getContext('2d'), x, z, 192);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;

      const m = new THREE.Mesh(
        malla(x, z, 100, 10, false),
        detalle(
          new THREE.MeshLambertMaterial({
            map: t,
            alphaTest: 0.5,
            polygonOffset: true,
            alphaToCoverage: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -8,
          }),
        ),
      );

      m.position.y = 0.015;
      m.renderOrder = 0.7;
      m.receiveShadow = true;
      m.name = 'paseo';
      m.visible = false;
      escena.add(m);
      TILES.push({ m, x, z, lejos: t });
    }
  }

  pileta();
  farolesYPalmas();
  barandaYMuro();
  refugioCurvo();
  plazaVerde();
  juegosInfantiles();
  skatepark();
  plazaDeAguas(escena);
  calistenia();
  jardineras();
  arcosYMallas();
  casasRodantes();
  restauranteAzul();
  multicancha();
  pergolaNorte();
  strelitzias(escena);
  clubDeTenis();
  obraSantiagoPolanco();
  zocalosTorres();
  universidad();
  roquerios();
  mallasDeVolumen(escena);
  autosEstacionados(escena);
  chorrosDeAgua(escena);
  (ciudad.paseos ??= []).push(
    ruta(seg(S0 + 20, 90, orillaArena, 6), 1.6, 'Playa Brava'),
    ruta(seg(222, S1 - 20, orillaArena, 6), 1.6, 'Playa Brava'),
    ruta(seg(-490, 30, sendaMedia, 6), 1.8, 'Playa Brava'),
    ruta(seg(226, 380, sendaPlaya, 6), 2, 'Playa Brava'),
    ruta(seg(470, 1010, sendaPlaya, 6), 2, 'Playa Brava'),
  );
}

export function letrerosBrava(letrero) {
  const en2 = (s, d, y, o, g = PI) => {
    const [x, z] = punto(s, d);
    const [, , nx, nz] = puntoEn(s);
    const r = Math.atan2(nx, nz) + g;
    letrero({ x: x + Math.sin(r) * 0.1, z: z + Math.cos(r) * 0.1, y: altura(x, z) + y, r, ...o });
  };

  {
    const [x, z] = punto(PILA[0] - 42, 24);
    const [, , nx, nz] = puntoEn(PILA[0] - 42);
    const k = { x, z, y: altura(x, z), r: Math.atan2(nx, nz) + PI };
    letrero({
      x: k.x + Math.sin(k.r) * 0.36,
      z: k.z + Math.cos(k.r) * 0.36,
      y: k.y + 3.3,
      r: k.r,
      w: 2.9,
      h: 1,
      t: 'Iquique',
      s: '2027',
      f: '#24489a',
      c: '#fff',
    });
  }

  for (const g of [0, PI]) {
    en2(330, 14, 1.2, { t: 'Playa Brava', ic: 'ola', f: '#1f6aa5', c: '#fff', w: 3.6, h: 1.2 }, g);
    en2(-560, 13.2, 1.2, { t: 'Playa Brava', ic: 'ola', f: '#1f6aa5', c: '#fff', w: 3.6, h: 1.2 }, g);
    en2(222, 14, 1.1, { t: 'Skatepark', f: '#d9a12f', c: '#22262a', k: 'b', w: 2.8, h: 1 }, g);
    en2(
      560,
      orillaArena(560) + 5,
      1.2,
      { t: 'Playa no apta', s: 'para el baño', f: '#b3282a', c: '#fff', w: 2.6, h: 1.1 },
      g,
    );
    en2(
      -250,
      orillaArena(-250) + 5,
      1.2,
      { t: 'Playa no apta', s: 'para el baño', f: '#b3282a', c: '#fff', w: 2.6, h: 1.1 },
      g,
    );
  }
}
