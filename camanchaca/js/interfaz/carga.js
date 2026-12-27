// Botón Jugar y barra de carga: se puede apretar antes de que la ciudad esté lista y entra apenas termina.
import { audio } from '../audio/efectos.js';
import { radio } from '../audio/radio.js';
import { $ } from '../nucleo/utilidades.js';

let avance = 0;
let pedido = false;
let empezar = null;

export function barra(p, texto) {
  avance = Math.max(avance, p);
  $('#barra i').style.width = avance * 100 + '%';
  if (texto) {
    $('#record').textContent = texto;
  }
}

/** La ciudad está lista: entra de inmediato si ya se apretó Jugar. */
export function ciudadLista(alEmpezar) {
  empezar = alEmpezar;
  $('#inicio').classList.add('lista');
  if (pedido) {
    empezar();
  }
}

export function noCargo(error) {
  console.error(error);
  $('#jugar').textContent = 'No se pudo cargar. Recarga la página';
  $('#jugar').disabled = true;
}

$('#jugar').onclick = () => {
  if (pedido) {
    return;
  }

  // el sonido parte aquí porque los teléfonos solo lo permiten al tocar la pantalla
  pedido = true;
  audio();
  radio.iniciar();
  $('#volM').value = $('#radVol').value;
  if (empezar) {
    empezar();
  } else {
    $('#jugar').textContent = 'Entrando apenas cargue';
    $('#jugar').disabled = true;
  }
};
