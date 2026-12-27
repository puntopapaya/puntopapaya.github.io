// Arma la península de Cavancha.
import { ciudad } from '../../ciudad/datos.js';
import { noche } from '../../ciudad/fachadas.js';
import { altura } from '../../ciudad/relieve.js';
import { detalle, malla } from '../../ciudad/suelo.js';
import { azar, THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { marco } from '../baquedano/marco.js';
import { VERDE } from '../plaza-prat/jardines.js';
import {
  alza,
  caja,
  cel,
  cg,
  cr,
  cx,
  cz,
  libre,
  linea,
  med,
  redondo,
  suma,
  tapa,
  tr,
  V,
  vl,
} from './base.js';
import { autosDelCasino, casino, jardinDelCasino } from './casino.js';
import { cuartel, rejaDelCuartel } from './cuartel.js';
import { estadioMunicipal } from './estadio.js';
import {
  castillo,
  gemela,
  granaderos,
  helipuerto,
  hilton,
  holidayInn,
  hotelCavancha,
  terrado,
} from './hoteles.js';
import { letrerosCavancha } from './letreros.js';
import {
  pintarBandejon,
  pintarEntradaCasino,
  pintarEstadio,
  pintarPastoAvenida,
  pintarRotonda,
  pintarVeredas,
} from './suelo.js';
import { torre } from './torre.js';

const ENT = [
  [615.3, 2296.7],
  [591.8, 2288.1],
]; // eje de la entrada al estacionamiento

export let casinoZ = null;
const mP = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const mV = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

function pon(x, z, r, f, sol, dy = -0.1) {
  const L = [new Pieza(), new Pieza()];
  const y = alza(x, z) + dy;
  const h = f(...L);
  suma(cg(x, z), L, x, y, z, r);
  for (const [a, b, c, d, H] of sol) {
    caja(x, z, r, a, b, c, d, y + (H ?? h));
  }

  return y;
}

/** Vidrio: refleja el cielo según el ángulo y de noche enciende algunas ventanas. */
function vidrioReflectante() {
  mV.onBeforeCompile = s => {
    s.uniforms.noche = noche;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position; vWn=normal;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float noche; varying vec3 vW; varying vec3 vWn; float hq(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}',
      )
      .replace(
        '#include <emissivemap_fragment>',
        'vec3 vd=normalize(cameraPosition-vW), nn=normalize(vWn); float fr=pow(1.-min(1.,abs(dot(vd,nn))),2.2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.56,.68),(.12+.6*fr)*(1.-noche)); vec3 ce=floor(vec3(vW.x/3.1,vW.y/2.7,vW.z/3.1)); totalEmissiveRadiance+=step(.6,hq(ce))*noche*vec3(.62,.38,.16)*.8;',
      );
  };
}

/** Torres con altura del catastro. */
function torresSegunCatastro() {
  for (const e of ciudad.edif) {
    if (e.torre) {
      const [P, W] = cg(e.x, e.z);
      const y0 = Math.min(...e.p.map(q => altura(...q)));
      torre(P, W, e.p, Math.max(y0, e.top - e.h), e.torre);
    }
  }
}

/** Torres del sur de la bahía. */
function torresDelSur() {
  cg(300, 2520);
  const [P, W] = cg(40, 2470);
  const y = Math.max(2, altura(41, 2465));
  gemela(P, W, 22, 2466, 0.9, y, 24);
  gemela(P, W, 60, 2480, 0.85, y, 24);
  P.caja(30, 7, 9, 42, y - 1.5, 2457, '#e2ddd0', 0.3);
  P.caja(30, 1.1, 9.4, 42, y + 5.5, 2457, '#ece8dd', 0.3);
  P.caja(24, 2.4, 0.2, 40.6, y, 2452.3, '#a33a32', 0.3);
  solido(
    [
      [27, 2456],
      [54, 2447],
      [58, 2457],
      [31, 2466],
    ],
    y + 6,
  );
}

/** Edificio blanco de Arturo Prat. */
function edificioBlanco() {
  const y = alza(792, 1943);
  libre.caja(10, 9.5, 34, 792, y - 1, 1943, '#efece2');
  solido(
    [
      [787, 1926],
      [797, 1926],
      [797, 1960],
      [787, 1960],
    ],
    y + 8.5,
  );
  for (let i = 0; i < 8; i++) {
    for (const h of [1, 4.2]) {
      vl.caja(0.1, 1.7, 2.4, 786.95, y + h, 1929 + i * 4, V);
    }
  }

  for (let i = 0; i < 8; i++) {
    libre.caja(
      1.6,
      0.1,
      14,
      745 + i * 1.6,
      alza(750, 1943) + 3 + (i % 2) * 0.02,
      1943,
      i % 2 ? '#2f56b0' : '#f4f3ee',
    );
  }

  for (const [x, z] of [
    [744, 1936],
    [757, 1936],
    [744, 1950],
    [757, 1950],
  ]) {
    libre.cil(0.08, 0.08, 3, x, alza(750, 1943), z, '#dcdcd8', 6);
  }
}

function piscinasDeTorres() {
  for (const q of [
    [
      [684, 1742],
      [684.3, 1771],
    ],
  ]) {
    linea(q, 2.6, (x, y, z, r, u) => {
      const q = marco(libre, x, z, r);
      q.caja(u, 2.5, 0.22, 0, y, 0, '#eceae3');
      q.caja(u, 0.12, 0.34, 0, y + 2.5, 0, '#8a7768');
    });
  } // abierto donde cruza General Salvo

  // piscina entre las torres color arena
  {
    const q = redondo([
      [738, 2008], [752, 2012], [766, 2009], [764, 2026], [772, 2030], [756, 2037], [750, 2046],
      [744, 2030], [734, 2024],
    ], 2);

    const y = alza(750, 2026);
    tapa(
      libre,
      q.map(([x, z]) => [752 + (x - 752) * 1.1, 2026 + (z - 2026) * 1.1]),
      y + 0.12,
      '#e6dcc4',
    );
    tapa(vl, q, y + 0.17, '#39b6cf');
    for (let i = 0; i < 14; i++) {
      const a = i * 0.45;
      const x = 752 + Math.sin(a) * 21;
      const z = 2026 + Math.cos(a) * 20;
      libre.caja(0.7, 0.3, 1.8, x, alza(x, z), z, '#f2efe6', a);
    }
  }

  {
    const q = redondo(
      [
        [640, 2763],
        [630, 2776],
        [648, 2794],
        [661, 2781],
      ],
      2,
    );

    const y = Math.max(...q.map(u => alza(...u)));
    libre.add(
      new THREE.ExtrudeGeometry(
        new THREE.Shape(
          q.map(([x, z]) => new THREE.Vector2(645 + (x - 645) * 1.2, -(2778.5 + (z - 2778.5) * 1.2))),
        ),
        { depth: 1.6, bevelEnabled: false },
      ).rotateX(-Math.PI / 2),
      '#ddd6c6',
      0,
      y - 1.45,
      0,
    );
    tapa(vl, q, y + 0.2, '#2f9fd0');
  } // piscina del condominio de Playa Brava
}

/** Torre de focos del estacionamiento del casino (la entrada está en parque.js). */
function torreDeFocos() {
  const [a, b] = ENT;
  const r = Math.atan2(b[0] - a[0], b[1] - a[1]);

  const al = (t, d) => [
    a[0] + (b[0] - a[0]) * t + Math.cos(r) * d,
    a[1] + (b[1] - a[1]) * t - Math.sin(r) * d,
  ];

  const q = (t, d) => {
    const [x, z] = al(t, d);
    return Object.assign(marco(libre, x, z, r), { y: alza(x, z), x, z });
  };

  const m = q(1.5, -12);
  m.cil(0.2, 0.34, 22, 0, m.y, 0, '#b9bdbf', 8);
  for (let i = 0; i < 4; i++) {
    m.caja(
      1,
      0.7,
      0.3,
      Math.cos((i * PI) / 2) * 1.1,
      m.y + 21.4,
      Math.sin((i * PI) / 2) * 1.1,
      '#e8ebeb',
      (i * PI) / 2,
    );
  }
}

/** Volúmenes agrupados por celda. */
function mallasDeVolumen(escena) {
  for (const [P, W] of cel.values()) {
    for (const [Q, m, n] of [
      [P, mP, 'cavancha2'],
      [W, mV, 'cavancha2v'],
    ]) {
      if (Q.P.length) {
        const g = Q.geo();
        g.computeBoundingSphere();
        const h = new THREE.Mesh(g, m);
        h.castShadow = h.receiveShadow = true;
        h.name = n;
        escena.add(h);
      }
    }
  }
}

/** (los pavimentos se dibujan abajo). Bandejón central de la avenida: césped entre las dos calzadas. */
function bandejonCentral() {
  const PR = ciudad.calles.filter(c => /ARTURO PRAT/.test(c.nom));

  const cruces = z =>
    PR.flatMap(c =>
      c.p.slice(1).flatMap((b, i) => {
        const a = c.p[i];
        if (a[1] > z === b[1] > z) {
          return [];
        }

        const t = (z - a[1]) / (b[1] - a[1]);
        return [
          [a[0] + (b[0] - a[0]) * t, (c.hw * Math.hypot(b[0] - a[0], b[1] - a[1])) / Math.abs(b[1] - a[1])],
        ];
      }),
    ).sort((a, b) => a[0] - b[0]);

  for (let z = 1036; z < 2770; z += 4) {
    const c = cruces(z).filter((u, i, L) => !i || u[0] - L[i - 1][0] > 3);
    const a = c[0];
    const b = c[1];
    if (a && b && b[0] - a[0] < 40 && b[0] - b[1] - a[0] - a[1] > 1.2) {
      med.push([z, a[0] + a[1] + 0.3, b[0] - b[1] - 0.3]);
    }
  }

  med.forEach(([z, a, b], i) => {
    if (i % 4 === 1) {
      VERDE.push([(a + b) / 2, z, i % 8 === 1 ? 'palma' : 'arb', i % 8 === 1 ? 0.8 + azar(z) * 0.35 : 0.4]);
    }
  });
}

export function cavancha2(escena, nitidez) {
  vidrioReflectante();
  torresSegunCatastro();
  torresDelSur();

  const cy = pon(cx, cz, cr, casino, [
    [-27, 27, -52, -10, 6.7], [-30, -6.6, -11, .4, 5.6], [6.6, 30, -11, .4, 5.6], [-6, 6, -10, -1, 7.3],
    [-33, -27, -50, -6, 5.6], [27, 33, -50, -6, 5.6], [-18, 18, -44, -20, 10.7],
  ], 0.5);

  casinoZ = [cx, cz, cr];

  const ty = pon(
    606.5,
    2458,
    tr,
    terrado,
    [
      [-17.6, 12.8, -15.6, 0.3],
      [-17, 16, -18, 4, 1.2],
      [12.7, 21.5, -15, 0, 5],
    ],
    0.1,
  );

  const hy = Math.max(altura(585, 2540), altura(565, 2580)) + 0.1;
  const HI = hilton(...cg(580, 2550), hy);

  // cuartel, hotel militar, casona
  const qy = pon(714, 1868, -PI / 2, cuartel, [
    [-45.5, 45.5, -13.4, 0],
    [-4.2, 4.2, -13.9, 1.1, 11.8],
  ]);

  const gy = pon(728, 1940, -PI / 2, granaderos, [[-18.5, 18.5, -12.5, 0.6]]);
  pon(495, 1448.5, -PI / 2 - 0.35, castillo, [
    [-7.5, 7.5, -13, -1],
    [-7.5, 7.5, -1, 1.7],
  ]);
  edificioBlanco();
  rejaDelCuartel();
  piscinasDeTorres();
  estadioMunicipal();
  torreDeFocos();
  hotelCavancha();
  helipuerto();
  suma(cg(700, 2200), [libre, vl], 0, 0, 0, 0);
  holidayInn();
  mallasDeVolumen(escena);
  bandejonCentral();

  // pavimentos
  const pano = (x, z, tam, n, f) => {
    const X = ciudad.x0 + Math.floor((x - ciudad.x0) / 10 + 1e-6) * 10;
    const Z = ciudad.z0 + Math.floor((z - ciudad.z0) / 10 + 1e-6) * 10;
    tam = Math.ceil((Math.max(x - X, z - Z) + tam) / 10 - 1e-6) * 10;
    x = X;
    z = Z;

    /* misma malla que el suelo */ const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d');
    const s = n / tam;
    f(g, s, ([u, w]) => [(u - x) * s, (w - z) * s]);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = nitidez;

    const m = new THREE.Mesh(
      malla(x, z, tam, 10, false),
      detalle(
        new THREE.MeshLambertMaterial({
          map: t,
          alphaTest: 0.5,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -12,
        }),
      ),
    );

    m.position.y = 0.05;
    m.receiveShadow = true;
    escena.add(m);
  };

  pintarBandejon(pano);
  pintarVeredas(pano);
  pintarEstadio(pano);
  pintarEntradaCasino(pano);
  pintarRotonda(pano);
  pintarPastoAvenida(pano);
  autosDelCasino(escena);
  jardinDelCasino();
  letrerosCavancha(cy, ty, HI, qy, gy);
}
