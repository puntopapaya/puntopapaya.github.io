// Entrada del juego: muestra la portada al tiro y carga la ciudad por detrás.
import { barra, noCargo } from './interfaz/carga.js';
import { abrirSeleccion } from './interfaz/seleccion.js';
import { adelantar } from './nucleo/descargas.js';

abrirSeleccion();
barra(0.03, 'Cargando la ciudad');
adelantar(parte => barra(0.05 + parte * 0.35));

import('./principal.js').then(
  juego => juego.arrancar().catch(noCargo),
  error => {
    console.error(error);
    window.falla();
  },
);
