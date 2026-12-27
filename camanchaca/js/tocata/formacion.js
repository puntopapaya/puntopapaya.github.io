// Integrantes de Lokos de Aka y su lugar.
import { guitarra, trombon, trompeta } from './instrumentos.js';

/* los siete, según las fotos de la banda: dónde van respecto del escenario, qué tocan y cómo se visten (dibujos, no retratos).
   Desde el público: bajista a la izquierda, baterista al fondo, vocalista y guitarrista de pelo largo adelante y los tres bronces a la derecha */
export const FORMACION = [
  [
    -0.8,
    -2.05,
    'voz',
    { ropa: '#1b1d20', pant: '#23272b', pelo: '#8f8d8a', corte: 0, piel: '#e0a982', gorro: 'gafas' },
  ],
  [
    0.95,
    -1.75,
    'guitarra',
    { ropa: '#27476e', pant: '#25395a', pelo: '#3f2a1f', corte: 1, barba: 2, piel: '#e6b592' },
    () => guitarra('#17191b', 0, '#2a2d30'),
  ],
  [
    3.3,
    -0.5,
    'bajo',
    {
      ropa: '#1d2740',
      pant: '#1f2226',
      pelo: '#241a16',
      corte: 0,
      entradas: 1,
      barba: 1,
      lentes: 1,
      piel: '#d79a70',
    },
    () => guitarra('#1f6690', 1, '#1f6a4a'),
  ],
  [
    0,
    1.15,
    'bateria',
    {
      ropa: '#1c1f24',
      pant: '#1c1f22',
      larga: 1,
      franja: '#c99a4e',
      pelo: '#4a4846',
      corte: 0,
      barba: 1,
      piel: '#b87b55',
    },
  ],
  [
    -2.3,
    0.1,
    'trombon',
    {
      ropa: '#1b1d20',
      pant: '#1c1f22',
      gorro: 'jockey',
      cap: '#17191b',
      lentes: 1,
      pelo: '#1e1613',
      piel: '#b87b55',
    },
    trombon,
  ],
  [
    -3.2,
    -0.2,
    'viento',
    { ropa: '#59653a', pant: '#2b3036', pelo: '#1e1613', corte: 0, piel: '#c08057' },
    () => trompeta('#cfd6da'),
  ],
  [
    -4.1,
    -0.5,
    'viento',
    { ropa: '#1b1d20', pant: '#2b3036', pelo: '#1e1613', corte: 4, piel: '#cf946c' },
    () => trompeta('#e2b84a'),
  ],
];
