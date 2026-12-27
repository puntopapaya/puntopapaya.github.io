// Vecinos: edad, ropa, pelo y accesorios salen de su número.
import { azar } from '../nucleo/motor3d.js';

const PIEL = ['#c98a62', '#a96f4b', '#e0a982', '#8d5a3d', '#d79a70'];
const PELO = ['#1e1613', '#2f1f18', '#4a2f20', '#6b4a30', '#9a9590'];
const PEINADO = ['corto', 'largo', 'mono', 'cola', 'rulos', 'rockero', 'atras'];
const BARBA = [null, 'sombra', 'larga', 'corta'];
const ROPA = [
  '#d1553f', '#f0e6d2', '#2f7f8c', '#e8b23e', '#5c7f4f', '#7d4a63', '#3f5b8f', '#e08a5a', '#8fb8b0', '#c94f6d',
];
const BAJO = ['#33405a', '#5a5048', '#8b7a5e', '#2c2f36', '#6d7f8c'];

// colores que no cambian de una persona a otra
export const FIJOS = {
  ojo: '#fbf7ef',
  pupila: '#120c0a',
  brillo: '#ffffff',
  parpado: '#1a1110',
  boca: '#8a4238',
  labio: '#b04a48',
  lazo: '#d1553f',
  paja: '#e3c98a',
  cinta: '#a5402f',
  lente: '#1c2226',
  raya: '#f4f4f0',
  blanco: '#f1eee6',
  negro: '#1b1c20',
  gris: '#55585c',
  suela: '#f3efe6',
  mochila2: '#f0e6d2',
};

// uniforme de los pacos
const UNIFORME = {
  piezas: ['camisa', 'brazos', 'mangaCorta', 'manos', 'chaleco', 'cinturonPaco', 'pantalonPaco', 'bota'],
  colores: {
    ropa: '#b3b38a',
    manga: '#b3b38a',
    pant: '#6a563f',
    zapato: '#1d1c1e',
    gorro: '#5b4d38',
    gorro2: '#463a2a',
    chaleco: '#5f4d3a',
    chaleco2: '#4d3e2e',
    oro: '#d9b64a',
    verde: '#2c7a4a',
    cuero: '#2a2421',
  },
};

/** Ropa de arriba, brazos y manos. */
function arriba(o, muj, larga) {
  const manos = o.guantes ? 'guantes' : 'manos';
  if (o.corbata) {
    return ['terno', 'mangaLarga', manos];
  }

  if (o.desnudo) {
    return ['desnudo', 'brazosF', manos];
  }

  const L = [muj ? 'poleraM' : 'polera', ...(larga ? ['mangaLarga'] : ['brazos', 'mangaCorta']), manos];
  return o.rayas ? [...L, 'rayas'] : L;
}

/** Pantalón, short, falda o vestido con sus zapatos. */
function abajo(o, muj, bajo) {
  if (o.corbata) {
    return ['pantalonVestir', 'zapato'];
  }

  if (o.desnudo) {
    return ['piernas', 'shortBox', 'cinto', 'zapatilla'];
  }

  const prenda = ['pantalon', 'short', muj ? 'falda' : 'short', 'vestido'][bajo];
  return bajo ? ['piernas', prenda, 'zapatilla'] : [prenda, 'zapatilla'];
}

/** Piezas, colores, ancho y altura de un vecino; o fija lo que no debe salir al azar. */
export function gente(id, o) {
  const libre = !o;
  o ||= {};
  const r = k => azar(id * 7.31 + k * 3.77);
  const e = (L, k) => L[Math.floor(r(k) * L.length) % L.length];
  const nino = libre && id % 8 === 5;
  const viejo = libre ? !nino && id % 7 === 3 : !!o.viejo;
  const muj = libre ? r(1) < 0.5 : !!o.muj;
  const piel = o.piel || e(PIEL, 2);
  const pelo = o.pelo || (viejo ? PELO[4] : e(PELO.slice(0, 4), 3));
  const ropa = o.ropa || e(ROPA, 4);
  const larga = libre ? r(8) < 0.35 : !!o.larga;
  const ancho = o.g || (nino ? 1.02 : 0.92 + r(6) * (viejo ? 0.34 : 0.2));

  // cabeza
  const suerte = r(16);
  const gorro = o.uniforme || o.gorro || (libre && suerte < 0.2 ? 'jockey' : libre && suerte < 0.3 ? 'paja' : '');
  const tapa = { jockey: 'jockey', paja: 'paja', boina: 'boina', paco: 'gorraPaco', motorista: 'cascoPaco' }[gorro];
  const corte = PEINADO[o.corte ?? (muj ? 1 + Math.floor(r(14) * 4) : nino || r(14) < 0.85 ? 0 : 4)];
  const barba = BARBA[o.barba ?? (libre && !muj && !nino && r(15) < 0.28 ? 1 : 0)];
  const piezas = [`cabeza${muj ? 'M' : ''}${viejo ? 'V' : ''}`, tapa ? corte + '-gorro' : corte];
  const suma = (si, n) => si && piezas.push(n);
  suma(tapa, tapa);
  suma(barba, 'barba-' + barba);
  suma(o.bigote, 'bigote');
  suma(o.lentes, 'lentes');
  suma(libre ? r(18) < 0.2 : gorro === 'gafas', 'gafas');

  // cuerpo
  if (o.uniforme) {
    piezas.push(...UNIFORME.piezas);
  } else {
    piezas.push(...arriba(o, muj, larga), ...abajo(o, muj, libre ? Math.floor(r(7) * (muj ? 4 : 3)) : 0));
    const mochila = libre && r(19) < 0.32;
    suma(mochila, 'mochila');
    suma(libre && !mochila && muj && r(21) < 0.5, 'cartera');
  }

  const bolso = e(ROPA, muj ? 22 : 20);
  const colores = {
    ...FIJOS,
    piel,
    pelo,
    barba: o.cbarba || pelo,
    ceja: o.cejas || (viejo ? '#77726c' : pelo),
    iris: e(['#4b2f1c', '#3a2416', '#5a6b3a', '#3f6178'], 13),
    arruga: oscuro(piel),
    ropa,
    franja: o.franja || (libre && r(12) < 0.3 ? '#f6f1e6' : ropa),
    cuello: libre && r(10) < 0.3 ? e(ROPA, 11) : ropa,
    manga: ropa,
    puno: o.corbata || o.guantes ? '#f6f4ee' : ropa,
    camisa: '#f6f4ee',
    corbata: o.corbata,
    solapa: o.solapa || ropa,
    panuelo: o.panuelo || ropa,
    guante: o.guantes,
    cinto: o.cinto,
    gorro: o.cap || e(ROPA, 17),
    gorro2: oscuro(o.cap || e(ROPA, 17)),
    pant: o.pant || e(BAJO, 5),
    basta: oscuro(o.pant || e(BAJO, 5)),
    zapato: o.zap || (o.corbata ? '#1d1a1a' : e(['#f2efe8', '#d1553f', '#33405a', '#8a5a3a'], 9)),
    mochila: bolso,
    bolso,
    bolso2: '#6b4530',
    ...(o.uniforme ? UNIFORME.colores : {}),
  };

  return { piezas, colores, ancho, esc: (nino ? 0.66 : 0.94) + r(23) * 0.1 };
}

function oscuro(c) {
  return (
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(parseInt(c.slice(i, i + 2), 16) * 0.78)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
