// Fluidez en el teléfono: si los cuadros demoran, baja el detalle por niveles hasta que el juego corra bien.
import { LIVIANO } from './aparato.js';
import { ajustar, anchoSombra } from './escena.js';
import { partida } from './estado.js';
import { mezclar } from './utilidades.js';

// lejos: cuánto se acorta la distancia del detalle; sombra: medio ancho de la zona con sombras; cada: cuadros entre sombras
const NIVELES = [
  { lejos: 1, sombra: 55, cada: 2, nitidez: 1.3 },
  { lejos: 0.8, sombra: 45, cada: 2, nitidez: 1.1 },
  { lejos: 0.6, sombra: 35, cada: 3, nitidez: 1 },
  { lejos: 0.45, sombra: 24, cada: 3, nitidez: 0.85 },
];

const PC = { lejos: 1, sombra: 95, cada: 2 };
const LENTO = 0.037; // menos de 27 cuadros por segundo; el modo de bajo consumo del iPhone va a 30 y no cuenta como lento
const MAXIMO = 0.15; // lo más que avanza el juego en un cuadro, para no saltar después de una pausa
const PASO = 0.05; // lo más que avanza de una vez, para no atravesar muros

export const ritmo = { nivel: 0, ...(LIVIANO ? NIVELES[0] : PC) };
let demora = 0.017;
let cuadros = 0;

if (LIVIANO) {
  anchoSombra(ritmo.sombra);
}

/** Reparte un cuadro lento en varios pasos cortos: el juego avanza a tiempo real y no en cámara lenta. */
export function pasosDe(dt) {
  const total = Math.min(MAXIMO, dt);
  const n = Math.max(1, Math.ceil(total / PASO - 1e-6));
  return { n, dt: total / n };
}

/** Mide la demora de los cuadros en el teléfono y, si va lento, baja un nivel. */
export function medirRitmo(real) {
  demora = mezclar(demora, Math.min(real, 0.2), 0.04);
  if (++cuadros % 75 || demora < LENTO || ritmo.nivel === NIVELES.length - 1) {
    return;
  }

  ponerNivel(ritmo.nivel + 1);
  demora = 0.017;
}

export function ponerNivel(n) {
  Object.assign(ritmo, NIVELES[n], { nivel: n });
  partida.calidad = Math.min(partida.calidad, ritmo.nitidez);
  anchoSombra(ritmo.sombra);
  ajustar();
}
