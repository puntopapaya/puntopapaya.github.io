// Los seis modelos de auto del juego y la patrulla: medidas, colores y manejo.

// azul profundo, gris, violeta, celeste y azul de los avisos, más los colores que se ven en la calle
const DEMIO = [
  '#1a2c55',
  '#46525b',
  '#4d3570',
  '#8dbbd3',
  '#2a5cad',
  '#a8141f',
  '#eceae4',
  '#b9bdc0',
  '#1b1d20',
  '#7cab3c',
];

const CUBO = ['#a9c4d8', '#eceae4', '#17191b', '#b9bdc0', '#6b3f2c', '#7f8f5a', '#24528a', '#c9b48a'];
const HILUX = ['#eceae4', '#2b3137', '#b9bdc0', '#17191b', '#8f1d22', '#c07a35', '#24406e', '#8b8779'];
const CITADINO = ['#eceae4', '#b9bdc0', '#3a3f45', '#17191b', '#a5262a', '#24528a', '#7e97ab', '#b9a98a'];

// nombre, pieza de datos/autos/autos.bin, largo, ancho, alto, peso en el tráfico
export const MODELOS = [
  ['Mazda Demio', 'demio', 4.06, 1.695, 1.5, 26],
  ['Toyota Vitz', 'vitz', 3.75, 1.695, 1.52, 16],
  ['Nissan Cube', 'cube', 3.73, 1.67, 1.64, 10],
  ['Honda Fit', 'fit', 3.9, 1.695, 1.525, 15],
  ['Nissan Note', 'note', 4.02, 1.69, 1.535, 12],
  ['Toyota Hilux', 'hilux', 5.33, 1.855, 1.815, 11],
  ['Mazda Demio', 'demio2', 3.9, 1.695, 1.475, 12], // el Demio anterior
  ['Dodge Charger', 'patrulla', 5.04, 1.9, 1.48, 0], // solo los pacos
];

export const modelo = pieza => MODELOS.findIndex(m => m[1] === pieza);

// ejes, radio de rueda, rueda, velocidad máxima, aceleración y colores
const DATOS = {
  demio: { ejes: [1.225, -1.345], rr: 0.315, rueda: 'rueda-dj', max: 38, ac: 1, colores: DEMIO },
  vitz: { ejes: [1.135, -1.275], rr: 0.3, rueda: 'rueda', max: 38, ac: 1, colores: CITADINO },
  cube: { ejes: [1.165, -1.265], rr: 0.3, rueda: 'rueda-cu', max: 33, ac: 0.9, colores: CUBO },
  fit: { ejes: [1.21, -1.35], rr: 0.3, rueda: 'rueda', max: 38, ac: 1, colores: CITADINO },
  note: { ejes: [1.27, -1.41], rr: 0.3, rueda: 'rueda', max: 38, ac: 1, colores: CITADINO },
  hilux: { ejes: [1.665, -1.42], rr: 0.385, rueda: 'rueda-hx', max: 38, ac: 1, colores: HILUX },
  demio2: { ejes: [1.17, -1.32], rr: 0.3, rueda: 'rueda-de', max: 38, ac: 1, colores: DEMIO },
  patrulla: { ejes: [1.62, -1.6], rr: 0.35, rueda: 'acero', max: 54, ac: 1.55, colores: ['#17613b'] },
};

const suma = MODELOS.reduce((a, m) => a + m[5], 0);

export function elegir(r) {
  r *= suma;
  for (let i = 0; i < MODELOS.length; i++) {
    if ((r -= MODELOS[i][5]) <= 0) {
      return i;
    }
  }

  return 0;
}

export function color(i, r) {
  const L = DATOS[MODELOS[i][1]].colores;
  return L[(r * L.length) | 0];
}

export function ficha(i) {
  const [n, f, l, w, h] = MODELOS[i];
  const { ejes, rr, rueda, max, ac } = DATOS[f];
  return { n, f, l, w, h, ejes, rr, rueda, max, ac };
}
