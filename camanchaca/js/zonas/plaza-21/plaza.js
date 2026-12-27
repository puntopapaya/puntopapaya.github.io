// Arma la Plaza 21 de Mayo.
import { ciudad } from '../../ciudad/datos.js';
import { altura } from '../../ciudad/relieve.js';
import { THREE } from '../../nucleo/motor3d.js';
import { Pieza } from '../../nucleo/pieza.js';
import { solido } from '../../nucleo/solidos.js';
import { PI } from '../../nucleo/utilidades.js';
import { casa } from '../baquedano/casona.js';
import { tabla } from '../baquedano/trazado.js';
import { FAROLES } from '../plaza-prat/jardines.js';
import { alza, AZ, B, CR, GB, MAD, ROJO, suma } from './base.js';
import { ala, interiorColegio } from './colegio.js';
import {
  azulLynch,
  deptoGris,
  esq330,
  esquinaCeleste,
  gavina,
  hormigon,
  juzgado,
  reticula,
  torreCeleste,
  torreLadrillo,
} from './edificios.js';
import { jardinesDeLaPlaza } from './jardines.js';
import { araucaria, bolardo, boya, mastil, prat, sombrillas } from './monumentos.js';
import { suelo } from './suelo.js';

const md = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const GA = [new Pieza(), new Pieza()];

const caja = (x, z, r, a, b, z0, z1, top) =>
  solido(
    [
      [a, z0],
      [b, z0],
      [b, z1],
      [a, z1],
    ].map(([u, w]) => [x + u * Math.cos(r) + w * Math.sin(r), z - u * Math.sin(r) + w * Math.cos(r)]),
    top,
  );

function pon(G, x, z, r, f, sol, dy = -0.15) {
  const m = new Pieza();
  const p = new Pieza();
  const y = alza(x, z) + dy;
  const h = f(m, p);
  suma(G, [m, p], x, y, z, r);
  for (const [a, b, c, d, H] of sol) {
    caja(x, z, r, a, b, c, d, y + (H ?? h));
  }

  return y;
}

const solo = f => (m, p) => f(p);

function tr(a, b, t, f = 10) {
  const W = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  pon(
    GB,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    r,
    solo(p => ala(p, W, t, f)),
    [[-W / 2, W / 2, -f, 0]],
  );
}

// Hotel Gavina, salón, pilar y terraza sobre las rocas
const gr = 1.95;

/** Manzana de J. J. Pérez frente a la plaza y costado de Patricio Lynch. */
function manzanaJJPerez() {
  pon(GA, 58.3, 898.2, 0, solo(esq330), [[-7.3, 7.3, -2.2, 0]]);
  pon(
    GA,
    73.2,
    898.4,
    0,
    (m, p) =>
      casa(m, p, 14.8, {
        bajo: 'por',
        alto: 'gal',
        c: '#a9633f',
        t: B,
        m: B,
        g: B,
        k: MAD,
        b: 'vvPvv',
        s: 'vPvPv',
        n: 5,
        f: 20,
      }),
    [[-7.4, 7.4, -20, 0]],
  );
  pon(GA, 87.4, 898.4, 0, (m, p) => juzgado(m, p, 13.2, 20), [[-6.6, 6.6, -20, 0]]);
  pon(GA, 94, 869.6, PI / 2, solo(hormigon), [
    [-8, 8, -14, 0],
    [-4.7, 4.7, -1, 1.9],
  ]);
  pon(GA, 94, 852.6, PI / 2, solo(reticula), [[-8.5, 8.5, -13, 0]]);
  pon(GA, 109.6, 867, -PI / 2, (m, p) => azulLynch(m, p, 8), [[-4, 4, -13, 0]]);
  pon(GA, 109.6, 875.6, -PI / 2, solo(deptoGris), [
    [-4.5, 4.5, -15, -3],
    [-4.5, 4.5, -0.2, 0.1, 2],
  ]);
  pon(GA, 119.2, 901.6, 0, esquinaCeleste, [[-9.5, 9.5, -20, 0]]);
  pon(GA, 137, 901.6, 0, solo(torreCeleste), [[-6.5, 6.5, -18, 0]]);
  pon(GA, 158, 899.4, 0, solo(torreLadrillo), [[-6, 6, -15, 0]]);
}

/** Alas y patio del colegio. */
function colegio() {
  tr([110, 920.6], [110, 986.5], 'l');
  tr([110, 986.5], [125.5, 1006.4], 'm');
  tr([125.5, 1006.4], [165, 1007.6], 'm');
  tr([201, 923.4], [110, 919.8], 'j');
  pon(GB, 178, 957, 0, solo(interiorColegio), [[-16, 16, -20, 20, 14]], -0.4);
}

/** Sombrillas y mobiliario de la terraza del hotel. */
function terrazaDelHotel() {
  const p = new Pieza();
  sombrillas(p, alza(197, 948) - 0.2);
  for (const [x, z, s] of [
    [131, 971, 1],
    [159, 971, -1],
  ]) {
    const y = alza(x, z);
    p.cil(0.09, 0.09, 3.6, x, y, z, '#e8e8e4', 6);
    p.caja(0.08, 1.1, 1.8, x + s * 0.7, y + 2.9, z, '#f4f4f0');
    p.add(new THREE.TorusGeometry(0.24, 0.03, 5, 12).rotateX(PI / 2), '#d8572f', x + s * 1.1, y + 3.05, z);
  }

  suma(GB, [new Pieza(), p], 0, 0, 0, 0);
}

/** Muro rojo con cornisa. */
function muroRojo() {
  const y = alza(201, 960) - 0.6;
  const p = new Pieza();
  p.caja(0.3, 3.6, 76, 201.5, y, 962, ROJO);
  p.caja(0.4, 0.2, 76.2, 201.5, y + 3.6, 962, CR);
  suma(GB, [new Pieza(), p], 0, 0, 0, 0);
  solido(
    [
      [201.3, 924],
      [201.7, 924],
      [201.7, 1000],
      [201.3, 1000],
    ],
    y + 3.8,
  );
}

/** Sombrillas del borde costero. */
function sombrillasDelBorde() {
  const p = new Pieza();
  for (let i = 0; i < 5; i++) {
    const x = -34 - i * 4.4;
    const z = 921 - i * 6.2;
    const y = alza(x, z) - 0.2;
    p.caja(7, 2.8, 0.4, x, y, z, i % 2 ? AZ : '#dfddd6', 1);
  }

  suma(GB, [new Pieza(), p], 0, 0, 0, 0);
}

/** Monumentos. */
function monumentos() {
  pon(GA, 66, 927, -2.35 + (PI / 2) * 0, solo(prat), [[-2.5, 2.5, -2.5, 2.5]], 0);
  pon(
    GB,
    41,
    971.5,
    0.35,
    solo(boya),
    [
      [-5.4, 5.4, -3, 3, 0.85],
      [-3, 3, -5.4, 5.4, 0.85],
      [-1.5, 1.5, -1.5, 1.5, 6],
    ],
    0.02,
  );
}

/** Araucarias, mástiles y faroles. */
function arbolesYFaroles() {
  const p = new Pieza();
  for (const [x, z, h] of [
    [73.5, 922, 9], [80, 921.4, 7.4], [70, 938, 6.6], [83.6, 938, 8],
  ]) {
    araucaria(p, x, altura(x, z), z, h);
  } // zigzag blanco con asientos

  const Z = [
    [74.5, 926], [81, 924.6], [84, 930], [78.5, 932.4], [81.5, 938],
  ];

  for (let i = 0; i < Z.length - 1; i++) {
    const a = Z[i];
    const b = Z[i + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const x = (a[0] + b[0]) / 2;
    const z = (a[1] + b[1]) / 2;
    p.caja(L + 0.5, 0.55, 0.55, x, altura(x, z) - 0.05, z, '#f1efe8', -Math.atan2(b[1] - a[1], b[0] - a[0]));
  }

  for (const [x, z] of [
    [56, 915.4],
    [89, 915.6],
    [53.4, 921],
  ]) {
    mastil(p, x, altura(x, z), z, 10, x < 80);
  }

  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const x = 48.6 + t * 45;
    const z = 942.4 + t * 22;
    bolardo(p, x, z);
  }

  for (const x of [37.6, 40, 42.5, 45]) {
    p.cil(0.09, 0.11, 0.85, x, altura(x, 900.6), 900.6, '#23282b', 7);
  }

  for (const [x, z, r] of [
    [58, 921, 0.4],
    [62, 936, 0.9],
    [72, 943, 0.9],
    [88, 922, PI / 2],
    [34, 961, 0.4],
    [47, 981, 0],
  ]) {
    const y = altura(x, z);
    p.caja(1.9, 0.08, 0.5, x, y + 0.45, z, '#7a5236', r);
    p.caja(1.9, 0.4, 0.07, x - Math.sin(r) * 0.24, y + 0.55, z - Math.cos(r) * 0.24, '#7a5236', r);
    p.caja(1.6, 0.45, 0.3, x, y, z, '#33363a', r);
  }

  // paradero y baranda de la costa
  {
    const x = 41.5;
    const z = 957.6;
    const y = altura(x, z);
    const r = -0.62;
    for (const s of [-1, 1]) {
      p.caja(0.1, 2.5, 0.1, x + s * 1.7 * Math.cos(r), y, z - s * 1.7 * Math.sin(r), '#3b4a55', r);
    }

    p.caja(4.2, 0.12, 1.7, x, y + 2.5, z, '#2f6fa8', r);
    p.caja(3.4, 0.08, 0.45, x, y + 0.45, z, '#8a8f92', r);
  }

  for (let i = 0; i < 14; i++) {
    const x = 27 + i * 2.2;
    const z = 984.5 + Math.max(0, i - 6) * 0.9;
    const y = altura(x, z);
    p.caja(2.2, 0.07, 0.07, x, y + 1, z, '#3d4247');
    p.caja(0.08, 1, 0.08, x - 1.1, y, z, '#3d4247');
    p.caja(2.2, 0.05, 0.05, x, y + 0.5, z, '#3d4247');
  }

  suma(GA, [new Pieza(), p], 0, 0, 0, 0);
  for (const [x, z] of [
    [53, 931], [68, 947], [88, 960], [92, 922], [33, 950], [52, 978], [77, 1010], [99, 1036],
  ]) {
    FAROLES.push([x, z, 1]);
  }
}

/** Volúmenes agrupados por sector. */
function mallasDeVolumen(escena, mt) {
  for (const G of [GA, GB]) {
    G.forEach((P, i) => {
      if (!P.P.length) {
        return;
      }

      const g = P.geo();
      g.computeBoundingSphere();
      const h = new THREE.Mesh(g, i ? md : mt);
      h.castShadow = h.receiveShadow = true;
      h.name = 'plaza21';
      escena.add(h);
    });
  }
}

export function plaza21(escena, nitidez) {
  ciudad.arboles = ciudad.arboles.filter(
    ([x, z]) =>
      !(
        (x > -82 && x < 32 && z > 926 && z < 990) ||
        (x > 104 && x < 202 && z > 916 && z < 1011) ||
        (x > 48 && x < 96 && z > 898 && z < 965) ||
        Math.hypot(x - 41, z - 971.5) < 11
      ),
  );
  const mt = tabla();
  manzanaJJPerez();
  colegio();
  terrazaDelHotel();
  muroRojo();
  pon(
    GB,
    -25,
    942,
    gr,
    solo(gavina),
    [
      [-10.4, 12.2, -15.8, -0.6],
      [-5, 19, -1.3, 7.7, 5.1],
      [-21, -5, -11, 3, 8.7],
    ],
    0,
  );
  jardinesDeLaPlaza();
  sombrillasDelBorde();
  monumentos();
  arbolesYFaroles();
  mallasDeVolumen(escena, mt);
  suelo(escena, nitidez);
}
