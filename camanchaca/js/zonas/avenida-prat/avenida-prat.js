// Arma la avenida Arturo Prat.
import { E, enZ, W } from '../../ciudad/ajuste-avenida.js';
import { ciudad } from '../../ciudad/datos.js';
import { autoSuelto } from '../../ciudad/lejania.js';
import { extra } from '../../ciudad/letreros.js';
import { altura } from '../../ciudad/relieve.js';
import { detalle, malla } from '../../ciudad/suelo.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { PI } from '../../nucleo/utilidades.js';
import { detenido } from '../../vehiculos/carroceria.js';
import { color, elegir } from '../../vehiculos/catalogo.js';
import { antillasYHoteles } from './antillas-y-hoteles.js';
import { aire, avisos, B, baldosas, caj, cel, mat, Q, rot } from './base.js';
import {
  casaDePiedra,
  ciudadCavancha,
  entradaCasino,
  letrerosVereda,
  quioscos,
  rotuloTerrado,
  suelosAvenida,
} from './ciudad-cavancha.js';
import { cruceDelLiceo } from './cruce-liceo.js';
import { cuadraFrenteALaPlaya } from './cuadra-playa.js';
import { capilla, casaDeColores, colegioIngles, juanMartinez, torresYCuartel } from './juan-martinez.js';
import { esquinaObispoLabbe } from './obispo-labbe.js';
import {
  estacionamientoPreferente,
  letrasYSalvavidas,
  miradorNorte,
  playaYPaseoCavancha,
  puestosDePlaya,
  torreDeSalvavidas,
} from './playa-y-paseo.js';
import { glorietaBlanca, plazaDeLaPileta } from './plaza-pileta.js';
import { torreRosadaYEntradas } from './torre-rosada.js';

// edificios que se reemplazan por los de las fotos
const FUERA = [
  [721, 1807, 3], [713, 1796, 3], [183, 1063, 3], [170, 1051, 3], [226, 1121, 3], [246, 1120, 3],
  [610, 1660, 3], [611, 1641, 2], [592, 1639, 2], [601, 1635, 2], [593, 1628, 2], [581, 1605, 3],
  [376, 1385, 7], [724, 2126, 2], [722, 2093, 2], [728, 2086, 2], [723, 2104, 2], [268, 1146, 2],
  [254, 1151, 2], [271, 1173, 2], [310, 1224, 2], [313, 1210, 2], [344, 1212, 2], [353, 1213, 2],
  [392, 1217, 2], [390, 1217, 0],
];

export function ajustarAvenidaPrat() {
  for (const e of ciudad.edif) {
    if (e.x > 300 && e.x < 326 && e.z > 1175 && e.z < 1204) {
      e.col = Math.round(e.x) % 3 ? '#f1efe9' : '#e3ddd0';
    }
  }

  ciudad.edif = ciudad.edif.filter(e => !FUERA.some(([x, z, r]) => Math.hypot(e.x - x, e.z - z) < r));
}

function totem(x, z, r) {
  const q = Q(x, z, r);
  q.caja(1.5, 3.3, 0.22, 0, q.y - 0.1, 0, '#a5302a');
  for (let i = 0; i < 9; i++) {
    q.caja(1.56, 0.05, 0.26, 0, q.y + 0.25 + i * 0.34, 0, '#7e221e');
  }

  for (const s of [-1, 1]) {
    q.cil(0.09, 0.09, 0.05, s * 0.3, q.y + 1.62, 0.15, B, 8);
    q.caja(0.18, 0.4, 0.05, s * 0.3, q.y + 1.2, 0.15, B);
    q.caja(s > 0 ? 0.3 : 0.18, 0.22, 0.05, s * 0.3, q.y + 0.95, 0.15, B);
  }

  rot(q, 0, 0.16, q.y + 2.1, {
    w: 1.3,
    h: 0.8,
    caja: 0.06,
    t: 'Servicios',
    s: 'higiénicos',
    f: '#a5302a',
    c: '#fff',
    k: 's',
  });
  caj(q, -0.75, 0.75, -0.15, 0.15, q.y + 3.2);
}

// señales de la avenida
function senal(z, lado, k) {
  const x = enZ(lado, z) + (lado === E ? 4.5 : -4.6);
  const q = Q(x, z, lado === E ? 0 : PI, aire);
  q.cil(0.04, 0.04, 2.7, 0, q.y, 0, '#c9cdcd', 6);
  if (k === 50) {
    q.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20).rotateX(PI / 2), '#d22f27', 0, q.y + 2.7, 0);
    q.add(new THREE.CylinderGeometry(0.33, 0.33, 0.07, 20).rotateX(PI / 2), '#fff', 0, q.y + 2.7, 0);
    avisos.push({
      x: q.x,
      z: q.z + (lado === E ? 0.06 : -0.06),
      y: q.y + 2.52,
      r: q.r,
      w: 0.4,
      h: 0.36,
      caja: 0.03,
      t: '50',
      f: '#ffffff',
      c: '#1f2226',
      k: 's',
    });
  } else {
    q.add(new THREE.BoxGeometry(0.78, 0.78, 0.04).rotateZ(PI / 4), '#f0c23c', 0, q.y + 2.7, 0);
    q.cil(0.07, 0.07, 0.05, 0, q.y + 2.9, 0.04, '#1f2226', 8);
    q.caja(0.12, 0.3, 0.05, 0, q.y + 2.55, 0.03, '#1f2226');
    q.add(new THREE.BoxGeometry(0.3, 0.07, 0.05).rotateZ(0.7), '#1f2226', 0, q.y + 2.5, 0.03);
  }
}

/** Señales de la avenida. */
function senalesAvenida() {
  for (const [z, l, k] of [
    [1512, E, 50],
    [1548, W, 0],
    [1640, E, 0],
    [1735, W, 0],
    [1830, W, 50],
    [1905, E, 0],
    [1995, E, 50],
    [1330, E, 0],
    [1180, E, 50],
    [1140, W, 0],
  ]) {
    senal(z, l, k);
  }
}

/** Baldosas de suelo pintado. */
function mallasDeSuelo(escena, nitidez) {
  for (const t of baldosas.values()) {
    const x = new THREE.CanvasTexture(t.c);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = nitidez;

    const m = new THREE.Mesh(
      malla(t.ox, t.oz, 100, 5, false),
      detalle(
        new THREE.MeshLambertMaterial({
          map: x,
          alphaTest: 0.5,
          alphaToCoverage: true,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -16,
        }),
      ),
    );

    m.position.y = 0.02;
    m.renderOrder = 0.6;
    m.receiveShadow = true;
    escena.add(m);
  }
}

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const p of cel.values()) {
    const g = p.geo();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.name = 'parque';
    escena.add(m);
  }

  {
    const m = new THREE.Mesh(aire.geo(), mat);
    m.castShadow = true;
    m.name = 'paseo';
    escena.add(m);
  }
}

export function parque(escena, nitidez) {
  playaYPaseoCavancha(escena, nitidez);
  torreDeSalvavidas();
  totem(633.5, 2009, PI / 2);
  puestosDePlaya();
  estacionamientoPreferente();
  torresYCuartel();
  capilla();
  juanMartinez();
  letrasYSalvavidas();
  casaDeColores();
  cuadraFrenteALaPlaya(escena);
  miradorNorte();
  glorietaBlanca();
  plazaDeLaPileta();
  esquinaObispoLabbe();
  colegioIngles();

  // casino, Ciudad Cavancha y torres curvas
  const autoFijo = (x, z, r, k) => {
    const m = elegir(azar(k * 17.3 + 3));
    const e = new THREE.Mesh(detenido(m, color(m, azar(k * 5.1))), mat);
    e.position.set(x, altura(x, z) + 0.05, z);
    e.rotation.y = r;
    e.castShadow = true;
    e.name = 'parque';
    escena.add(e);
    autoSuelto(e, m, color(m, azar(k * 5.1)));
    caj(Q(x, z, r), -0.85, 0.85, -2, 2, altura(x, z) + 1.4);
  };

  entradaCasino(escena);
  quioscos();
  casaDePiedra();
  ciudadCavancha();
  suelosAvenida(autoFijo);
  rotuloTerrado();
  letrerosVereda();
  torreRosadaYEntradas();
  antillasYHoteles(autoFijo);
  cruceDelLiceo(autoFijo);
  senalesAvenida();
  mallasDeSuelo(escena, nitidez);
  mallasDeVolumen(escena);
  ciudad.arboles = ciudad.arboles.filter(
    ([x, z]) => !LIMPIO.some(([a, b, r]) => Math.hypot(x - a, z - b) < r),
  );
  extra.push(letrero => avisos.forEach(letrero));
}

export const LIMPIO = [
  [640.5, 2116, 9], [706, 1802, 10], [627.3, 1797.9, 9], [598, 1773.5, 12], [400, 1425, 18],
  [400, 1409, 7], [421, 1446, 8], [417, 1435, 7], [427, 1457, 7], [411, 1444, 7], [416, 1455, 6],
  [436, 1472, 8], [389, 1436, 6], [681, 2006, 3], [690, 2029, 4], [673, 2158, 3], [705, 2024, 12],
  [329, 1376, 8], [181, 1072, 14], [222, 1124, 16], [611.9, 1660.7, 12], [608, 1640, 10], [592, 1633, 11],
  [662, 1700, 3.4], [707, 2138, 12], [684, 2152, 11], [672, 2203, 12], [679, 2185, 9], [664, 2222, 9],
  [608, 2271, 5], [596, 2309, 5], [589, 2324, 6], [700, 2151, 5], [712, 2151, 5], [735, 2151, 6],
];
