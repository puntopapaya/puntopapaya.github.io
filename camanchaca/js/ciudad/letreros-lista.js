// Qué letrero va en cada muro.
import { PI } from '../nucleo/utilidades.js';
import { cuadra, linea } from '../zonas/baquedano/trazado.js';
import { cola, enMuro, letrero } from './letreros.js';
import { altura } from './relieve.js';

// sobre una fachada de calle Baquedano
function baq(l, z0, o) {
  const z = cuadra(l, z0);
  const s = l === 'O' ? -1 : 1;
  const x = linea(z, s);
  cola.push({
    w: 3.2,
    h: 0.8,
    ...o,
    x: x - s * 0.42,
    z,
    y: Math.max(0.6, altura(x, z)) + (o.y || 3.55),
    r: (-s * PI) / 2,
    caja: 0.4,
  });
}

const C = [
  // Baquedano 1470
  [
    'E',
    867.5,
    {
      t: 'Hotel Baquedano',
      s: 'Boulevard',
      ic: 'casona',
      f: '#23483f',
      c: '#f3e6c4',
      k: 't',
      w: 4.6,
      h: 1,
      y: 3.5,
    },
  ],
  [
    'E',
    864,
    {
      t: 'Esmeralda',
      s: 'Wine & Bistro',
      ic: 'copa',
      f: '#4a1f2a',
      c: '#f3e6c4',
      k: 't',
      w: 2,
      h: 0.7,
      y: 2.75,
    },
  ],
  ['E', 736, { t: 'Azotea Baquedano', ic: 'copa', f: '#2c5f5a', c: '#fff' }],
  ['E', 709, { t: 'Musa', s: 'Gastrobar', ic: 'cubierto', f: '#2a2230', c: '#e9c86a' }],
  ['E', 494, { t: 'Chee Rock', ic: 'disco', f: '#1c1c1e', c: '#f05a3c', k: 'b' }],
  ['O', 484, { t: 'Downtown', ic: 'copa', f: '#1f2a44', c: '#f6f1e4', k: 'b' }],
  ['E', 427, { t: 'Bar Radicales', ic: 'copa', f: '#7a1f24', c: '#f7ead0', k: 't' }],
  ['O', 411, { t: 'La Yolita', ic: 'cubierto', f: '#f2e3c2', c: '#8a3324', k: 't' }],
  ['E', 320, { t: 'Deleite', s: 'Baquedano', ic: 'taza', f: '#f6e9dc', c: '#7b3b52', k: 't' }],
  ['O', 261, { t: 'Marlin Limit', s: 'Restaurante', ic: 'ola', f: '#0f4f78', c: '#fff' }],
  ['E', 209, { t: 'Bulldog', s: 'Sport Bar', ic: 'copa', f: '#1d3a2c', c: '#f4d25a', k: 'b' }],
  ['E', 120, { t: 'Inti Phajsi', s: 'Restaurante', ic: 'sol', f: '#7a2b1f', c: '#f7cf6a', k: 't' }],
  ['O', 539, { t: 'Hostal Bahía', ic: 'cama', f: '#f4f1e8', c: '#1d5c8a' }],
  ['O', 840, { t: 'El Patio del Café', ic: 'taza', f: '#4a3427', c: '#f4e6cf', k: 't', w: 2.8 }],
  ['E', 856.5, { t: 'Hostal Baquedano', ic: 'cama', f: '#eef6f6', c: '#1f6f78' }],
  ['E', 848, { t: 'Born Store', f: '#202022', c: '#fff', w: 2.2, h: 0.6 }],
];

/** Colegio Inglés: cartel del pórtico y escudos. */
function letrerosColegioIngles() {
  const y0 = Math.max(0.6, altura(110, 953)) - 0.15;
  letrero({
    x: 110 - 2.86,
    z: 920.6 + 36.5 + 7.25,
    y: y0 + 7.75,
    r: -PI / 2,
    w: 13.6,
    h: 1.15,
    t: 'Colegio  Inglés',
    k: 'g',
    f: '#5b6f8a',
    c: '#f3f1ea',
  });
  letrero({
    x: 110 - 2.95,
    z: 964.35,
    y: y0 + 13.4,
    r: -PI / 2,
    w: 1.5,
    h: 1.6,
    ic: 'escudo',
    f: '#a5402f',
    c: '#e9eef5',
  });
  enMuro(145, 911, 0, 1, {
    t: 'Colegio Inglés',
    s: 'Iquique English College',
    ic: 'escudo',
    f: '#5b6f8a',
    c: '#f3f1ea',
    k: 't',
    w: 5.4,
    h: 1.2,
    y: 4.2,
    sep: 0.3,
  });
}

/** Hotel Gavina. */
function letrerosHoteles() {
  const J = [
    [
      87.4,
      911,
      0,
      -1,
      { t: 'Juzgado de Policía Local', f: '#f4f3ee', c: '#33507a', k: 't', w: 3, h: 0.6, y: 3.05 },
    ],
  ];

  {
    const r = Math.atan2(-18, 19);
    const px = 2.2;
    const pz = 942.4;
    const y = Math.max(0.6, altura(px, pz));
    letrero({
      x: px + Math.sin(r + PI) * 0.82,
      z: pz + Math.cos(r + PI) * 0.82,
      y: y + 3.6,
      r: r + PI,
      w: 3.1,
      h: 5.6,
      t: 'GAVINA',
      s: 'COSTA MAR',
      ic: 'gav',
      f: '#2a3f8f',
      c: '#fff',
      k: 's',
      alto: 1,
    });
  }

  for (const j of J) {
    enMuro(...j);
  }

  for (const q of [
    [101, 846, -1, 0, { t: 'Do Horizonte', s: 'Hotel y restaurante', ic: 'sol', f: '#0d6b57', c: '#ffe27a' }],
    [104, 886, 1, 0, { t: 'Kires Spa', ic: 'flor', f: '#f3e9ef', c: '#8a4a78' }],
    [211, 881, -1, 0, { t: 'LAV Express', s: 'Lavandería', ic: 'disco', f: '#1f78c1', c: '#fff' }],
    [211, 868, -1, 0, { t: 'My Other House', ic: 'cama', f: '#f4efe2', c: '#a14e2e' }],
    [211, 931, 1, 0, { t: 'Hostal Casa Norte', ic: 'cama', f: '#e9e1cf', c: '#3a5f4f', k: 't' }],
    [203.6, 968, 1, 0, { t: 'Hotel Azimut', ic: 'cama', f: '#1f3550', c: '#fff' }],
    [209, 984, 1, 0, { t: 'El Bajo', s: 'Shawarmas', ic: 'cubierto', f: '#c23b22', c: '#ffe9b0', k: 'b' }],
    [158, 1052, 0.76, -0.64, { t: 'YECO', s: 'Coffee', ic: 'taza', f: '#23201e', c: '#f1e7d6', k: 'b' }],
    [146, 1042, 0.76, -0.64, { t: 'Asia Wok', ic: 'cubierto', f: '#b3202a', c: '#ffd76a', k: 'b' }],
    [207, 1057, -1, 0, { t: 'Adrenaline', s: 'Sport Club', ic: 'pesa', f: '#17191c', c: '#c6f135', k: 'b' }],
    [176, 1015, 0, -1, { t: 'Fisiokinet', ic: 'cruz', f: '#eaf4f7', c: '#1c7fa0' }],
    [122, 910, 0, -1, { t: 'Hotel Capri', ic: 'cama', f: '#e4eef6', c: '#1c4f86', k: 't' }],
    [101, 712, -1, 0, { t: 'Hola Ola', s: 'Gastrobar', ic: 'ola', f: '#14808a', c: '#fff', k: 'b' }],
  ]) {
    enMuro(...q);
  }
}

export function lista() {
  for (const c of C) {
    baq(...c);
  }

  letrerosColegioIngles();
  letrerosHoteles();
}
