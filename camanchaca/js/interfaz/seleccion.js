// Portada: elegir personaje y momento del día. Funciona desde el primer momento, antes de que cargue la ciudad.
import { partida } from '../nucleo/estado.js';
import { $ } from '../nucleo/utilidades.js';
import { crearVitrina } from './vitrina.js';

const botones = [...document.querySelectorAll('#elenco button')];
const modos = [...document.querySelectorAll('[data-modo]')];
let vitrina = null;
let avisar = {};

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {}
}

function tomar(i) {
  partida.quien = i;
  botones.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#ficha b').textContent = botones[i].querySelector('b').textContent;
  $('#ficha span').textContent = botones[i].querySelector('span').textContent;
  vitrina?.elegir(i);
  avisar.personaje?.(i);
  guardar('camanchaca-quien', i);
}

export function ponerModo(m) {
  partida.modo = m;
  modos.forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
  avisar.modo?.(m);
  guardar('camanchaca-modo', m);
}

/** El juego ya cargado recibe lo elegido hasta ahora y cada cambio que venga. */
export function alElegir(personaje, modo) {
  avisar = { personaje, modo };
  personaje(partida.quien);
  modo(partida.modo);
}

/** Muestra las ilustraciones y recuerda lo elegido la última vez. */
export function abrirSeleccion() {
  let quien = 0;
  try {
    quien = +localStorage.getItem('camanchaca-quien') | 0;
    const m = localStorage.getItem('camanchaca-modo');
    if (modos.some(b => b.dataset.modo === m)) {
      partida.modo = m;
    }
  } catch {}

  vitrina = crearVitrina(botones, $('#carta'));
  botones.forEach((b, i) => (b.onclick = () => tomar(i)));
  modos.forEach(b => (b.onclick = () => ponerModo(b.dataset.modo)));
  $('#elenco').onkeydown = e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) {
      return;
    }

    e.preventDefault();
    const n = (partida.quien + d + botones.length) % botones.length;
    tomar(n);
    botones[n].focus();
  };

  tomar(botones[quien] ? quien : 0);
  ponerModo(partida.modo);
}

// al empezar a jugar, las ilustraciones dejan la memoria libre
export function soltarVitrina() {
  vitrina?.soltar();
  vitrina = null;
}
