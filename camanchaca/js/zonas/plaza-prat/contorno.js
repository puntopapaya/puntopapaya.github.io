// Edificios alrededor de la plaza y su lugar.
import { PI } from '../../nucleo/utilidades.js';
import {
  azul,
  bajo,
  banco,
  casino,
  clubUnion,
  corredor,
  croata,
  esquina,
  glorieta,
  hotel,
  protectora,
  verde,
  vidriado,
} from './edificios.js';
import { TEATRO } from './medidas.js';
import { teatro } from './teatro.js';
import { torre } from './torre-reloj.js';

const S = (w, d) => [[w, d, 0, -d / 2]];

export const CONTORNO = [
  // nombre, modelo, x, z, giro, planta sólida
  ['torre', torre, 5, -4, 0, [
    [1.5, 1.5, 3, 3], [1.5, 1.5, -3, 3], [1.5, 1.5, 3, -3], [1.5, 1.5, -3, -3],
  ]],
  ['glorieta', glorieta, 3.8, -35, 0, []],
  ['teatro', teatro, ...TEATRO, [[30.4, 46, 0, -23]]],
  ['protectora', protectora, -16.2, 63.1, PI - 0.17, S(15, 23)],
  ['casino', casino, 57.5, -48.5, -PI / 2, S(12, 24)],
  ['croata', croata, 51.6, -67, 0, S(13, 15)],
  ['esquina', esquina, 39, -67, 0, S(12, 22)],
  ['vidriado', vidriado, 59.5, -60, -PI / 2, S(10, 14)],
  ['banco', banco, 54.5, -34.8, -PI / 2, S(14, 19)],
  ['verde', verde, 57, -2, -PI / 2, S(28, 17)],
  ['bajo', bajo, 56.5, 20.5, -PI / 2, S(16, 15)],
  ['azul', azul, 56, 34.5, -PI / 2, S(11, 15)],
  ['hotel', hotel, -46.5, 5, PI / 2, S(60, 14)],
  ['clubUnion', clubUnion, 6, -69, 0, S(18, 22)],
  ['corredor', corredor, -18.5, -69, 0, S(27, 23)],
];
