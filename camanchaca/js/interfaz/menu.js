// Pausa, volumen y barra de carga.
import { motor } from '../audio/efectos.js';
import { radio } from '../audio/radio.js';
import { lienzo } from '../nucleo/escena.js';
import { teclas, partida } from '../nucleo/estado.js';
import { $ } from '../nucleo/utilidades.js';

export function abrir() {
  $('#modal').hidden = false;
  motor(0);
  for (const k in teclas) {
    teclas[k] = 0;
  }

  $('#seguir').focus();
}

export function cerrar() {
  $('#modal').hidden = true;
  lienzo.focus();
}

$('#menu').onclick = abrir;

$('#seguir').onclick = cerrar;

$('#deNuevo').onclick = () => {
  cerrar();
  partida.mision.robo();
};

$('#volM').oninput = e => radio.volumen(+e.target.value);

export function barra(p, t) {
  $('#barra i').style.width = p * 100 + '%';
  $('#jugar').textContent = t;
}
