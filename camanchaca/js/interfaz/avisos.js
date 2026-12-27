// Avisos breves en pantalla.
import { partida } from '../nucleo/estado.js';
import { $ } from '../nucleo/utilidades.js';

export function avisar(t, s = 3) {
  const a = $('#aviso');
  a.textContent = t;
  a.hidden = !t;
  partida.tAviso = s;
}
