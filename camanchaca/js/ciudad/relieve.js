// Altura del terreno en cualquier punto.
import { ciudad } from './datos.js';

export function altura(x, z) {
  // misma triangulación que la malla del suelo
  const u = Math.max(0, Math.min(ciudad.w - 0.001, (x - ciudad.x0) / ciudad.c));
  const v = Math.max(0, Math.min(ciudad.h - 0.001, (z - ciudad.z0) / ciudad.c));
  const i = u | 0;
  const j = v | 0;
  const a = u - i;
  const b = v - j;
  const w = ciudad.w + 1;
  const k = j * w + i;
  const V = ciudad.V;
  return a + b < 1
    ? V[k] + a * (V[k + 1] - V[k]) + b * (V[k + w] - V[k])
    : V[k + w + 1] + (1 - a) * (V[k + w] - V[k + w + 1]) + (1 - b) * (V[k + 1] - V[k + w + 1]);
}
