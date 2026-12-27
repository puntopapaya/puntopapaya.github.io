// Estado que comparten todos los módulos: la partida, el jugador y sus controles.
import { PI } from './utilidades.js';

/** Estado compartido de la partida: lo que se crea al cargar y cambia mientras se juega. */
export const partida = {
  yo: null,
  quien: 0,
  mision: null,
  tocata: null,
  mar: null,
  noche: null,
  plano: null,
  escalaPlano: 1,
  calidad: 1,
  tAviso: 0,
  modo: 'sunset',
};

export const jugador = {
  modo: 'inicio',
  x: 22,
  z: 34,
  y: 0,
  vy: 0,
  yaw: PI + 0.3,
  pit: 0.16,
  dist: 8,
  ult: 0,
  halladas: new Set(),
  ruta: null,
  paso: 0,
  meta: null,
  linea: null,
  auto: null,
};

export const teclas = {};
export const palanca = { x: 0, y: 0 };
