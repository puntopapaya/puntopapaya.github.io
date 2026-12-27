// Three.js y el azar repetible que usa toda la ciudad.
import * as T0 from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { alivianar } from './aparato.js';

export const THREE = alivianar(T0);

export function azar(s) {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
