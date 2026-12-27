// Esqueleto que comparten todos los personajes. Es el mismo de modelos/piezas/cuerpo.py.

// huesos: nombre, padre, posición de reposo
export const HUESOS = [
  ['raiz', -1, 0, .86, 0], ['torso', 0, 0, .98, 0], ['cabeza', 1, 0, 1.4, 0], ['homI', 1, -.19, 1.31, 0],
  ['codI', 3, -.235, 1.06, 0], ['homD', 1, .19, 1.31, 0], ['codD', 5, .235, 1.06, 0],
  ['cadI', 0, -.095, .84, 0], ['rodI', 7, -.1, .46, 0], ['pieI', 8, -.1, .09, 0],
  ['cadD', 0, .095, .84, 0], ['rodD', 10, .1, .46, 0], ['pieD', 11, .1, .09, 0],
  ['carga', 1, 0, 1.1, -.16], ['frente', 1, 0, 1.15, 0],
];

export const INDICE_HUESO = Object.fromEntries(HUESOS.map((h, i) => [h[0], i]));
