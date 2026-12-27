// Medidas y colores de la Plaza Prat.
import { PI } from '../../nucleo/utilidades.js';

export const B = '#f6f4ee';
export const V = '#2b3b44';

// ancho y frente de cada grada, de abajo hacia arriba, en metros desde la fachada
export const GRADAS = [0, 1, 2, 3, 4, 5].map(i => [33.4 - i * 0.9, 13.2 - i * 0.54]);
export const TEATRO = [7, 67, PI - 0.17];
const JARDIN = [-19, 28.5, -42, 30]; // x0, x1, z0, z1
export const [X0, X1, Z0, Z1] = JARDIN; // los ocho prados entre las diagonales
